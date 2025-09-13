# Restaurant Management System API Documentation

## Overview
This API provides complete backend functionality for a Restaurant Management System with authentication, food/category management, and billing capabilities.

## Base URL
```
http://localhost:8000/api
```

## Authentication
The API uses JWT tokens stored in HTTP-only cookies for authentication. Include credentials in requests for protected endpoints.

### Cookie Configuration
- **Name**: `accessToken`
- **HTTP-Only**: true
- **Secure**: true (in production)
- **SameSite**: strict
- **Max Age**: 7 days

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
Update the `.env` file with your database credentials:
```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=restaurant_db
DB_PORT=3306

# JWT Configuration
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRES_IN=7d

# Other configurations...
```

### 3. Database Setup
**Prerequisites**: Ensure MySQL is installed and running on your system.

1. **Install MySQL** (if not already installed):
   - Download from [MySQL Official Website](https://dev.mysql.com/downloads/mysql/)
   - Or install via package manager (Windows: Chocolatey, scoop)

2. **Start MySQL Service**:
   ```bash
   # Windows (Run as Administrator)
   net start mysql
   
   # Or use MySQL Workbench/phpMyAdmin to ensure MySQL is running
   ```

3. **Create Database** (optional - the app will create it automatically):
   ```sql
   CREATE DATABASE restaurant_db;
   ```

The application will automatically:
- Create necessary tables on startup
- Insert default admin user (username: `admin`, password: `admin123`)
- Create default categories

### 4. Start the Server
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Health Check
```http
GET /api/health
```
Returns server status.

---

## Authentication Endpoints

### Register User
```http
POST /api/auth/register
Content-Type: application/json

{
  "username": "johndoe",
  "email": "john@example.com",
  "password": "password123",
  "role": "staff" // optional: staff, manager, admin
}
```

### Login
```http
POST /api/auth/login
Content-Type: application/json

{
  "username": "admin", // or email
  "password": "admin123"
}
```

### Logout
```http
POST /api/auth/logout
```

### Get Current User
```http
GET /api/auth/current-user
```

### Change Password
```http
POST /api/auth/change-password
Content-Type: application/json

{
  "oldPassword": "currentPassword",
  "newPassword": "newPassword123"
}
```

### Update Profile
```http
PATCH /api/auth/update-profile
Content-Type: application/json

{
  "username": "newusername",
  "email": "newemail@example.com"
}
```

---

## Category Endpoints

### Get All Categories
```http
GET /api/categories?page=1&limit=10
```

### Get Category by ID
```http
GET /api/categories/{id}
```

### Get Category with Foods
```http
GET /api/categories/{id}/foods
```

### Create Category (Manager/Admin only)
```http
POST /api/categories
Content-Type: application/json

{
  "name": "Appetizers",
  "description": "Delicious starters",
  "image_url": "https://example.com/image.jpg"
}
```

### Update Category (Manager/Admin only)
```http
PATCH /api/categories/{id}
Content-Type: application/json

{
  "name": "Updated Name",
  "description": "Updated description"
}
```

### Delete Category (Manager/Admin only)
```http
DELETE /api/categories/{id}
```

---

## Food Endpoints

### Get All Foods
```http
GET /api/foods?page=1&limit=10&category_id=1&is_available=true&search=pizza&min_price=10&max_price=50
```

### Get Available Foods Only
```http
GET /api/foods/available?page=1&limit=10
```

### Get Food by ID
```http
GET /api/foods/{id}
```

### Get Foods by Category
```http
GET /api/foods/category/{categoryId}?page=1&limit=10
```

### Create Food (Manager/Admin only)
```http
POST /api/foods
Content-Type: application/json

{
  "name": "Margherita Pizza",
  "description": "Classic pizza with tomato and mozzarella",
  "price": 12.99,
  "category_id": 1,
  "image_url": "https://example.com/pizza.jpg",
  "is_available": true,
  "quantity": 10
}
```

### Update Food (Manager/Admin only)
```http
PATCH /api/foods/{id}
Content-Type: application/json

{
  "name": "Updated Name",
  "price": 15.99,
  "is_available": false
}
```

### Delete Food (Manager/Admin only)
```http
DELETE /api/foods/{id}
```

### Update Food Quantity (Staff+)
```http
PATCH /api/foods/{id}/quantity
Content-Type: application/json

{
  "quantity": 25
}
```

### Increment Food Quantity (Staff+)
```http
PATCH /api/foods/{id}/quantity/increment
Content-Type: application/json

{
  "amount": 5 // optional, defaults to 1
}
```

### Decrement Food Quantity (Staff+)
```http
PATCH /api/foods/{id}/quantity/decrement
Content-Type: application/json

{
  "amount": 3 // optional, defaults to 1
}
```

---

## Bill Endpoints

### Calculate Bill (Public)
```http
POST /api/bills/calculate
Content-Type: application/json

{
  "customer_name": "John Doe",
  "items": [
    {
      "food_id": 1,
      "quantity": 2,
      "price": 12.99 // optional, uses food price if not provided
    },
    {
      "food_id": 2,
      "quantity": 1
    }
  ],
  "tax_rate": 10, // percentage, optional
  "discount_amount": 5 // fixed amount, optional
}
```

### Create Bill (Staff+)
```http
POST /api/bills
Content-Type: application/json

{
  "customer_name": "John Doe",
  "items": [
    {
      "food_id": 1,
      "quantity": 2,
      "price": 12.99
    }
  ],
  "tax_rate": 10,
  "discount_amount": 5,
  "payment_method": "cash" // cash, card, online
}
```

### Get All Bills (Staff+)
```http
GET /api/bills?page=1&limit=10&status=paid&payment_method=cash&date_from=2024-01-01&date_to=2024-12-31
```

### Get Bill by ID (Staff+)
```http
GET /api/bills/{id}
```

### Get Bill by Number (Staff+)
```http
GET /api/bills/number/{billNumber}
```

### Update Bill Status (Manager/Admin only)
```http
PATCH /api/bills/{id}/status
Content-Type: application/json

{
  "status": "paid" // pending, paid, cancelled
}
```

### Update Bill (Manager/Admin only)
```http
PATCH /api/bills/{id}
Content-Type: application/json

{
  "customer_name": "Updated Name",
  "payment_method": "card"
}
```

### Delete Bill (Manager/Admin only)
```http
DELETE /api/bills/{id}
```

### Get Bill Statistics (Manager/Admin only)
```http
GET /api/bills/stats/overview?date_from=2024-01-01&date_to=2024-12-31
```

### Get Daily Statistics (Manager/Admin only)
```http
GET /api/bills/stats/daily?days=30
```

---

## Response Format

### Success Response
```json
{
  "statusCode": 200,
  "data": {
    // Response data
  },
  "message": "Success message",
  "success": true
}
```

### Error Response
```json
{
  "statusCode": 400,
  "data": null,
  "message": "Error message",
  "success": false,
  "errors": []
}
```

### Paginated Response
```json
{
  "statusCode": 200,
  "data": {
    "items": [...],
    "pagination": {
      "total": 100,
      "page": 1,
      "limit": 10,
      "totalPages": 10
    }
  },
  "message": "Items fetched successfully",
  "success": true
}
```

---

## User Roles and Permissions

### Admin
- Full access to all endpoints
- Can manage users, categories, foods, and bills
- Access to all statistics and reports

### Manager
- Can manage categories and foods
- Can create, update, and manage bills
- Access to statistics and reports
- Cannot manage admin users

### Staff
- Can view categories and foods
- Can create bills and update food quantities
- Limited access to bill management
- Cannot access statistics

---

## Error Codes

- **400**: Bad Request - Invalid input data
- **401**: Unauthorized - Missing or invalid authentication
- **403**: Forbidden - Insufficient permissions
- **404**: Not Found - Resource not found
- **409**: Conflict - Resource already exists
- **500**: Internal Server Error - Server-side error

---

## Database Schema

### Users Table
- `id` (Primary Key)
- `username` (Unique)
- `email` (Unique)
- `password` (Hashed)
- `role` (admin, manager, staff)
- `is_active` (Boolean)
- `created_at`, `updated_at`

### Categories Table
- `id` (Primary Key)
- `name` (Unique)
- `description`
- `image_url`
- `created_at`, `updated_at`

### Foods Table
- `id` (Primary Key)
- `name`
- `description`
- `price` (Decimal)
- `category_id` (Foreign Key)
- `image_url`
- `is_available` (Boolean)
- `quantity` (Integer)
- `created_at`, `updated_at`

### Bills Table
- `id` (Primary Key)
- `bill_number` (Unique)
- `customer_name`
- `items` (JSON)
- `subtotal`, `tax_amount`, `discount_amount`, `total_amount`
- `payment_method` (cash, card, online)
- `status` (pending, paid, cancelled)
- `created_by` (Foreign Key to Users)
- `created_at`, `updated_at`

---

## Development Notes

### Default Admin Account
- **Username**: admin
- **Password**: admin123
- **Email**: admin@restaurant.com

### Security Features
- Passwords hashed with bcrypt (10 rounds)
- JWT tokens with configurable expiration
- HTTP-only cookies for token storage
- Input validation and sanitization
- Role-based access control
- SQL injection protection via parameterized queries

### Performance Considerations
- Database connection pooling
- Paginated responses
- Optimized queries with proper indexing
- Error handling with graceful degradation#   r e s t u r a n t - m a n a g e n t - s y s t e m  
 