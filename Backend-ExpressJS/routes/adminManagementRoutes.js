import express from 'express';
import {
  createAdmins,
  getAllAdmins,
  updateAdmins,
  deleteAdmins,
  uploadAdminPhoto as uploadAdminPhotoController,
  completeAdminOnboarding,
  getOnboardingStatus,
  // ─── IMPORT CONTROLLER USER BARU ───
  getAllUsers,
  createUsers,
  updateUsers,
  deleteUsers
} from '../controllers/adminManagementController.js';

import { verifyToken } from '../middleware/authMiddleware.js';
import { isSuperAdmin } from '../middleware/roleMiddleware.js';
import { uploadAdminPhoto } from '../middleware/uploadMiddleware.js';

const router = express.Router();

// ─── SUPER ADMIN ROUTES (MANAJEMEN ADMIN) ────────────────────────────────────
router.get('/',              verifyToken, isSuperAdmin, getAllAdmins);
router.post('/create',       verifyToken, isSuperAdmin, createAdmins);
router.put('/update/:id',    verifyToken, isSuperAdmin, updateAdmins);
router.delete('/delete/:id', verifyToken, isSuperAdmin, deleteAdmins);

// ─── SUPER ADMIN ROUTES (MANAJEMEN USER BARU) ────────────────────────────────
// Sesuai dengan endpoint yang dipanggil pada kode frontend sebelumnya
router.get('/users',            verifyToken, isSuperAdmin, getAllUsers);
router.post('/users/create',    verifyToken, isSuperAdmin, createUsers);
router.put('/users/update/:id', verifyToken, isSuperAdmin, updateUsers);
router.delete('/users/delete/:id', verifyToken, isSuperAdmin, deleteUsers);


// ─── ADMIN ONBOARDING ROUTES ─────────────────────────────────────────────────

/**
 * TAHAP 1: UPLOAD FOTO PROFIL
 * URL di frontend: ${API_URL}/manage-admins/onboarding/upload-photo/:id
 */
router.put('/onboarding/upload-photo/:id', verifyToken, (req, res, next) => {
  uploadAdminPhoto(req, res, function (err) {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
}, uploadAdminPhotoController);

/**
 * TAHAP 2: MENYELESAIKAN DATA TEKS
 * URL di frontend: ${API_URL}/manage-admins/onboarding/complete/:id
 */
router.put('/onboarding/complete/:id', verifyToken, completeAdminOnboarding);

/**
 * CEK STATUS ONBOARDING ADMIN
 */
router.get('/onboarding-status', verifyToken, getOnboardingStatus);

export default router;