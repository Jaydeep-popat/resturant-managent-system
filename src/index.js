import dotenv from 'dotenv';
import { connectDB } from './db/connection.js';
import { app } from './app.js';

// Load environment variables
dotenv.config({
    path: './.env'
});

const PORT = process.env.PORT || 8000;

// Connect to database and start server
connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`🚀 Server is running at port: ${PORT}`);
            console.log(`📱 Health check: http://localhost:${PORT}/api/health`);
            console.log(`📚 API base URL: http://localhost:${PORT}/api`);
        });
        
        app.on("error", (err) => {
            console.log("❌ Server error:", err);
            throw err;
        });
    })
    .catch((err) => {
        console.log("❌ MySQL connection failed!!!", err);
        process.exit(1);
    });
