import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "");
        
        if (!token) {
            throw new ApiError(401, "Unauthorized request");
        }

        const decodedToken = jwt.verify(token, process.env.JWT_SECRET);
        
        const user = await User.findById(decodedToken?.id);
        
        if (!user) {
            throw new ApiError(401, "Invalid access token");
        }

        req.user = user;
        next();
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token");
    }
});

export const verifyAdmin = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized request");
    }
    
    if (req.user.role !== 'admin') {
        throw new ApiError(403, "Access denied. Admin privileges required.");
    }
    
    next();
});

export const verifyManager = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized request");
    }
    
    if (!['admin', 'manager'].includes(req.user.role)) {
        throw new ApiError(403, "Access denied. Manager or Admin privileges required.");
    }
    
    next();
});

export const verifyStaff = asyncHandler(async (req, res, next) => {
    if (!req.user) {
        throw new ApiError(401, "Unauthorized request");
    }
    
    if (!['admin', 'manager', 'staff'].includes(req.user.role)) {
        throw new ApiError(403, "Access denied. Staff privileges required.");
    }
    
    next();
});