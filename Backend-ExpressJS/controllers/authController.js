import db from '../config/db.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import axios from 'axios';
import { OAuth2Client } from 'google-auth-library';

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const normalizeIdentifier = (raw) => {
    if (!raw) return '';
    const trimmed = raw.toString().trim();
    if (trimmed.includes('@')) return trimmed.toLowerCase();
    let phone = trimmed.replace(/\D/g, '');
    if (phone.startsWith('62')) return phone;
    if (phone.startsWith('0')) return '62' + phone.slice(1);
    if (phone.startsWith('8')) return '62' + phone;
    return phone;
};

const generateOTP = () => crypto.randomInt(100000, 999999).toString();

const sendOTP = async (identifier, method) => {
    const otp       = generateOTP();
    const expiresAt = new Date(Date.now() + 10 * 60_000);

    console.log(`[sendOTP] identifier: "${identifier}" | method: "${method}" | otp: "${otp}" | expires: ${expiresAt.toISOString()}`);

    await db.execute(
        `INSERT INTO otps (identifier, otp_code, expires_at)
         VALUES (?, ?, ?)
         ON DUPLICATE KEY UPDATE otp_code = VALUES(otp_code), expires_at = VALUES(expires_at)`,
        [identifier, otp, expiresAt]
    );

    console.log(`[sendOTP] OTP "${otp}" tersimpan di DB untuk identifier "${identifier}"`);

    if (method === 'email') {
        await transporter.sendMail({
            from:    '"Sidamukti Digital" <no-reply@sidamukti.com>',
            to:      identifier,
            subject: 'Kode Verifikasi Warga Sidamukti',
            html: `
                <div style="font-family:sans-serif;max-width:400px;margin:auto;border:1px solid #ddd;padding:20px;border-radius:15px;">
                    <h2 style="color:#2563eb;text-align:center;">Verifikasi Akun</h2>
                    <p>Halo warga Sidamukti, gunakan kode di bawah ini untuk verifikasi akun Anda:</p>
                    <div style="background:#f3f4f6;padding:20px;text-align:center;font-size:32px;font-weight:bold;letter-spacing:10px;color:#1e293b;border-radius:10px;margin:20px 0;">
                        ${otp}
                    </div>
                    <p style="font-size:12px;color:#64748b;text-align:center;">Kode ini berlaku selama 10 menit.</p>
                </div>`,
        });
        console.log(`[sendOTP] Email terkirim ke "${identifier}"`);
    } else {
        // ✅ FIXED: await, pakai identifier dinamis, tanpa Bearer
        try {
            const response = await axios.post(
                'https://api.fonnte.com/send',
                {
                    target:  identifier,
                    message: `*SIDAMUKTI DIGITAL*\n\nHalo, kode verifikasi Anda adalah: *${otp}*\n\nJangan bagikan kode ini kepada siapapun. Kode berlaku selama 10 menit.`,
                },
                {
                    headers: { Authorization: process.env.FONNTE_TOKEN },
                    timeout: 10000,
                }
            );

            if (response.data?.status === false) {
                console.error('[sendOTP] Fonnte tolak request:', response.data);
                throw new Error(response.data.reason || 'Fonnte gagal mengirim pesan');
            }

            console.log('[sendOTP] Fonnte response:', JSON.stringify(response.data));
        } catch (fonnte_err) {
            console.error('[sendOTP] Fonnte GAGAL:', fonnte_err.response?.data || fonnte_err.message);
            // Lempar error supaya controller bisa kasih feedback ke user
            throw new Error('Gagal mengirim OTP ke WhatsApp. Pastikan nomor aktif di WhatsApp.');
        }
    }
};

const validateOTP = async (identifier, otp) => {
    console.log(`[validateOTP] Mencari OTP untuk identifier: "${identifier}" | otp input: "${otp}"`);
    const [rows] = await db.execute(
        'SELECT * FROM otps WHERE identifier = ? ORDER BY created_at DESC LIMIT 1',
        [identifier]
    );
    if (rows.length === 0 || rows[0].otp_code !== otp) {
        throw { status: 400, message: 'OTP salah atau tidak ditemukan.' };
    }
    if (new Date(rows[0].expires_at) < new Date()) {
        throw { status: 400, message: 'OTP kadaluarsa. Silakan minta kode baru.' };
    }
    return rows[0];
};

const respondError = (res, err) => {
    const status  = err.status  ?? 500;
    const message = err.message ?? 'Terjadi kesalahan sistem.';
    console.error('[Auth Error]', err);
    return res.status(status).json({ message });
};

