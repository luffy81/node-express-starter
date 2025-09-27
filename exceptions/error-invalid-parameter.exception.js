export class ErrorInvalidParameterException extends Error {
    constructor(params) {
        const { message, data = null } = params;
        super(message || "Parameter tidak valid");
        this.name = "ErrorInvalidParameterException";
        this.data = data;
        this.code = 400;
    }
}