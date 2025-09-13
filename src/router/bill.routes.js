import { Router } from 'express';
import {
    calculateBill,
    createBill,
    getAllBills,
    getBillById,
    getBillByNumber,
    updateBillStatus,
    updateBill,
    deleteBill,
    getBillStats,
    getDailyStats
} from '../controller/bill.controller.js';
import { verifyJWT, verifyManager, verifyStaff } from '../middlewares/auth.middleware.js';
import { 
    validateRequired, 
    validatePagination,
    validateBillItems,
    sanitizeInput 
} from '../middlewares/validation.middleware.js';

const router = Router();

// Public route for bill calculation (no persistence)
router.route('/calculate').post(
    sanitizeInput,
    validateBillItems,
    calculateBill
);

// Protected routes (require authentication)
// Staff and above can create bills
router.route('/').post(
    verifyJWT,
    verifyStaff,
    sanitizeInput,
    validateBillItems,
    createBill
);

// Staff and above can view bills
router.route('/').get(
    verifyJWT,
    verifyStaff,
    validatePagination,
    getAllBills
);

router.route('/:id').get(
    verifyJWT,
    verifyStaff,
    getBillById
);

router.route('/number/:billNumber').get(
    verifyJWT,
    verifyStaff,
    getBillByNumber
);

// Manager and above can update bill status
router.route('/:id/status').patch(
    verifyJWT,
    verifyManager,
    sanitizeInput,
    validateRequired(['status']),
    updateBillStatus
);

// Manager and above can fully update bills
router.route('/:id').patch(
    verifyJWT,
    verifyManager,
    sanitizeInput,
    updateBill
);

// Manager and above can delete bills
router.route('/:id').delete(
    verifyJWT,
    verifyManager,
    deleteBill
);

// Manager and above can view statistics
router.route('/stats/overview').get(
    verifyJWT,
    verifyManager,
    getBillStats
);

router.route('/stats/daily').get(
    verifyJWT,
    verifyManager,
    getDailyStats
);

export default router;