export const register = async (req, res) => {
    const { name, email, phone, password, method } = req.body;
    console.log('[register] Body diterima:', JSON.stringify({ name, email, phone, method, password: password ? '(ada)' : '(kosong)' }));

    const cleanEmail = email?.toString().trim() || null;
    const blockPhone = phone?.toString().trim() || null;

    if (!name?.trim() || !password || !method || (!cleanEmail && !blockPhone)) {
        return res.status(400).json({ message: 'Data tidak lengkap! Pastikan name, password, method, dan email/phone terisi.' });
    }

    try {
        const rawIdentifier = method === 'email' ? cleanEmail : blockPhone;
        const identifier    = normalizeIdentifier(rawIdentifier);
        if (!identifier) return res.status(400).json({ message: 'Identifier tidak valid.' });

        const [existing] = await db.execute(
            'SELECT email, phone, is_verified FROM users WHERE email = ? OR phone = ?',
            [identifier, identifier]
        );

        if (existing.length > 0) {
            const user = existing[0];
            if (user.is_verified) {
                return res.status(400).json({ message: method === 'email'
                    ? 'Email ini sudah terdaftar dan aktif. Silakan langsung login.'
                    : 'Nomor WhatsApp ini sudah terdaftar dan aktif. Silakan langsung login.' });
            }
            return res.status(400).json({ message: method === 'email'
                ? 'Email sudah terdaftar dan sedang menunggu verifikasi Admin/RT.'
                : 'Nomor WhatsApp sudah terdaftar dan sedang menunggu verifikasi Admin/RT.' });
        }

        await sendOTP(identifier, method);
        res.json({ message: `OTP telah dikirim ke ${method === 'email' ? 'email' : 'nomor WhatsApp'}.`, identifier });
    } catch (err) {
        respondError(res, err);
    }
};

export const verifyOTP = async (req, res) => {
    const { identifier, otp, name, password, nomor_rumah } = req.body;
    if (!identifier || !otp || !name || !password) {
        return res.status(400).json({ message: 'Data tidak lengkap.' });
    }

    try {
        const cleanId = normalizeIdentifier(identifier);
        await validateOTP(cleanId, otp);

        const hashedPassword = await bcrypt.hash(password, 10);
        const isEmail_       = cleanId.includes('@');
await db.execute(
  `INSERT INTO users
      (name, email, phone, nomor_rumah, password, is_verified,
       alamat_kampung, kelurahan, kecamatan, provinsi)
   VALUES (?, ?, ?, ?, ?, true, 'Sidamukti', 'Sukamaju', 'Cilodong', 'Jawa Barat')  
   ON DUPLICATE KEY UPDATE
      name = VALUES(name), password = VALUES(password),
      nomor_rumah = VALUES(nomor_rumah), is_verified = true`,  
  [name, isEmail_ ? cleanId : null, isEmail_ ? null : cleanId, nomor_rumah || null, hashedPassword]
);

        await db.execute('DELETE FROM otps WHERE identifier = ?', [cleanId]);
        res.json({ message: 'Verifikasi berhasil! Silakan login.' });
    } catch (err) {
        respondError(res, err);
    }
};

export const resendOTP = async (req, res) => {
    const { identifier, method, context } = req.body;
    if (!identifier || !method) return res.status(400).json({ message: 'Identifier dan method wajib diisi!' });

    try {
        const cleanId = normalizeIdentifier(identifier);
        if (!cleanId) return res.status(400).json({ message: 'Identifier tidak valid.' });

        if (context !== 'admin_onboarding') {
            const [existing] = await db.execute(
                'SELECT is_verified FROM users WHERE email = ? OR phone = ?',
                [cleanId, cleanId]
            );
            if (existing.length > 0) {
                if (existing[0].is_verified) {
                    return res.status(400).json({ message: method === 'email'
                        ? 'Gagal mengirim OTP. Email ini sudah terdaftar dan aktif.'
                        : 'Gagal mengirim OTP. Nomor WhatsApp ini sudah terdaftar dan aktif.' });
                }
                return res.status(400).json({ message: method === 'email'
                    ? 'Email ini sudah terdaftar dan sedang menunggu verifikasi.'
                    : 'Nomor WhatsApp ini sudah terdaftar dan sedang menunggu verifikasi.' });
            }
        }

        await sendOTP(cleanId, method);
        res.json({ message: 'Kode OTP baru telah dikirim!' });
    } catch (err) {
        respondError(res, err);
    }
};

export const login = async (req, res) => {
    const { identifier, password } = req.body;
    if (!identifier || !password) return res.status(400).json({ message: 'Data harus diisi!' });

    try {
        const cleanId = normalizeIdentifier(identifier);
        const query   = cleanId.includes('@')
            ? 'SELECT * FROM users WHERE email = ?'
            : 'SELECT * FROM users WHERE phone = ?';

        const [users] = await db.execute(query, [cleanId]);
        if (users.length === 0) return res.status(404).json({ message: 'Akun tidak ditemukan.' });

        const user = users[0];
        if (!await bcrypt.compare(password, user.password)) {
            return res.status(400).json({ message: 'Password salah!' });
        }

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '1d' });

        let isProfileComplete = false;
        if (user.role === 'admin' || user.role === 'super_admin') {
            const [profile] = await db.execute(
                'SELECT is_profile_complete FROM admin_profiles WHERE user_id = ? LIMIT 1',
                [user.id]
            );
            isProfileComplete = profile.length > 0 ? !!profile[0].is_profile_complete : false;
        }

        res.json({
            message: 'Login berhasil!',
            token,
            user: {
                id:                  user.id,
                name:                user.name,
                email:               user.email,
                phone:               user.phone,
                role:                user.role,
                is_verified:         !!user.is_verified,
                is_profile_complete: isProfileComplete,
                onboarding_status:   isProfileComplete ? 'active' : 'incomplete',
                needs_onboarding:    (user.role === 'admin' || user.role === 'super_admin') && !isProfileComplete,
            },
        });
    } catch (err) {
        respondError(res, err);
    }
};

