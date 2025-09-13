import mysql2 from 'mysql2/promise';
import { DB_NAME } from '../constant.js';

let pool = null;

const connectDB = async () => {
    try {
        if (pool) {
            return pool;
        }

        // Create connection pool
        pool = mysql2.createPool({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || DB_NAME,
            port: process.env.DB_PORT || 3306,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });

        // Test the connection
        const connection = await pool.getConnection();
        console.log(`✅ MySQL Connected: ${connection.config.host}:${connection.config.port}`);
        connection.release();

        // Create database tables if they don't exist
        await createTables();

        return pool;
    } catch (error) {
        console.error("❌ MySQL connection failed:", error.message);
        process.exit(1);
    }
};

const createTables = async () => {
    try {
        // Create categories table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS categories (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL UNIQUE,
                description TEXT,
                image_url VARCHAR(255),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Create foods table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS foods (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price DECIMAL(10, 2) NOT NULL,
                category_id INT,
                image_url VARCHAR(255),
                is_available BOOLEAN DEFAULT TRUE,
                quantity INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
            )
        `);

        // Create users table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(50) NOT NULL UNIQUE,
                email VARCHAR(100) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role ENUM('admin', 'manager', 'staff') DEFAULT 'staff',
                is_active BOOLEAN DEFAULT TRUE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Create bills table
        await pool.execute(`
            CREATE TABLE IF NOT EXISTS bills (
                id INT AUTO_INCREMENT PRIMARY KEY,
                bill_number VARCHAR(50) NOT NULL UNIQUE,
                customer_name VARCHAR(100),
                items JSON NOT NULL,
                subtotal DECIMAL(10, 2) NOT NULL,
                tax_amount DECIMAL(10, 2) DEFAULT 0,
                discount_amount DECIMAL(10, 2) DEFAULT 0,
                total_amount DECIMAL(10, 2) NOT NULL,
                payment_method ENUM('cash', 'card', 'online') DEFAULT 'cash',
                status ENUM('pending', 'paid', 'cancelled') DEFAULT 'pending',
                created_by INT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
            )
        `);

        console.log("✅ Database tables created successfully");
        
        // Insert default admin user and categories if they don't exist
        await insertDefaultData();
        
    } catch (error) {
        console.error("❌ Error creating tables:", error.message);
        throw error;
    }
};

const insertDefaultData = async () => {
    try {
        // Check if admin user exists
        const [adminUsers] = await pool.execute(
            'SELECT id FROM users WHERE role = ? LIMIT 1',
            ['admin']
        );

        if (adminUsers.length === 0) {
            // Import bcrypt dynamically to avoid circular dependency
            const bcrypt = await import('bcrypt');
            const hashedPassword = await bcrypt.default.hash('admin123', 10);
            
            await pool.execute(`
                INSERT INTO users (username, email, password, role) 
                VALUES (?, ?, ?, ?)
            `, ['admin', 'admin@restaurant.com', hashedPassword, 'admin']);
            
            console.log("✅ Default admin user created (username: admin, password: admin123)");
        }

        // Check if categories exist
        const [categories] = await pool.execute('SELECT id FROM categories LIMIT 1');
        
        if (categories.length === 0) {
            const defaultCategories = [
                ['Appetizers', 'Delicious starters to begin your meal'],
                ['Main Courses', 'Hearty main dishes'],
                ['Desserts', 'Sweet treats to end your meal'],
                ['Beverages', 'Refreshing drinks'],
                ['Salads', 'Fresh and healthy salads']
            ];

            for (const [name, description] of defaultCategories) {
                await pool.execute(`
                    INSERT INTO categories (name, description) 
                    VALUES (?, ?)
                `, [name, description]);
            }
            
            console.log("✅ Default categories created");
        }

    } catch (error) {
        console.error("❌ Error inserting default data:", error.message);
    }
};

const getDB = () => {
    if (!pool) {
        throw new Error('Database not initialized. Call connectDB first.');
    }
    return pool;
};

export { connectDB, getDB };