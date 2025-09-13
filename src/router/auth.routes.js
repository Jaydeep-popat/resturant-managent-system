import { Router } from 'express';
import {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser,
    changeCurrentPassword,
    updateUserProfile,
    refreshAccessToken
} from '../controller/auth.controller.js';
import { verifyJWT } from '../middlewares/auth.middleware.js';
import { 
    validateRequired, 
    validateEmail, 
    validatePassword, 
    sanitizeInput 
} from '../middlewares/validation.middleware.js';

const router = Router();

// Public routes
router.route('/register').post(
    sanitizeInput,
    validateRequired(['username', 'email', 'password']),
    validateEmail,
    validatePassword,
    registerUser
);

router.route('/login').post(
    sanitizeInput,
    validateRequired(['password']),
    loginUser
);

router.route('/refresh-token').post(refreshAccessToken);

// Protected routes
router.route('/logout').post(verifyJWT, logoutUser);
router.route('/current-user').get(verifyJWT, getCurrentUser);
router.route('/change-password').post(
    verifyJWT,
    sanitizeInput,
    validateRequired(['oldPassword', 'newPassword']),
    validatePassword,
    changeCurrentPassword
);
router.route('/update-profile').patch(
    verifyJWT,
    sanitizeInput,
    validateEmail,
    updateUserProfile
);

export default router;