export const googleLogin = async (req, res) => {
    try {
        const { token, tokenType } = req.body;
        console.log("TOKEN ADA?", !!token, "| TYPE:", tokenType);

        let email, name;

        if (tokenType === "access_token") {
            // Expo Go: verifikasi via Google userinfo endpoint
            const { data } = await axios.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                { headers: { Authorization: `Bearer ${token}` } }
            );
            email = data.email;
            name  = data.name;
        } else {
            // Production build: verifikasi via id_token
            const ticket = await googleClient.verifyIdToken({
                idToken:  token,
                audience: process.env.GOOGLE_CLIENT_ID,
            });
            const payload = ticket.getPayload();
            email = payload.email;
            name  = payload.name;
        }

        let [users] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
        let user, isNewUser;

        if (users.length === 0) {
            const [result] = await db.execute(
                `INSERT INTO users (name, email, password, role, is_verified, alamat_kampung, kelurahan, kecamatan, provinsi)
                 VALUES (?, ?, 'GOOGLE_USER_PENDING', 'user', true, 'Sidamukti', 'Sukamaju', 'Cilodong', 'Jawa Barat')`,
                [name, email]
            );
            [users]   = await db.execute('SELECT * FROM users WHERE id = ?', [result.insertId]);
            user      = users[0];
            isNewUser = true;
        } else {
            user      = users[0];
            isNewUser = !user.nomor_rumah || user.password === 'GOOGLE_USER_PENDING';
        }

        const jwtToken = jwt.sign(
            { id: user.id, role: user.role },
            process.env.JWT_SECRET,
            { expiresIn: '1d' }
        );
        res.json({
            token: jwtToken, isNewUser,
            user: { id: user.id, name: user.name, email: user.email, role: user.role, is_verified: user.is_verified },
        });
    } catch (err) {
        console.error("GOOGLE ERROR:", err.message);
        res.status(400).json({ message: 'Autentikasi Google gagal.', error: err.message });
    }
};

export const completeOnboarding = async (req, res) => {
    const { userId, name, nomor_rumah, password } = req.body;
    if (!userId || !name || !nomor_rumah || !password) return res.status(400).json({ message: 'Semua data wajib diisi!' });

    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.execute(
            `UPDATE users SET name = ?, nomor_rumah = ?, password = ?, is_verified = true,
                alamat_kampung = 'Sidamukti', kelurahan = 'Sukamaju', kecamatan = 'Cilodong', provinsi = 'Jawa Barat'
             WHERE id = ? AND role = 'user'`,
            [name, nomor_rumah, hashedPassword, userId]
        );
        if (result.affectedRows === 0) return res.status(404).json({ message: 'User tidak ditemukan atau tidak diizinkan.' });

        const [[updated]] = await db.execute('SELECT id, name, email, role, nomor_rumah, is_verified FROM users WHERE id = ?', [userId]);
        res.json({ message: 'Data warga berhasil disimpan!', user: updated });
    } catch (err) {
        respondError(res, err);
    }
};

export const forgotPassword = async (req, res) => {
    const { identifier, method } = req.body;
    if (!identifier || !method) return res.status(400).json({ message: 'Identifier dan method wajib diisi.' });

    try {
        const cleanId = normalizeIdentifier(identifier);
        const [users] = await db.execute('SELECT id FROM users WHERE email = ? OR phone = ?', [cleanId, cleanId]);
        if (users.length === 0) return res.status(404).json({ message: 'Akun dengan data tersebut tidak ditemukan.' });

        await sendOTP(cleanId, method);
        res.json({ message: 'OTP berhasil dikirim.' });
    } catch (err) {
        respondError(res, err);
    }
};

export const verifyResetOTP = async (req, res) => {
    try {
        const cleanId = normalizeIdentifier(req.body.identifier);
        await validateOTP(cleanId, req.body.otp);
        res.json({ message: 'OTP valid.' });
    } catch (err) {
        respondError(res, err);
    }
};

export const resetPassword = async (req, res) => {
    const { identifier, newPassword } = req.body;
    if (!identifier || !newPassword) return res.status(400).json({ message: 'Identifier dan password baru wajib diisi.' });

    try {
        const cleanId        = normalizeIdentifier(identifier);
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await db.execute('UPDATE users SET password = ? WHERE email = ? OR phone = ?', [hashedPassword, cleanId, cleanId]);
        await db.execute('DELETE FROM otps WHERE identifier = ?', [cleanId]);
        res.json({ message: 'Kata sandi berhasil diperbarui.' });
    } catch (err) {
        respondError(res, err);
    }
};