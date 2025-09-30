import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const sequelize = new Sequelize(
    process.env.MYSQL_DB,
    process.env.MYSQL_USER,
    process.env.MYSQL_PASS,
    {
        host: process.env.MYSQL_HOST,
        dialect: process.env.MYSQL_DIALECT,
        port: process.env.MYSQL_PORT,
        logging: process.env.NODE_ENV !== "production" ? console.log : null,
        // timezone: 'UTC', // Set ke UTC postgresql
        timezone: '+00:00', // Set ke UTC (bukan 'UTC' untuk MySQL)
        pool: {
            max: 40,
            min: 0,
            acquire: 30000,
            idle: 10000,
            evict: 1000,
        },
        dialectOptions: {
            // useUTC: true, // Gunakan UTC
            connectTimeout: 60000, // Timeout koneksi baru (60 detik)
            enableKeepAlive: true, // Aktifkan TCP Keep-Alive
            keepAliveInitialDelay: 30000, // Delay awal keep-alive (30 detik)
            dateStrings: true, // Kembalikan tanggal sebagai string, bukan objek Date
        },
        define: {
            timestamps: false,
            underscored: true
        },
        retry: {
            match: [/ETIMEDOUT/, /ECONNRESET/],
            max: 3,
        },
    }
);

export default sequelize;
