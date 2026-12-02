import httpStatus from 'http-status';
import config from "../../config";
import { catchAsync } from "../../utils/catchAsync";
import { sendResponse } from "../../utils/sendResponse";
import { AuthService } from "./auth.service";

const login = catchAsync(async (req, res) => {
    const result = await AuthService.loginUser(req.body);

    const isProd = config.node_env === "production";

    res.cookie("accessToken", result.accessToken, {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Logged in successfully",
        data: result,
    });
});

const getMe = catchAsync(async (req, res) => {
    const result = await AuthService.getCurrentUser(req.user!.userId);

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "User profile retrieved successfully",
        data: result,
    });
});

const logout = catchAsync(async (_req, res) => {
    const isProd = config.node_env === "production";

    res.clearCookie("accessToken", {
        httpOnly: true,
        secure: isProd,
        sameSite: isProd ? "none" : "lax",
    });

    sendResponse(res, {
        statusCode: httpStatus.OK,
        success: true,
        message: "Logged out successfully",
        data: null
    });
});

export const AuthController = {
    login,
    getMe,
    logout,
};