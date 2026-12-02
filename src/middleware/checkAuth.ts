import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import { JwtPayload } from "jsonwebtoken";
import config from "../config";
import { catchAsync } from "../utils/catchAsync";
import { jwtUtils } from "../utils/jwt";
import { User } from "../models/auth";


export type UserRole = "admin";

declare global {
    namespace Express {
        interface Request {
            user?: {
                email: string;
                name: string;
                userId: string;
                role: UserRole;
            };
        }
    }
}

export const auth = (...requiredRoles: UserRole[]) => {
    return catchAsync(async (req: Request, _res: Response, next: NextFunction) => {
        const token = req.cookies?.accessToken
            ? req.cookies.accessToken
            : req.headers.authorization?.startsWith("Bearer ")
                ? req.headers.authorization.split(" ")[1]
                : req.headers.authorization;

        if (!token) {
            const err: any = new Error("You are not logged in. Please log in to access this resource.");
            err.statusCode = httpStatus.UNAUTHORIZED;
            throw err;
        }

        const verifiedToken = jwtUtils.verifyToken(token, config.jwt_access_secret as string);

        if (!verifiedToken.success) {
            const err: any = new Error(verifiedToken.error || "Invalid or expired token");
            err.statusCode = httpStatus.UNAUTHORIZED;
            throw err;
        }

        const { email, name, userId, role } = verifiedToken.data as JwtPayload;

        if (requiredRoles.length && !requiredRoles.includes(role)) {
            const err: any = new Error("Forbidden. You don't have permission to access this resource.");
            err.statusCode = httpStatus.FORBIDDEN;
            throw err;
        }

        const user = await User.findOne({ _id: userId, email }).select("-password").lean();

        if (!user) {
            const err: any = new Error("User not found. Please log in again.");
            err.statusCode = httpStatus.UNAUTHORIZED;
            throw err;
        }

        req.user = {
            email: user.email,
            name: user.name,
            userId: user._id.toString(),
            role: user.role,
        };

        next();
    });
};