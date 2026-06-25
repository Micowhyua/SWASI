import bcrypt from 'bcryptjs';
import db from '../config/db.js';
import fs from 'fs';
import path from 'path';

// ─── Helper: Resolve status onboarding ───────────────────────────────────────
const resolveOnboardingStatus = (admin) => {
  if (admin.onboarding_completed_at) return 'active';
  if (admin.email_verified || admin.phone_verified) return 'pending_verification';
  return 'incomplete';
};

// ─── Helper: Ambil data admin lengkap ────────────────────────────────────────
const getAdminById = async (userId) => {
  const [rows] = await db.execute(
    `SELECT u.id, u.name, u.email, u.role, u.nomor_rumah, u.created_at,
            ap.photo_profile, ap.is_profile_complete, ap.onboarding_completed_at, 
            ap.personal_email, ap.personal_phone, ap.email_verified, ap.phone_verified
     FROM users u
     LEFT JOIN admin_profiles ap ON ap.user_id = u.id
     WHERE u.id = ? AND u.role = 'admin'`,
    [userId]
  );
  return rows[0] || null;
};

// ─────────────────────────────────────────────────────────────────────────────
// 1. TAMBAH ADMIN BARU (Oleh Super Admin)
// ─────────────────────────────────────────────────────────────────────────────
export const createAdmins = async (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Email dan password wajib diisi' });

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const hashedPassword = await bcrypt.hash(password, 10);

    const [userRes] = await connection.execute(
      `INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, 'admin')`,
      [name || 'Admin Baru', email, hashedPassword]
    );

    await connection.execute(
      `INSERT INTO admin_profiles (user_id, is_profile_complete) VALUES (?, FALSE)`,
      [userRes.insertId]
    );

    await connection.commit();
    res.status(201).json({ message: 'Akun Admin berhasil dibuat', adminId: userRes.insertId });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email admin sudah terdaftar' });
    }
    res.status(500).json({ message: error.message });
  } finally { connection.release(); }
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. AMBIL SEMUA ADMIN (Untuk tabel Super Admin)
// ─────────────────────────────────────────────────────────────────────────────
export const getAllAdmins = async (req, res) => {
  try {
    const [admins] = await db.execute(
      `SELECT u.id, u.name, u.email, u.nomor_rumah, u.created_at, u.is_online, u.last_seen, u.role,
              ap.photo_profile, ap.is_profile_complete, ap.onboarding_completed_at, ap.personal_email, ap.personal_phone
       FROM users u
       LEFT JOIN admin_profiles ap ON ap.user_id = u.id
       WHERE u.role = 'admin'
       ORDER BY u.created_at DESC`
    );

    const formattedAdmins = admins.map((a) => ({
      ...a,
      onboarding_status: resolveOnboardingStatus(a),
    }));

    res.json(formattedAdmins);
  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data admin', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. UPDATE DATA ADMIN (Oleh Super Admin)
// ─────────────────────────────────────────────────────────────────────────────
export const updateAdmins = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, phone, nomor_rumah } = req.body;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    let userQuery = "UPDATE users SET name = ?, email = ? WHERE id = ? AND role = 'admin'";
    let userParams = [name, email, id];

    if (nomor_rumah !== undefined) {
      userQuery = "UPDATE users SET name = ?, email = ?, nomor_rumah = ? WHERE id = ? AND role = 'admin'";
      userParams = [name, email, nomor_rumah, id];
    }

    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      userQuery = "UPDATE users SET name = ?, email = ?, password = ?, nomor_rumah = ? WHERE id = ? AND role = 'admin'";
      userParams = [name, email, hashedPassword, nomor_rumah || null, id];
    }

    const [userResult] = await connection.execute(userQuery, userParams);
    if (userResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Admin tidak ditemukan atau tidak diizinkan diubah" });
    }

    if (phone !== undefined) {
      await connection.execute(
        `UPDATE admin_profiles SET personal_phone = ? WHERE user_id = ?`,
        [phone, id]
      );
    }

    await connection.commit();
    res.json({ message: "Data admin berhasil diperbarui" });
  } catch (error) {
    await connection.rollback();
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email sudah digunakan' });
    }
    res.status(500).json({ message: error.message });
  } finally {
    connection.release();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. HAPUS ADMIN (Oleh Super Admin)
// ─────────────────────────────────────────────────────────────────────────────
export const deleteAdmins = async (req, res) => {
  const { id } = req.params;

  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    const [profile] = await connection.execute("SELECT photo_profile FROM admin_profiles WHERE user_id = ?", [id]);
    if (profile[0]?.photo_profile) {
      const filePath = path.join(process.cwd(), profile[0].photo_profile);
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    }

    await connection.execute("DELETE FROM admin_profiles WHERE user_id = ?", [id]);
    const [userResult] = await connection.execute("DELETE FROM users WHERE id = ? AND role = 'admin'", [id]);

    if (userResult.affectedRows === 0) {
      await connection.rollback();
      return res.status(404).json({ message: "Admin tidak ditemukan" });
    }

    await connection.commit();
    res.json({ message: "Akun admin berhasil dihapus secara permanen" });
  } catch (error) {
    await connection.rollback();
    res.status(500).json({ message: "Gagal menghapus admin", error: error.message });
  } finally {
    connection.release();
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. STEP 1 ONBOARDING: UPLOAD FOTO PROFIL
// ─────────────────────────────────────────────────────────────────────────────
export const uploadAdminPhoto = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Foto profil wajib diupload' });
  }

  const userId = req.params.id || req.user?.id;
  if (!userId) {
    if (req.file) fs.unlinkSync(req.file.path);
    return res.status(400).json({ message: 'Identitas Admin (ID) tidak ditemukan' });
  }

  const photoPath = `uploads/adminprofiles/${req.file.filename}`;

  try {
    const [oldProfile] = await db.execute(`SELECT photo_profile FROM admin_profiles WHERE user_id = ?`, [userId]);
    if (oldProfile[0]?.photo_profile) {
      const oldFilePath = path.join(process.cwd(), oldProfile[0].photo_profile);
      if (fs.existsSync(oldFilePath)) fs.unlinkSync(oldFilePath);
    }

    await db.execute(
      `UPDATE admin_profiles SET photo_profile = ? WHERE user_id = ?`,
      [photoPath, userId]
    );

    return res.json({
      message: "Foto berhasil di-upload",
      photo_profile: photoPath
    });
  } catch (error) {
    if (req.file) fs.unlinkSync(req.file.path);
    console.error("[Backend Upload Error]", error);
    return res.status(500).json({ message: 'Gagal memperbarui foto profil di database', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 6. STEP 2 ONBOARDING: MENYELESAIKAN PROSES DATA TEKS
// ─────────────────────────────────────────────────────────────────────────────
export const completeAdminOnboarding = async (req, res) => {
  const { id } = req.params;
  const { name, personal_email, personal_phone, nomor_rumah, password, photo_profile } = req.body;

  // ─── Tambahkan helper normalize di sini ───
  const normalizePhone = (raw) => {
    if (!raw) return '';
    let phone = raw.toString().trim().replace(/\D/g, '');
    if (phone.startsWith('0')) return '62' + phone.slice(1);
    if (phone.startsWith('8')) return '62' + phone;
    return phone;
  };

  // Normalize nomor sebelum diproses
  const cleanPhone = normalizePhone(personal_phone);

  if (!name || !personal_email || !cleanPhone || !nomor_rumah || !password) {
    return res.status(400).json({ message: 'Semua field teks wajib diisi' });
  }

  try {
    // ─── Duplicate check pakai cleanPhone ───
    const [duplicateCheck] = await db.execute(
      `SELECT user_id FROM admin_profiles 
       WHERE (personal_email = ? OR personal_phone = ?) AND user_id != ?`,
      [personal_email, cleanPhone, id]  // ← pakai cleanPhone
    );

    if (duplicateCheck.length > 0) {
      return res.status(400).json({ 
        message: 'Email pribadi atau nomor telepon sudah digunakan oleh admin lain' 
      });
    }

    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      const hashedPassword = await bcrypt.hash(password, 10);

      await connection.execute(
        `UPDATE users SET name = ?, nomor_rumah = ?, password = ? WHERE id = ?`,
        [name, nomor_rumah, hashedPassword, id]
      );

      await connection.execute(
        `INSERT INTO admin_profiles 
          (user_id, personal_email, personal_phone, photo_profile, is_profile_complete, onboarding_completed_at, email_verified, phone_verified)
         VALUES (?, ?, ?, ?, TRUE, NOW(), TRUE, TRUE)
         ON DUPLICATE KEY UPDATE
          personal_email = VALUES(personal_email),
          personal_phone = VALUES(personal_phone),  -- ← cleanPhone yang masuk
          photo_profile = IFNULL(VALUES(photo_profile), admin_profiles.photo_profile),
          is_profile_complete = TRUE,
          onboarding_completed_at = IFNULL(onboarding_completed_at, NOW()),
          email_verified = TRUE,
          phone_verified = TRUE`,
        [id, personal_email, cleanPhone, photo_profile || null]  // ← cleanPhone
      );

      await connection.commit();

      const updatedAdmin = await getAdminById(id);

      if (req.io) {
        req.io.emit("admin_onboarded", {
          message: `Admin ${updatedAdmin.name} telah melengkapi profil!`,
          admin: updatedAdmin
        });
      }

      // ✅ FIX: Kembalikan photo_profile di dalam response agar frontend bisa update localStorage
      res.json({
        message: 'Onboarding berhasil diselesaikan',
        admin: updatedAdmin,
        photo_profile: updatedAdmin.photo_profile || null, // ✅ Eksplisit kirim foto
      });

    } catch (error) {
      await connection.rollback();
      console.error("Transaction Error:", error);
      res.status(500).json({ message: 'Onboarding gagal pada proses database', error: error.message });
    } finally {
      connection.release();
    }
  } catch (err) {
    console.error("Validation Error:", err);
    res.status(500).json({ message: 'Gagal melakukan validasi data', error: err.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 7. AMBIL STATUS ONBOARDING
// ─────────────────────────────────────────────────────────────────────────────
export const getOnboardingStatus = async (req, res) => {
  const id = req.user.id;
  try {
    const admin = await getAdminById(id);
    if (!admin) return res.status(404).json({ message: 'Admin tidak ditemukan' });

    res.json({
      is_complete: !!admin.onboarding_completed_at,
      status: resolveOnboardingStatus(admin),
      data: admin
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// 8. MANAJEMEN WARGA (USER) OLEH SUPER ADMIN / ADMIN
// ─────────────────────────────────────────────────────────────────────────────
export const getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT 
        id, name, email, role, nomor_rumah, is_verified, 
        photo_profile, created_at
       FROM users 
       WHERE role = 'user'`
    );

    const BASE_URL = process.env.BASE_URL ?? 'http://localhost:5000';

    const users = rows.map(({ photo_profile, ...u }) => ({
      ...u,
      photo_url: photo_profile ? `${BASE_URL}${photo_profile}` : null,
    }));

    res.json(users);
  } catch (err) {
    console.error('getUsers:', err);
    res.status(500).json({ message: 'Gagal mengambil data warga.' });
  }
};

export const createUsers = async (req, res) => {
  const { name, email, password, role, nomor_rumah, is_verified } = req.body;
  if (!email || !password || !role) {
    return res.status(400).json({ message: 'Nama, Email, Password, dan Role wajib diisi' });
  }

  if (role === 'admin' || role === 'super_admin') {
    return res.status(403).json({ message: 'Gunakan endpoint khusus admin untuk mendaftarkan staff internal!' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const verifiedStatus = is_verified !== undefined ? is_verified : 1;

    const [result] = await db.execute(
      `INSERT INTO users (name, email, password, role, nomor_rumah, is_verified) VALUES (?, ?, ?, ?, ?, ?)`,
      [name || 'User Baru', email, hashedPassword, role, nomor_rumah || null, verifiedStatus]
    );

    res.status(201).json({ message: 'User berhasil ditambahkan', userId: result.insertId });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email sudah terdaftar' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const updateUsers = async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role, nomor_rumah, is_verified } = req.body;

  if (role === 'admin' || role === 'super_admin') {
    return res.status(403).json({ message: 'Dilarang keras mengubah hak akses warga menjadi tim internal lewat menu ini!' });
  }

  try {
    let query = "UPDATE users SET name = ?, email = ?, role = ?, nomor_rumah = ?, is_verified = ? WHERE id = ? AND role = 'user'";
    let params = [name, email, role, nomor_rumah, is_verified !== undefined ? is_verified : 1, id];

    if (password && password.trim() !== "") {
      const hashedPassword = await bcrypt.hash(password, 10);
      query = "UPDATE users SET name = ?, email = ?, password = ?, role = ?, nomor_rumah = ?, is_verified = ? WHERE id = ? AND role = 'user'";
      params = [name, email, hashedPassword, role, nomor_rumah, is_verified !== undefined ? is_verified : 1, id];
    }

    const [result] = await db.execute(query, params);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan atau data terkunci (bukan kategori warga)' });
    }

    res.json({ message: 'Data user berhasil diperbarui' });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ message: 'Email sudah digunakan oleh akun lain' });
    }
    res.status(500).json({ message: error.message });
  }
};

export const deleteUsers = async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.execute("DELETE FROM users WHERE id = ? AND role = 'user'", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan atau data ini dilindungi' });
    }
    res.json({ message: 'Akun user berhasil dihapus secara permanen' });
  } catch (error) {
    res.status(500).json({ message: 'Gagal menghapus user', error: error.message });
  }
};