import { Router } from 'express';
import {
    getAllCategories,
    getCategoryById,
    getCategoryWithFoods,
    createCategory,
    updateCategory,
    deleteCategory
} from '../controller/category.controller.js';
import { verifyJWT, verifyManager } from '../middlewares/auth.middleware.js';
import { 
    validateRequired, 
    validatePagination, 
    sanitizeInput 
} from '../middlewares/validation.middleware.js';

const router = Router();

// Public routes (can be accessed by anyone)
router.route('/').get(
    validatePagination,
    getAllCategories
);

router.route('/:id').get(getCategoryById);

router.route('/:id/foods').get(getCategoryWithFoods);

// Protected routes (require authentication and manager/admin role)
router.route('/').post(
    verifyJWT,
    verifyManager,
    sanitizeInput,
    validateRequired(['name']),
    createCategory
);

router.route('/:id').patch(
    verifyJWT,
    verifyManager,
    sanitizeInput,
    updateCategory
);

router.route('/:id').delete(
    verifyJWT,
    verifyManager,
    deleteCategory
);

export default router;