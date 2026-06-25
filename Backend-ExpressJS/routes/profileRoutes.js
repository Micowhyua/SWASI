import express from 'express';
import { verifyToken as authenticateToken } from '../middleware/authMiddleware.js';
import { uploadPhotoMiddleware } from '../middleware/profileMiddleware.js';
import {
  getMyProfile,
  uploadPhoto,
  deletePhoto,
  updateProfile,
  changePassword,
  requestChangePasswordOTP,
  requestAddEmail,
  verifyAddEmail,
  requestAddPhone,
  verifyAddPhone,
} from '../controllers/profileController.js';

const router = express.Router();

// Semua route di bawah ini dilindungi oleh authenticateToken
router.use(authenticateToken);

router.get('/me', getMyProfile);

// Menggunakan middleware multer yang sudah dipisah
router.post('/photo', uploadPhotoMiddleware, uploadPhoto);

router.delete('/photo', deletePhoto);
router.patch('/update', updateProfile);
router.post('/change-password', changePassword);
router.post('/request-change-password-otp', requestChangePasswordOTP);

// Tambah / ganti Email
router.post('/request-add-email', requestAddEmail);
router.post('/verify-add-email', verifyAddEmail);

// Tambah / ganti Nomor HP
router.post('/request-add-phone', requestAddPhone);
router.post('/verify-add-phone', verifyAddPhone);

export default router;