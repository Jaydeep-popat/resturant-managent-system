import { Category } from '../models/category.model.js';
import { ApiError } from '../utils/apiError.js';
import { apiResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getAllCategories = asyncHandler(async (req, res) => {
    const { limit, offset } = req.pagination;
    
    const categories = await Category.getAll(limit, offset);
    const total = await Category.count();
    
    return res.status(200).json(
        new apiResponse(200, {
            categories,
            pagination: {
                total,
                page: req.pagination.page,
                limit: req.pagination.limit,
                totalPages: Math.ceil(total / limit)
            }
        }, "Categories fetched successfully")
    );
});

export const getCategoryById = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const category = await Category.findById(id);
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    
    return res.status(200).json(
        new apiResponse(200, category, "Category fetched successfully")
    );
});

export const getCategoryWithFoods = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    const category = await Category.getCategoryWithFoods(id);
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    
    return res.status(200).json(
        new apiResponse(200, category, "Category with foods fetched successfully")
    );
});

export const createCategory = asyncHandler(async (req, res) => {
    const { name, description, image_url } = req.body;
    
    // Check if category already exists
    const existingCategory = await Category.findByName(name);
    if (existingCategory) {
        throw new ApiError(409, "Category with this name already exists");
    }
    
    const category = await Category.create({
        name,
        description,
        image_url
    });
    
    if (!category) {
        throw new ApiError(500, "Failed to create category");
    }
    
    return res.status(201).json(
        new apiResponse(201, category, "Category created successfully")
    );
});

export const updateCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, image_url } = req.body;
    
    // Check if category exists
    const existingCategory = await Category.findById(id);
    if (!existingCategory) {
        throw new ApiError(404, "Category not found");
    }
    
    // Check if name is being changed and if new name already exists
    if (name && name !== existingCategory.name) {
        const categoryWithSameName = await Category.findByName(name);
        if (categoryWithSameName) {
            throw new ApiError(409, "Category with this name already exists");
        }
    }
    
    const updateData = {};
    if (name !== undefined) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (image_url !== undefined) updateData.image_url = image_url;
    
    const category = await Category.updateById(id, updateData);
    if (!category) {
        throw new ApiError(500, "Failed to update category");
    }
    
    return res.status(200).json(
        new apiResponse(200, category, "Category updated successfully")
    );
});

export const deleteCategory = asyncHandler(async (req, res) => {
    const { id } = req.params;
    
    // Check if category exists
    const category = await Category.findById(id);
    if (!category) {
        throw new ApiError(404, "Category not found");
    }
    
    try {
        await Category.deleteById(id);
        
        return res.status(200).json(
            new apiResponse(200, {}, "Category deleted successfully")
        );
    } catch (error) {
        if (error.message.includes('associated food items')) {
            throw new ApiError(400, "Cannot delete category with associated food items. Please delete or reassign food items first.");
        }
        throw new ApiError(500, "Failed to delete category");
    }
});