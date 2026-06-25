import express from "express";
import {
  getChatHistory,
  getAdmins,
  createRoom,
  getUserChats,
  getAdminChats,
  getWaitingChats,
  claimChat
} from "../controllers/chatController.js";

import {
  verifyToken,
  checkRole
} from "../middleware/authMiddleware.js";

const router = express.Router();

/**
 * ============================================================
 * RUTE UNTUK USER (SISI CLIENT)
 * ============================================================
 */

// 1. Ambil daftar admin (untuk dipilih di widget chat)
router.get("/admins", verifyToken, getAdmins);

// 2. Inisialisasi room chat (saat user klik admin tertentu)
// Kita sediakan dua path agar kompatibel dengan berbagai komponen frontend
router.post("/init-room", verifyToken, createRoom);
router.post("/create-room", verifyToken, createRoom);

// 3. Ambil history pesan berdasarkan Room ID
router.get("/history/:roomId", verifyToken, getChatHistory);

// 4. Ambil daftar chat aktif milik user tersebut
router.get("/my-chats", verifyToken, getUserChats);


/**
 * ============================================================
 * RUTE UNTUK ADMIN (SISI DASHBOARD ADMIN)
 * ============================================================
 */

// 5. Ambil daftar antrean chat (status = 'waiting')
router.get("/waiting", verifyToken, checkRole("admin", "super_admin"), getWaitingChats);

// 6. Ambil semua chat yang sedang ditangani oleh admin ini
router.get("/admin-chats", verifyToken, checkRole("admin", "super_admin"), getAdminChats);

// 7. Claim chat dari antrean (mengubah status waiting -> active)
router.post("/claim/:roomId", verifyToken, checkRole("admin", "super_admin"), claimChat);


export default router;