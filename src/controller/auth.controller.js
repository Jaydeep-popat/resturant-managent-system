import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { User } from '../models/user.model.js';
import { ApiError } from '../utils/apiError.js';
import { apiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const generateAccessToken = (id) => {
    return jwt.sign(
        { id },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

const options = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
};

export const registerUser = asyncHandler(async (req, res) => {
    const { username, email, password, role = 'staff' } = req.body;

    // Check if user already exists
    const existedUser = await User.findByUsername(username) || await User.findByEmail(email);
    if (existedUser) {
        throw new ApiError(409, "User with email or username already exists");
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await User.create({
        username,
        email,
        password: hashedPassword,
        role
    });

    if (!user) {
        throw new ApiError(500, "Something went wrong while registering the user");
    }

    // Remove password from response
    const { password: _, ...userWithoutPassword } = user;

    return res.status(201).json(
        new apiResponse(201, userWithoutPassword, "User registered successfully")
    );
});

export const loginUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username && !email) {
        throw new ApiError(400, "Username or email is required");
    }

    // Find user
    const user = await User.findByUsername(username) || await User.findByEmail(email);
    if (!user) {
        throw new ApiError(404, "User does not exist");
    }

    // Check password
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new ApiError(401, "Invalid user credentials");
    }

    // Generate access token
    const accessToken = generateAccessToken(user.id);

    // Remove password from response
    const { password: _, ...loggedInUser } = user;

    return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .json(
            new apiResponse(
                200,
                {
                    user: loggedInUser,
                    accessToken
                },
                "User logged in successfully"
            )
        );
});

export const logoutUser = asyncHandler(async (req, res) => {
    return res
        .status(200)
        .clearCookie("accessToken", options)
        .json(new apiResponse(200, {}, "User logged out"));
});

export const getCurrentUser = asyncHandler(async (req, res) => {
    const { password: _, ...userWithoutPassword } = req.user;
    
    return res
        .status(200)
        .json(new apiResponse(200, userWithoutPassword, "Current user fetched successfully"));
});

export const changeCurrentPassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword } = req.body;

    const user = await User.findById(req.user?.id);
    if (!user) {
        throw new ApiError(404, "User not found");
    }

    const isPasswordCorrect = await bcrypt.compare(oldPassword, user.password);
    if (!isPasswordCorrect) {
        throw new ApiError(400, "Invalid old password");
    }

    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    await User.updateById(user.id, { password: hashedNewPassword });

    return res
        .status(200)
        .json(new apiResponse(200, {}, "Password changed successfully"));
});

export const updateUserProfile = asyncHandler(async (req, res) => {
    const { username, email } = req.body;

    if (!username && !email) {
        throw new ApiError(400, "At least one field is required");
    }

    const updateData = {};
    if (username) updateData.username = username;
    if (email) updateData.email = email;

    // Check for existing username/email
    if (username) {
        const existingUser = await User.findByUsername(username);
        if (existingUser && existingUser.id !== req.user.id) {
            throw new ApiError(409, "Username already taken");
        }
    }

    if (email) {
        const existingUser = await User.findByEmail(email);
        if (existingUser && existingUser.id !== req.user.id) {
            throw new ApiError(409, "Email already taken");
        }
    }

    const user = await User.updateById(req.user.id, updateData);
    if (!user) {
        throw new ApiError(500, "Failed to update user profile");
    }

    const { password: _, ...userWithoutPassword } = user;

    return res
        .status(200)
        .json(new apiResponse(200, userWithoutPassword, "Profile updated successfully"));
});

export const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.accessToken || req.body.refreshToken;

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Unauthorized request");
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, process.env.JWT_SECRET);
        const user = await User.findById(decodedToken?.id);

        if (!user) {
            throw new ApiError(401, "Invalid refresh token");
        }

        const accessToken = generateAccessToken(user.id);
        const { password: _, ...userWithoutPassword } = user;

        return res
            .status(200)
            .cookie("accessToken", accessToken, options)
            .json(
                new apiResponse(
                    200,
                    { user: userWithoutPassword, accessToken },
                    "Access token refreshed"
                )
            );
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token");
    }
});