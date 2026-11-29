import type { Response } from "express"

// Function for centralized error response
const sendError = (status: number, message: string, res: Response) => {
    return res.status(status).json({
        message: message
    })
}

export class AppError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status
        this.name = "AppError"
    }
}

export default sendError;