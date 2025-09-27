export class ErrorExistsDataException extends Error {
    constructor(message = "Data sudah ada", data = null) {
        super(message);
        this.name = "ErrorExistsDataException";
        this.data = data;
        this.code = 409;
    }
}