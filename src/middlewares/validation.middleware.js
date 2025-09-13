import { ApiError } from '../utils/apiError.js';

export const validateRequired = (fields) => {
    return (req, res, next) => {
        const missingFields = [];
        
        fields.forEach(field => {
            if (!req.body[field] && req.body[field] !== 0) {
                missingFields.push(field);
            }
        });
        
        if (missingFields.length > 0) {
            throw new ApiError(400, `Missing required fields: ${missingFields.join(', ')}`);
        }
        
        next();
    };
};

export const validateEmail = (req, res, next) => {
    const { email } = req.body;
    
    if (email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            throw new ApiError(400, "Please provide a valid email address");
        }
    }
    
    next();
};

export const validatePassword = (req, res, next) => {
    const { password } = req.body;
    
    if (password) {
        if (password.length < 6) {
            throw new ApiError(400, "Password must be at least 6 characters long");
        }
    }
    
    next();
};

export const validatePrice = (req, res, next) => {
    const { price } = req.body;
    
    if (price !== undefined) {
        const priceNum = parseFloat(price);
        if (isNaN(priceNum) || priceNum < 0) {
            throw new ApiError(400, "Price must be a valid positive number");
        }
        req.body.price = priceNum;
    }
    
    next();
};

export const validateQuantity = (req, res, next) => {
    const { quantity } = req.body;
    
    if (quantity !== undefined) {
        const quantityNum = parseInt(quantity);
        if (isNaN(quantityNum) || quantityNum < 0) {
            throw new ApiError(400, "Quantity must be a valid non-negative integer");
        }
        req.body.quantity = quantityNum;
    }
    
    next();
};

export const validatePagination = (req, res, next) => {
    let { page = 1, limit = 50 } = req.query;
    
    page = parseInt(page);
    limit = parseInt(limit);
    
    if (isNaN(page) || page < 1) {
        page = 1;
    }
    
    if (isNaN(limit) || limit < 1 || limit > 100) {
        limit = 50;
    }
    
    req.pagination = {
        page,
        limit,
        offset: (page - 1) * limit
    };
    
    next();
};

export const validateBillItems = (req, res, next) => {
    const { items } = req.body;
    
    if (!items || !Array.isArray(items) || items.length === 0) {
        throw new ApiError(400, "Bill must contain at least one item");
    }
    
    for (const item of items) {
        if (!item.food_id || !item.quantity || !item.price) {
            throw new ApiError(400, "Each item must have food_id, quantity, and price");
        }
        
        if (parseInt(item.quantity) <= 0) {
            throw new ApiError(400, "Item quantity must be greater than 0");
        }
        
        if (parseFloat(item.price) <= 0) {
            throw new ApiError(400, "Item price must be greater than 0");
        }
    }
    
    next();
};

export const sanitizeInput = (req, res, next) => {
    // Basic input sanitization
    const sanitize = (obj) => {
        for (const key in obj) {
            if (typeof obj[key] === 'string') {
                obj[key] = obj[key].trim();
                // Remove potential script tags
                obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
            } else if (typeof obj[key] === 'object' && obj[key] !== null) {
                sanitize(obj[key]);
            }
        }
    };
    
    if (req.body) sanitize(req.body);
    if (req.query) sanitize(req.query);
    if (req.params) sanitize(req.params);
    
    next();
};