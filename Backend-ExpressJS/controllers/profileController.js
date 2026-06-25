// profileController.js
// Refactored: DRY helpers extracted, OTP logic centralized, no magic strings.
// Assumes shared utils live at '../utils/otp.js' and '../utils/mailer.js'

import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { generateOTP, saveOTP, verifyAndConsumeOTP } from '../utils/otp.js';
import { sendOTPEmail, sendWAOTP } from '../utils/mailers.js';
import { normalizePhone } from '../utils/phone.js';

// ─── Constants ────────────────────────────────────────────────────────────────
const OTP_PURPOSE = 'change_contact';
const GOOGLE_PENDING = 'GOOGLE_USER_PENDING';
const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5000';

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getPhotoUrl = (photoProfile) =>
  photoProfile ? `${BASE_URL}${photoProfile}` : null;

const deleteFileIfExists = (relativePath) => {
  if (!relativePath) return;
  const fullPath = path.join(process.cwd(), relativePath);
  if (fs.existsSync(fullPath)) fs.unlinkSync(fullPath);
};

// ─── Controllers ──────────────────────────────────────────────────────────────

// GET /api/profile/me
export const getMyProfile = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT id, name, email, phone, role, photo_profile, nomor_rumah,
              alamat_kampung, kelurahan, kecamatan, provinsi, is_verified, google_id, created_at
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!rows.length) return res.status(404).json({ message: 'User tidak ditemukan.' });

    const { password, google_id, photo_profile, ...user } = rows[0];

    res.json({
      ...user,
      photo_url: getPhotoUrl(photo_profile),
      is_google_user: !!google_id,
      has_password: password !== GOOGLE_PENDING && !!password,
    });
  } catch (err) {
    console.error('getMyProfile:', err);
    res.status(500).json({ message: 'Gagal mengambil data profil.' });
  }
};

// POST /api/profile/photo
export const uploadPhoto = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'Tidak ada file yang diupload.' });

    const [rows] = await db.execute('SELECT photo_profile FROM users WHERE id = ?', [req.user.id]);
    deleteFileIfExists(rows[0]?.photo_profile);

    const photoPath = `/uploads/profile/${req.file.filename}`;
    await db.execute('UPDATE users SET photo_profile = ? WHERE id = ?', [photoPath, req.user.id]);

    res.json({ message: 'Foto profil berhasil diperbarui.', photo_url: getPhotoUrl(photoPath) });
  } catch (err) {
    console.error('uploadPhoto:', err);
    res.status(500).json({ message: 'Gagal mengupload foto.' });
  }
};

// DELETE /api/profile/photo
export const deletePhoto = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT photo_profile FROM users WHERE id = ?', [req.user.id]);

    if (!rows[0]?.photo_profile) return res.status(400).json({ message: 'Tidak ada foto untuk dihapus.' });

    deleteFileIfExists(rows[0].photo_profile);
    await db.execute('UPDATE users SET photo_profile = NULL WHERE id = ?', [req.user.id]);

    res.json({ message: 'Foto profil berhasil dihapus.' });
  } catch (err) {
    console.error('deletePhoto:', err);
    res.status(500).json({ message: 'Gagal menghapus foto.' });
  }
};

// PATCH /api/profile/update
export const updateProfile = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    if (!name || name.length < 2) return res.status(400).json({ message: 'Nama minimal 2 karakter.' });

    await db.execute('UPDATE users SET name = ? WHERE id = ?', [name, req.user.id]);
    res.json({ message: 'Profil berhasil diperbarui.', name });
  } catch (err) {
    console.error('updateProfile:', err);
    res.status(500).json({ message: 'Gagal memperbarui profil.' });
  }
};

// POST /api/profile/change-password
export const changePassword = async (req, res) => {
  try {
    const { old_password, new_password, otp } = req.body;

    if (!new_password || new_password.length < 6)
      return res.status(400).json({ message: 'Password baru minimal 6 karakter.' });

    const [rows] = await db.execute('SELECT password, email FROM users WHERE id = ?', [req.user.id]);
    const user = rows[0];
    const isGoogleUser = user.password === GOOGLE_PENDING;

    if (isGoogleUser) {
      if (!otp) return res.status(400).json({ message: 'Kode OTP diperlukan untuk akun Google.' });
      const valid = await verifyAndConsumeOTP(user.email, otp, OTP_PURPOSE);
      if (!valid) return res.status(400).json({ message: 'OTP salah atau sudah kadaluarsa.' });
    } else {
      if (!old_password) return res.status(400).json({ message: 'Password lama wajib diisi.' });
      const isMatch = await bcrypt.compare(old_password, user.password);
      if (!isMatch) return res.status(400).json({ message: 'Password lama salah.' });
    }

    const hashed = await bcrypt.hash(new_password, 10);
    await db.execute('UPDATE users SET password = ? WHERE id = ?', [hashed, req.user.id]);

    res.json({ message: 'Password berhasil diperbarui.' });
  } catch (err) {
    console.error('changePassword:', err);
    res.status(500).json({ message: 'Gagal mengubah password.' });
  }
};

