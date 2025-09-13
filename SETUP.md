# Quick Setup Guide

## Prerequisites
1. **Node.js** (v14 or higher)
2. **MySQL** (v8.0 or higher)

## Setup Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Start MySQL Service
Ensure MySQL is running on your system:

**Windows:**
```bash
# Run as Administrator
net start mysql
```

**macOS:**
```bash
brew services start mysql
```

**Linux:**
```bash
sudo systemctl start mysql
```

### 3. Configure Environment
Update `.env` file with your MySQL credentials:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=restaurant_db
DB_PORT=3306

JWT_SECRET=your_strong_jwt_secret_here
```

### 4. Test Database Connection
You can test if MySQL is accessible:
```bash
mysql -u root -p
```

### 5. Start the Server
```bash
# Development mode (with auto-restart)
npm run dev

# Production mode
npm start
```

### 6. Verify Installation
Open your browser and visit:
- Health Check: http://localhost:8000/api/health
- API Documentation: See README.md for full API reference

## Default Admin Account
- **Username**: admin
- **Password**: admin123
- **Email**: admin@restaurant.com

## Troubleshooting

### MySQL Connection Issues
1. **Check MySQL Status**:
   ```bash
   # Windows
   sc query mysql
   
   # macOS/Linux
   brew services list | grep mysql
   systemctl status mysql
   ```

2. **Verify Credentials**:
   - Ensure DB_USER and DB_PASSWORD in .env are correct
   - Test connection: `mysql -u [username] -p`

3. **Check Port**:
   - Default MySQL port is 3306
   - Verify with: `netstat -an | grep 3306`

### Port Issues
If port 8000 is in use, change PORT in .env file:
```env
PORT=3001
```

### Permission Issues
- Ensure MySQL user has database creation permissions
- Grant privileges: `GRANT ALL PRIVILEGES ON *.* TO 'username'@'localhost';`

## Development Notes

### API Testing
Use tools like Postman, Insomnia, or curl to test endpoints:
```bash
# Test health endpoint
curl http://localhost:8000/api/health

# Test login
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

### Database Reset
To reset database and recreate tables:
1. Stop the server
2. Drop database: `DROP DATABASE restaurant_db;`
3. Restart server (it will recreate everything)

### Adding Sample Data
Once server is running, you can add sample categories and foods via API endpoints or directly in MySQL.