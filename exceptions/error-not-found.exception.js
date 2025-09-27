export class ErrorNotFoundException extends Error {
    constructor(message = "Data tidak ditemukan") {
        super(message);
        this.name = "ErrorNotFoundException";
        this.code = 404;
    }
}