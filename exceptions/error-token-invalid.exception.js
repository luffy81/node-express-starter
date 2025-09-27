export class ErrorTokenInvalidException extends Error {
    constructor(message = "Invalid access token", data = null) {
        super(message);
        this.name = "ErrorTokenInvalidException";
        this.data = data;
        this.code = 403;
    }
}