// error-sequelizedb.exception.js
const getSequelizeErrorDetails = (err) => {
    console.log('sequelizeeeee', err);
    const mysqlErrorCode = err.original?.code;
    const sequelizeErrorName = err.name;

    // Default values
    let errorDetails = {
        name: sequelizeErrorName || 'SequelizeDatabaseError',
        message: 'Terjadi kesalahan database',
        code: 500,
        data: [] // Default data array
    };

    // Handle validation errors - populate data with field errors
    if (sequelizeErrorName === 'SequelizeValidationError' || sequelizeErrorName === 'SequelizeUniqueConstraintError') {
        errorDetails.data = err.errors ? err.errors.map((e) => ({
            field: e.path || e.field || 'unknown',
            message: e.message.replace(/".*"/, '').trim()
        })) : [];
    }

    // Set error details based on type
    switch (sequelizeErrorName) {
        case 'SequelizeValidationError':
            errorDetails.name = 'VALIDATION_ERROR';
            errorDetails.message = 'Data tidak valid';
            errorDetails.code = 422;
            break;
        case 'SequelizeUniqueConstraintError':
            errorDetails.name = 'DUPLICATE_ENTRY';
            errorDetails.message = 'Data sudah ada';
            errorDetails.code = 409;
            break;
        case 'SequelizeForeignKeyConstraintError':
            errorDetails.name = 'FOREIGN_KEY_CONSTRAINT';
            errorDetails.message = 'Data tidak dapat dihapus karena masih digunakan';
            errorDetails.code = 422;
            break;
        case 'SequelizeConnectionError':
            errorDetails.name = 'DATABASE_CONNECTION_ERROR';
            errorDetails.message = 'Koneksi database gagal';
            errorDetails.code = 503;
            break;
        case 'SequelizeDatabaseError':
            errorDetails.name = 'DATABASE_ERROR';
            errorDetails.message = 'Terjadi kesalahan database';
            errorDetails.code = 500;
            break;
    }

    // Handle specific MySQL error codes
    switch (mysqlErrorCode) {
        case "ER_DUP_ENTRY":
            errorDetails.name = 'ER_DUP_ENTRY';
            errorDetails.message = 'Data sudah ada';
            errorDetails.code = 409;
            break;

        case "ER_NO_REFERENCED_ROW_2":
            errorDetails.name = 'ER_NO_REFERENCED_ROW_2';
            errorDetails.message = 'Data referensi tidak ditemukan';
            errorDetails.code = 422;
            break;

        case "ER_ROW_IS_REFERENCED_2":
            errorDetails.name = 'ER_ROW_IS_REFERENCED_2';
            errorDetails.message = 'Data tidak dapat dihapus karena masih digunakan';
            errorDetails.code = 422;
            break;

        case "ER_DATA_TOO_LONG":
            errorDetails.name = 'ER_DATA_TOO_LONG';
            errorDetails.message = 'Data terlalu panjang';
            errorDetails.code = 422;
            break;

        case "ER_BAD_NULL_ERROR":
            errorDetails.name = 'ER_BAD_NULL_ERROR';
            errorDetails.message = 'Field tidak boleh kosong';
            errorDetails.code = 422;
            break;

        case "ER_TRUNCATED_WRONG_VALUE":
            errorDetails.name = 'ER_TRUNCATED_WRONG_VALUE';
            errorDetails.message = 'Format data tidak valid';
            errorDetails.code = 422;
            break;

        case "ECONNREFUSED":
            errorDetails.name = 'ECONNREFUSED';
            errorDetails.message = 'Koneksi database ditolak';
            errorDetails.code = 503;
            break;

        case "ETIMEDOUT":
            errorDetails.name = 'ETIMEDOUT';
            errorDetails.message = 'Timeout koneksi database';
            errorDetails.code = 503;
            break;

        case "ENOTFOUND":
            errorDetails.name = 'ENOTFOUND';
            errorDetails.message = 'Database tidak ditemukan';
            errorDetails.code = 503;
            break;

        default:
            break;
    }

    return errorDetails;
};

export class ErrorSequelizeDbException extends Error {
    constructor(error) {
        // const { error, message = null, data = null } = params;
        // Get error details based on the error
        const errorDetails = getSequelizeErrorDetails(error);

        // Use provided message or default from error details
        const errorMessage = errorDetails.message ?? '';
        super(errorMessage);

        this.name = errorDetails.name;
        // Jika data tidak disediakan secara eksplisit, gunakan data dari error handling
        this.data = errorDetails.data;
        this.code = errorDetails.code;
    }
}