// POST /api/profile/request-change-password-otp
export const requestChangePasswordOTP = async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT email, password FROM users WHERE id = ?', [req.user.id]);
    const user = rows[0];

    if (user.password !== GOOGLE_PENDING)
      return res.status(400).json({ message: 'Endpoint ini hanya untuk akun Google.' });
    if (!user.email)
      return res.status(400).json({ message: 'Email tidak ditemukan di akun ini.' });

    const otp = generateOTP();
    await saveOTP(user.email, otp, OTP_PURPOSE);
    await sendOTPEmail(user.email, otp, OTP_PURPOSE);

    res.json({ message: 'Kode OTP telah dikirim ke email Anda.' });
  } catch (err) {
    console.error('requestChangePasswordOTP:', err);
    res.status(500).json({ message: 'Gagal mengirim OTP.' });
  }
};

// POST /api/profile/request-add-email
export const requestAddEmail = async (req, res) => {
  try {
    const email = req.body.new_email?.toLowerCase();

    if (!email?.includes('@')) return res.status(400).json({ message: 'Format email tidak valid.' });

    const [existing] = await db.execute('SELECT id FROM users WHERE email = ? AND id != ?', [email, req.user.id]);
    if (existing.length) return res.status(400).json({ message: 'Email sudah digunakan akun lain.' });

    const otp = generateOTP();
    await saveOTP(email, otp, OTP_PURPOSE);
    await sendOTPEmail(email, otp, OTP_PURPOSE);

    res.json({ message: `Kode OTP dikirim ke ${email}.` });
  } catch (err) {
    console.error('requestAddEmail:', err);
    res.status(500).json({ message: 'Gagal mengirim OTP.' });
  }
};

// POST /api/profile/verify-add-email
export const verifyAddEmail = async (req, res) => {
  try {
    const { new_email, otp } = req.body;
    if (!new_email || !otp) return res.status(400).json({ message: 'Data tidak lengkap.' });

    const email = new_email.toLowerCase();
    const valid = await verifyAndConsumeOTP(email, otp, OTP_PURPOSE);
    if (!valid) return res.status(400).json({ message: 'OTP salah atau sudah kadaluarsa.' });

    await db.execute('UPDATE users SET email = ? WHERE id = ?', [email, req.user.id]);
    res.json({ message: 'Email berhasil ditambahkan.', email });
  } catch (err) {
    console.error('verifyAddEmail:', err);
    res.status(500).json({ message: 'Gagal memverifikasi email.' });
  }
};

// POST /api/profile/request-add-phone
export const requestAddPhone = async (req, res) => {
  try {
    const { new_phone } = req.body;
    if (!new_phone) return res.status(400).json({ message: 'Nomor HP wajib diisi.' });

    const phone = normalizePhone(new_phone);
    const [existing] = await db.execute('SELECT id FROM users WHERE phone = ? AND id != ?', [phone, req.user.id]);
    if (existing.length) return res.status(400).json({ message: 'Nomor HP sudah digunakan akun lain.' });

    const otp = generateOTP();
    await saveOTP(phone, otp, OTP_PURPOSE);
    await sendWAOTP(phone, otp);

    res.json({ message: `Kode OTP dikirim ke WhatsApp ${phone}.` });
  } catch (err) {
    console.error('requestAddPhone:', err);
    res.status(500).json({ message: 'Gagal mengirim OTP.' });
  }
};

// POST /api/profile/verify-add-phone
export const verifyAddPhone = async (req, res) => {
  try {
    const { new_phone, otp } = req.body;
    if (!new_phone || !otp) return res.status(400).json({ message: 'Data tidak lengkap.' });

    const phone = normalizePhone(new_phone);
    const valid = await verifyAndConsumeOTP(phone, otp, OTP_PURPOSE);
    if (!valid) return res.status(400).json({ message: 'OTP salah atau sudah kadaluarsa.' });

    await db.execute('UPDATE users SET phone = ? WHERE id = ?', [phone, req.user.id]);
    res.json({ message: 'Nomor HP berhasil ditambahkan.', phone });
  } catch (err) {
    console.error('verifyAddPhone:', err);
    res.status(500).json({ message: 'Gagal memverifikasi nomor HP.' });
  }
};