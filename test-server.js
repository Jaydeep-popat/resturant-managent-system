import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { apiResponse } from './src/utils/apiResponse.js';

const app = express();
const PORT = process.env.PORT || 8000;

// Basic middleware
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true
}));

app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());

// Test route
app.get('/api/health', (req, res) => {
    res.status(200).json(new apiResponse(200, { 
        server: "Restaurant Management System",
        status: "healthy",
        timestamp: new Date().toISOString()
    }, "Server is running successfully"));
});

// Start server
app.listen(PORT, () => {
    console.log(`🚀 Test server is running at port: ${PORT}`);
    console.log(`📱 Health check: http://localhost:${PORT}/api/health`);
    console.log(`✅ Basic Express setup is working!`);
});

app.on("error", (err) => {
    console.log("❌ Server error:", err);
});