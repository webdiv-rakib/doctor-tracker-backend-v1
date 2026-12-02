import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import mongoose from "mongoose";
import { ZodError } from "zod";
import config from "../config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const globalErrorHandler = async (
    err: any,
    _req: Request,
    res: Response,
    _next: NextFunction
) => {
    if (config.node_env === "development") {
        console.log("Error from Global Error Handler", err);
    }

    let statusCode: number = err.statusCode || httpStatus.INTERNAL_SERVER_ERROR;
    let errorMessage = err.message || "Internal Server Error";
    let errorName = err.name || "Internal Server Error";

    if (err instanceof ZodError) {
        statusCode = httpStatus.BAD_REQUEST;
        errorName = "ZodValidationError";
        errorMessage = err.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join(", ");
    } else if (err instanceof mongoose.Error.ValidationError) {
        statusCode = httpStatus.BAD_REQUEST;
        errorName = "MongooseValidationError";
        errorMessage = Object.values(err.errors)
            .map((val) => val.message)
            .join(", ");
    } else if (err instanceof mongoose.Error.CastError) {
        statusCode = httpStatus.BAD_REQUEST;
        errorName = "CastError";
        errorMessage = `Invalid ${err.path}: ${err.value}`;
    } else if (err.code === 11000) {
        statusCode = httpStatus.CONFLICT;
        errorName = "DuplicateKeyError";
        const field = Object.keys(err.keyPattern || {})[0] || "field";
        errorMessage = `Duplicate value entered for ${field}`;
    } else if (err instanceof Error) {
        errorMessage = err.message;
    }

    res.status(statusCode).json({
        success: false,
        statusCode,
        name: config.node_env === "development" ? errorName : "Error",
        message:
            config.node_env === "development" || statusCode < 500
                ? errorMessage
                : "Internal Server Error",
        error: config.node_env === "development" ? err : undefined,
        stack: config.node_env === "development" ? err.stack : undefined,
    });
};