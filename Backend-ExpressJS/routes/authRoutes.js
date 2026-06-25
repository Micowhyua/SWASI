import express from 'express';
import { 
    register, 
    login, 
    googleLogin, 
    completeOnboarding 
} from '../controllers/authController.js';
import * as authController from '../controllers/authController.js'; 
import { otpLimiter } from '../middleware/authMiddleware.js';

const router = express.Router();

// --- AUTH STANDAR ---
router.post('/register', register); 
router.post('/verify-otp', authController.verifyOTP); 
router.post('/resend-otp', authController.resendOTP);
router.post('/login', login);

// --- GOOGLE AUTH ---
router.post('/google', googleLogin);
router.post('/complete-onboarding', completeOnboarding);

// --- FITUR LUPA KATA SANDI (BARU) ---
// Gunakan otpLimiter agar satu IP tidak membombardir pengiriman kode
router.post('/forgot-password', otpLimiter, authController.forgotPassword); 
router.post('/verify-reset-otp', authController.verifyResetOTP);
router.post('/reset-password', authController.resetPassword);

export default router;