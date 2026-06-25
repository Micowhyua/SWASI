import express from 'express';
import {
    createReport,
    getPublicReports,
    getMyReports,
    getAllReports,
    updateStatus,
    likeReport,
    toggleFavorite,
    incrementView,
    getReportStats // <-- 1. Tambahkan import fungsi controller baru ini
    // getNotifications & markNotificationsAsRead telah dihapus
} from '../controllers/reportController.js';

import { verifyToken, checkRole } from '../middleware/authMiddleware.js';
import { upload } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// 1. STATIS
router.get('/public', verifyToken, getPublicReports); 
router.get('/me', verifyToken, getMyReports);

// 2. ADMIN (Statis)
router.get('/all', verifyToken, checkRole('admin', 'super_admin'), getAllReports);
// <-- 2. Taruh rute grafik di sini (Wajib di atas rute bermeter :id untuk keamanan)
router.get('/stats', verifyToken, checkRole('admin', 'super_admin'), getReportStats);

// 3. CREATE (POST /)
router.post('/', verifyToken, upload.array('media', 10), createReport);

// 4. DINAMIS (Pakai :id)
router.post('/:id/like', verifyToken, likeReport);
router.post('/:id/favorite', verifyToken, toggleFavorite);
router.post('/:id/view', verifyToken, incrementView);
router.patch('/:id/status', verifyToken, checkRole('admin', 'super_admin'), updateStatus);

export default router;