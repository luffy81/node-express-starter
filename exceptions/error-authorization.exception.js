export class ErrorAuthorizationException extends Error {
    constructor(message = "Izin akses ditolak", data = null) {
        super(message);
        this.name = "ErrorAuthorizationException";
        this.data = data;
        this.code = 403;
    }
}