import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { ApiError } from './utils/apiError.js';
import { apiResponse } from './utils/apiResponse.js';

const app = express();

// CORS configuration
app.use(cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    credentials: true
}));

// Middleware configuration
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(express.static("public"));
app.use(cookieParser());

// Health check route
app.get('/api/health', (req, res) => {
    res.status(200).json(new apiResponse(200, null, "Server is healthy"));
});

// Import routes
import authRoutes from './router/auth.routes.js';
import categoryRoutes from './router/category.routes.js';
import foodRoutes from './router/food.routes.js';
import billRoutes from './router/bill.routes.js';

// Route declarations
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/foods', foodRoutes);
app.use('/api/bills', billRoutes);

// 404 handler - must be after all other routes
app.use((req, res, next) => {
    const error = new ApiError(404, `Route ${req.originalUrl} not found`);
    next(error);
});

// Global error handling middleware
app.use((err, req, res, next) => {
    let error = err;

    if (!(error instanceof ApiError)) {
        const statusCode = error.statusCode || 500;
        const message = error.message || "Something went wrong";
        error = new ApiError(statusCode, message, error?.errors || [], err.stack);
    }

    const response = {
        ...error,
        message: error.message,
        ...(process.env.NODE_ENV === "development" && { stack: error.stack })
    };

    return res.status(error.statusCode).json(response);
});

export { app };
