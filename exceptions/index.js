import { ErrorNotFoundException } from "./error-not-found.exception.js";
import { ErrorInvalidParameterException } from "./error-invalid-parameter.exception.js";
import { ErrorCodeException } from "./error-code.exception.js";
import { ErrorExistsDataException } from "./error-exists-data.exception.js";
import { ErrorSequelizeDbException } from "./error-sequelizedb.exception.js";
import { ErrorTokenExpiredException } from "./error-token-expired.exception.js";
import { ErrorTokenInvalidException } from "./error-token-invalid.exception.js";
import { ErrorAuthorizationException } from "./error-authorization.exception.js";
import { ErrorAuthenticationException } from "./error-authentication.exception.js";

import logger from "../utils/logger.js"
import crypto from "crypto";

export const urlValidation = (req, res, next) => {
    throw new ErrorNotFoundException("Url Not Found");
};

export const handleErrors = (err, req, res, next) => {
    // Generate reference ID untuk tracking error
    const referenceId = crypto.randomUUID();

    // Simpan detail error ke log dengan reference ID
    logger.error({
        referenceId,
        timestamp: new Date().toISOString(),
        errorType: err.name || 'UnknownError',
        message: err.message,
        stack: err.stack,
        request: {
            method: req.method,
            url: req.url,
            body: req.body,
            headers: req.headers,
            params: req.params,
            query: req.query
        }
    });

    let response = {
        success: false,
        message: null,
        data: null,
        meta: {
            code: err.code,
            reference_id: referenceId,
            timestamp: new Date().toISOString()
        },
        errors: {
            type: err.name || 'UnknownError',
            details: err.data || null
        }
    };

    switch (err.constructor) {
        case ErrorNotFoundException: {
            response.message = err.message || "Data tidak ditemukan";
            break;
        }

        case ErrorInvalidParameterException: {
            response.message = err.message || "Parameter tidak valid";
            break;
        }

        case ErrorCodeException: {
            response.message = "Terjadi kesalahan sistem. Silakan laporkan dengan reference ID: " + referenceId;
            break;
        }

        case ErrorSequelizeDbException: {
            response.message = err.message || "Terjadi kesalahan sistem. Silakan laporkan dengan reference ID: " + referenceId;
            break;
        }

        case ErrorTokenExpiredException: {
            response.message = err.message || "Token kadaluarsa";
            break;
        }

        case ErrorTokenInvalidException: {
            response.message = err.message;
            break;
        }

        case ErrorAuthenticationException: {
            response.message = err.message || "Autentikasi tidak valid";
            break;
        }

        case ErrorAuthorizationException: {
            response.message = err.message || "Izin akses ditolak";
            break;
        }

        case ErrorExistsDataException: {
            response.message = err.message || "Data sudah ada";
            break;
        }

        default: {
            // Untuk error yang tidak terduga
            response.message = "Terjadi kesalahan sistem. Silakan laporkan dengan reference ID: " + referenceId;
            break;
        }
    }

    // Tentukan status code
    const statusCode = err.code || 500;

    // Log error 500 secara khusus
    if (statusCode === 500) {
        logger.error(`Fatal Error [${referenceId}]:`, err);
    }

    return res.status(statusCode).json(response);
};
