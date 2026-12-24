class AppError extends Error {
    constructor(message, statusCode){
        super(message);
        this.statusCode = statusCode;
    }
    getMessage() {
        return `${this.statusCode} ${this.message}`;
    }
}

export class resourceNotFoundError extends AppError {
    constructor(message, statusCode){
        super(message, 404);
    }
}

export class invalidOpError extends AppError {
    constructor(message, statusCode){
        super(message, 409);
    }
}

export class serverError extends AppError {
    constructor(message, statusCode){
        super(message, 500);
    }
}

export class badRequestError extends AppError {
   constructor(message, statusCode){
        super(message, 400);
    }
}