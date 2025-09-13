import { Food } from '../models/food.model.js';
import { Category } from '../models/category.model.js';
import { ApiError } from '../utils/apiError.js';
import { apiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAllFoods = asyncHandler(async (req, res) => {
    const { limit, offset } = req.pagination;
    const filters = {};
    
    // Extract filters from query parameters
    if (req.query.category_id) filters.category_id = req.query.category_id;
    if (req.query.is_available !== undefined) filters.is_available = req.query.is_available === 'true';
    if (req.query.search) filters.search = req.query.search;
    if (req.query.min_price) filters.min_price = parseFloat(req.query.min_price);
    if (req.query.max_price) filters.max_price = parseFloat(req.query.max_price);
    
    const foods = await Food.getAll(filters, limit, offset);
    const total = await Food.count(filters);
    
    return res.status(200).json(
        new apiResponse(200, {
            foods,
            pagination: {
                total,
                page: req.pagination.page,
                limit: req.pagination.limit,
                totalPages: Math.ceil(total / limit)
            },
            filters
        }, "Foods fetched successfully")
    );
});

export const getFoodById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const food = await Food.findById(id);
    if (!food) {
        throw new ApiError(404, "Food item not found");
    }
    
    return res.status(200).json(
        new apiResponse(200, food, "Food item fetched successfully")
    );
});

export const getAvailableFoods = asyncHandler(async (req, res) => {
    const { limit, offset } = req.pagination;
    
    const foods = await Food.getAvailable(limit, offset);
    const total = await Food.count({ is_available: true });
    
    return res.status(200).json(
        new apiResponse(200, {
            foods,
            pagination: {
                total,
                page: req.pagination.page,
                limit: req.pagination.limit,
                totalPages: Math.ceil(total / limit)
            }
        }, "Available foods fetched successfully")
    );
});

export const getFoodsByCategory = asyncHandler(async (req, res) => {
    const { categoryId } = req.params;
    const { limit, offset } = req.pagination;
    
    // Check if category exists
    const category = await Category.findById(categoryId);
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    
    const foods = await Food.getByCategoryId(categoryId, limit, offset);
    const total = await Food.count({ category_id: categoryId });
    
    return res.status(200).json(
        new apiResponse(200, {
            foods,
            category,
            pagination: {
                total,
                page: req.pagination.page,
                limit: req.pagination.limit,
                totalPages: Math.ceil(total / limit)
            }
        }, "Foods by category fetched successfully")
    );
});

export const createFood = asyncHandler(async (req, res) => {
    const { name, description, price, category_id, image_url, is_available, quantity } = req.body;
    
    // Validate category if provided
    if (category_id) {
        const category = await Category.findById(category_id);
        if (!category) {
            throw new ApiError(404, "Category not found");
        }
    }
    
    const food = await Food.create({
        name,
        description,
        price,
        category_id,
        image_url,
        is_available,
        quantity
    });
    
    if (!food) {
        throw new ApiError(500, "Failed to create food item");
    }
    
    return res.status(201).json(
        new apiResponse(201, food, "Food item created successfully")
    );
});

export const updateFood = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, price, category_id, image_url, is_available, quantity } = req.body;
    
    // Check if food exists
    const existingFood = await Food.findById(id);
    if (!existingFood) {
        throw new ApiError(404, "Food item not found");
    }
    
    // Validate category if provided
    if (category_id) {
        const category = await Category.findById(category_id);
        if (!category) {
            throw new ApiError(404, "Category not found");
        }
    }
    
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (price !== undefined) updateData.price = price;
    if (category_id !== undefined) updateData.category_id = category_id;
    if (image_url !== undefined) updateData.image_url = image_url;
    if (is_available !== undefined) updateData.is_available = is_available;
    if (quantity !== undefined) updateData.quantity = quantity;
    
    const food = await Food.updateById(id, updateData);
    if (!food) {
        throw new ApiError(500, "Failed to update food item");
    }
    
    return res.status(200).json(
        new apiResponse(200, food, "Food item updated successfully")
    );
});

export const deleteFood = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Check if food exists
    const food = await Food.findById(id);
    if (!food) {
        throw new ApiError(404, "Food item not found");
    }
    
    await Food.deleteById(id);
    
    return res.status(200).json(
        new apiResponse(200, {}, "Food item deleted successfully")
    );
});

export const updateFoodQuantity = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { quantity } = req.body;
    
    if (quantity === undefined) {
        throw new ApiError(400, "Quantity is required");
    }
    
    // Check if food exists
    const existingFood = await Food.findById(id);
    if (!existingFood) {
        throw new ApiError(404, "Food item not found");
    }
    
    const food = await Food.updateQuantity(id, quantity);
    
    return res.status(200).json(
        new apiResponse(200, food, "Food quantity updated successfully")
    );
});

export const incrementFoodQuantity = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { amount = 1 } = req.body;
    
    // Check if food exists
    const existingFood = await Food.findById(id);
    if (!existingFood) {
        throw new ApiError(404, "Food item not found");
    }
    
    const food = await Food.incrementQuantity(id, amount);
    
    return res.status(200).json(
        new apiResponse(200, food, "Food quantity incremented successfully")
    );
});

export const decrementFoodQuantity = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { amount = 1 } = req.body;
    
    // Check if food exists
    const existingFood = await Food.findById(id);
    if (!existingFood) {
        throw new ApiError(404, "Food item not found");
    }
    
    const food = await Food.decrementQuantity(id, amount);
    
    return res.status(200).json(
        new apiResponse(200, food, "Food quantity decremented successfully")
    );
});