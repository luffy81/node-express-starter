export class ErrorAuthenticationException extends Error {
    constructor(message = "Autentikasi tidak valid", data = null) {
        super(message);
        this.name = "ErrorAuthenticationException";
        this.data = data;
        this.code = 401;
    }
}