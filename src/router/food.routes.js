import { Router } from 'express';
import {
    getAllFoods,
    getFoodById,
    getAvailableFoods,
    getFoodsByCategory,
    createFood,
    updateFood,
    deleteFood,
    updateFoodQuantity,
    incrementFoodQuantity,
    decrementFoodQuantity
} from '../controller/food.controller.js';
import { verifyJWT, verifyManager, verifyStaff } from '../middlewares/auth.middleware.js';
import { 
    validateRequired, 
    validatePagination, 
    validatePrice,
    validateQuantity,
    sanitizeInput 
} from '../middlewares/validation.middleware.js';

const router = Router();

// Public routes (can be accessed by anyone)
router.route('/').get(
    validatePagination,
    getAllFoods
);

router.route('/available').get(
    validatePagination,
    getAvailableFoods
);

router.route('/:id').get(getFoodById);

router.route('/category/:categoryId').get(
    validatePagination,
    getFoodsByCategory
);

// Protected routes (require authentication)
// Manager/Admin only routes
router.route('/').post(
    verifyJWT,
    verifyManager,
    sanitizeInput,
    validateRequired(['name', 'price']),
    validatePrice,
    validateQuantity,
    createFood
);

router.route('/:id').patch(
    verifyJWT,
    verifyManager,
    sanitizeInput,
    validatePrice,
    validateQuantity,
    updateFood
);

router.route('/:id').delete(
    verifyJWT,
    verifyManager,
    deleteFood
);

// Staff and above can update quantities
router.route('/:id/quantity').patch(
    verifyJWT,
    verifyStaff,
    sanitizeInput,
    validateRequired(['quantity']),
    validateQuantity,
    updateFoodQuantity
);

router.route('/:id/quantity/increment').patch(
    verifyJWT,
    verifyStaff,
    sanitizeInput,
    validateQuantity,
    incrementFoodQuantity
);

router.route('/:id/quantity/decrement').patch(
    verifyJWT,
    verifyStaff,
    sanitizeInput,
    validateQuantity,
    decrementFoodQuantity
);

export default router;