export class ErrorTokenExpiredException extends Error {
    constructor(message = "Token kadaluarsa", data = null) {
        super(message);
        this.name = "ErrorTokenExpiredException";
        this.data = data;
        this.code = 401;
    }
}