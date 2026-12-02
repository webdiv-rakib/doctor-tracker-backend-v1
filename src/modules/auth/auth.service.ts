import httpStatus from 'http-status';
import { AppError } from "../../utils/AppError";
import { jwtUtils } from '../../utils/jwt';
import config from '../../config';
import { SignOptions } from 'jsonwebtoken';
import { User } from '../../models/auth';


const loginUser = async (payload: { email: string; password: string }) => {
    const user = await User.findOne({ email: payload.email });

    if (!user) {
        throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    const isPasswordMatched = await user.comparePassword(payload.password);
    if (!isPasswordMatched) {
        throw new AppError(httpStatus.UNAUTHORIZED, "Invalid email or password");
    }

    const jwtPayload = {
        userId: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
    };

    const accessToken = jwtUtils.createToken(
        jwtPayload,
        config.jwt_access_secret as string,
        (config.jwt_access_expires_in || "7d") as SignOptions["expiresIn"]
    );

    return {
        accessToken,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
        },
    };
};

const getCurrentUser = async (userId: string) => {
    const user = await User.findById(userId).select("-password").lean();
    if (!user) {
        throw new AppError(httpStatus.NOT_FOUND, "User not found");
    }
    return user;
};

export const AuthService = {
    loginUser,
    getCurrentUser,
};