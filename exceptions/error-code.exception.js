export class ErrorCodeException extends Error {
    constructor(params) {
        const { message, data = null } = params;
        super(message || "Terjadi kesalahan internal");
        this.name = "ErrorCodeException";
        this.data = data;
        this.code = 500;
    }
}