import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import rateLimit from 'express-rate-limit';
import db from '../config/db.js'; // 🌟 Ditambahkan agar db.execute tidak error

dotenv.config();

// 🔐 VERIFY TOKEN
export const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
        return res.status(401).json({ message: 'Token tidak ditemukan!' });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
        return res.status(401).json({ message: 'Token tidak valid!' });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // 🌟 ID & Role tersimpan aman di sini
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Token tidak valid atau expired!' });
    }
};

// 👑 ROLE BASED ACCESS
export const checkRole = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ message: 'Belum login!' });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ message: 'Akses ditolak!' });
        }

        next();
    };
};

// 🛡️ OTP RATE LIMITER
export const otpLimiter = rateLimit({
    windowMs: 10 * 60 * 1000, // 10 menit
    max: 3, 
    message: {
        message: 'Terlalu banyak permintaan OTP. Silakan coba lagi dalam 10 menit.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// 🚀 CHECK ONBOARDING STATUS
export const checkOnboarding = async (req, res, next) => {
    try {
        // Pastikan token sudah diverifikasi terlebih dahulu sebelum middleware ini dipanggil
        if (!req.user) {
            return res.status(401).json({ message: 'Belum login atau token tidak valid' });
        }

        const userId = req.user.id; 
        const role = req.user.role;

        if (role === 'admin') {
            const [rows] = await db.execute(
                `SELECT is_profile_complete FROM admin_profiles WHERE user_id = ?`,
                [userId]
            );

            // Jika profil ditemukan dan ternyata BELUM lengkap (false atau 0)
            if (rows.length > 0 && !rows[0].is_profile_complete) {
                return res.status(403).json({ 
                    message: "Onboarding Required", 
                    redirectTo: "/onboarding" 
                });
            }
        }
        
        next();
    } catch (error) {
        return res.status(500).json({ message: 'Gagal mengecek status onboarding', error: error.message });
    }
};