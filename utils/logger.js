// logger.js
import winston from "winston";
import DailyRotateFile from "winston-daily-rotate-file"; // npm install winston-daily-rotate-file
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Buat __dirname untuk ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Buat direktori logs jika belum ada
const logDir = path.join(__dirname, "../logs");
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir, { recursive: true });
}

// Konfigurasi level log sesuai lingkungan
const logLevel = process.env.NODE_ENV === "production" ? "error" : "debug";

const logger = winston.createLogger({
    levels: winston.config.npm.levels,
    format: winston.format.combine(
        winston.format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
        winston.format.errors({ stack: true }), // Untuk melog error lengkap dengan stack trace
        winston.format.splat(), // Untuk support string interpolation
        winston.format.json() // Format utama ke file dalam JSON
    ),
    transports: [
        // Transporter Console (warna untuk dev)
        new winston.transports.Console({
            level: logLevel,
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.printf(
                    ({ referenceId, level, timestamp, message, stack, ...meta }) => {
                        let logMessage = `${timestamp} [${level}${referenceId ? ' - '+referenceId : '' }]: ${message}`;
                        if (stack) {
                            logMessage += `\n${stack}`;
                        }
                        if (Object.keys(meta).length > 0) {
                            logMessage += ` \n${JSON.stringify(meta, null, 2)}`;
                        }
                        return logMessage;
                    }
                )
            ),
        }),

        // Transporter file error.log
        new winston.transports.File({
            filename: path.join(logDir, "error.log"),
            level: "error",
            maxsize: 5 * 1024 * 1024, // 5MB
            maxFiles: 5,
            tailable: true,
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.printf(({ referenceId, level, timestamp, message, request, stack, ...meta }) => {
                    const logObj = {
                        referenceId,
                        timestamp,
                        level,
                        message,
                        ...(request ? { request } : { request: null }),
                        ...(stack ? { stack } : { stack: null }),
                        ...meta
                    };
                    return JSON.stringify(logObj);
                })
            )
        }),

        // Transporter file combined.log - semua log level
        new winston.transports.File({
            filename: path.join(logDir, "combined.log"),
            level: "debug",
            maxsize: 10 * 1024 * 1024, // 10MB
            maxFiles: 5,
            tailable: true,
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.printf(({ referenceId, level, timestamp, message, request, stack, ...meta }) => {
                    const logObj = {
                        referenceId: referenceId ?? null,
                        timestamp,
                        level,
                        message,
                        ...(request ? { request } : { request: null }),
                        ...(stack ? { stack } : { stack: null }),
                        ...meta
                    };
                    return JSON.stringify(logObj);
                })
            )
        }),

        // Transporter rotasi harian untuk application log
        // new DailyRotateFile({
        //     filename: path.join(logDir, "application-%DATE%.log"),
        //     datePattern: "YYYY-MM-DD", // rotasi per hari
        //     zippedArchive: true,
        //     maxSize: "20m",
        //     maxFiles: "14d", // simpan selama 14 hari
        //     level: logLevel,
        //     format: winston.format.json(),
        // }),

        // Transporter khusus untuk error tracking dengan reference ID
        // new DailyRotateFile({
        //     filename: path.join(logDir, "error-tracking-%DATE%.log"),
        //     datePattern: "YYYY-MM-DD",
        //     zippedArchive: true,
        //     maxSize: "20m",
        //     maxFiles: "30d", // simpan selama 30 hari untuk tracking error
        //     level: "info", // log semua error tracking
        //     format: winston.format.combine(
        //         winston.format.timestamp(),
        //         winston.format.json()
        //     ),
        // }),
    ],
    exitOnError: false,
});

// Method khusus untuk logging error dengan reference ID
logger.errorWithRef = function(referenceId, errorDetails) {
    const logData = {
        referenceId,
        ...errorDetails,
        timestamp: new Date().toISOString(),
        level: 'error'
    };

    // Log ke file error tracking khusus
    this.log({
        level: 'error',
        message: `Error Tracking [${referenceId}]: ${errorDetails.message || 'Unknown error'}`,
        ...logData
    });

    // Juga log ke error.log utama
    this.error(logData);
};

// Method untuk logging request/response
logger.http = function(message, meta = {}) {
    this.log({
        level: 'http',
        message,
        ...meta
    });
};

export default logger;
