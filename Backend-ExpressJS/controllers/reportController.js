import db from '../config/db.js';

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const BASE_URL = (process.env.BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');

/**
 * Bangun full URL foto dari path relatif yang disimpan di DB.
 * Laporan anonim selalu null agar foto tidak bocor.
 */
const buildPhotoUrl = (photoProfile, isAnonymous = false) => {
  if (isAnonymous || !photoProfile) return null;
  if (/^https?:\/\//.test(photoProfile)) return photoProfile;
  return `${BASE_URL}${photoProfile.startsWith('/') ? '' : '/'}${photoProfile}`;
};

/**
 * Mapping bersama untuk semua query laporan.
 */
const mapReport = (r) => ({
  ...r,
  media_url:      JSON.parse(r.media_url || '[]'),
  is_liked:       Boolean(r.is_liked),
  is_favorited:   Boolean(r.is_favorited),
  is_anonymous:   Boolean(r.is_anonymous),
  user_photo_url: buildPhotoUrl(r.user_photo_profile, r.is_anonymous),
  user_photo_profile: undefined, // Hapus kolom mentah agar tidak membingungkan client
});

// ─── 1. BUAT LAPORAN BARU ─────────────────────────────────────────────────────
export const createReport = async (req, res) => {
  const {
    title, description, category, priority,
    location, latitude, longitude, is_anonymous, visibility,
  } = req.body;

  try {
    const user_id  = req.user.id;
    const user_name = req.user.name;

    const anonymous_val =
      is_anonymous === 'true' || is_anonymous === 1 || is_anonymous === '1' ? 1 : 0;

    const uploadedFiles   = req.files || [];
    const media_url_array = uploadedFiles.map((f) => `/uploads/${f.filename}`);
    const media_url_json  = JSON.stringify(media_url_array);

    let media_type = null;
    if (uploadedFiles.length > 0 && uploadedFiles[0].mimetype) {
      media_type = uploadedFiles[0].mimetype.startsWith('video') ? 'video' : 'image';
    }

    const [result] = await db.execute(
      `INSERT INTO reports
        (user_id, title, description, category, priority, location,
         latitude, longitude, is_anonymous, media_url, media_type, status, visibility)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [
        user_id, title, description, category,
        priority  || 'low',
        location  || null,
        latitude  || null,
        longitude || null,
        anonymous_val,
        media_url_json,
        media_type,
        visibility || 'public',
      ],
    );

    const [userRows] = await db.execute(
      'SELECT photo_profile FROM users WHERE id = ?',
      [user_id],
    );
    const photoProfile = userRows[0]?.photo_profile ?? null;

    const io = req.app.get('io');
    if (io) {
      io.emit('new_report_submitted', {
        id:             Number(result.insertId),
        title,
        category,
        user_name:      anonymous_val ? 'Pelapor Anonim' : user_name,
        user_photo_url: buildPhotoUrl(photoProfile, anonymous_val),
        status:         'pending',
        created_at:     new Date().toISOString(),
      });
    }

    res.status(201).json({ message: 'Laporan berhasil dibuat!', id: result.insertId });
  } catch (error) {
    console.error('ERROR BACKEND CREATE_REPORT:', error);
    res.status(500).json({ message: 'Gagal membuat laporan', error: error.message });
  }
};

// ─── 2. AMBIL LAPORAN PUBLIK (DASHBOARD) ─────────────────────────────────────
export const getPublicReports = async (req, res) => {
  try {
    const userId = req.user?.id || null;

    const [reports] = await db.execute(
      `SELECT
         r.*,
         u.name         AS user_name,
         u.photo_profile AS user_photo_profile,
         (SELECT COUNT(*) FROM report_likes WHERE report_id = r.id)      AS likes_count,
         (SELECT COUNT(*) FROM report_views WHERE report_id = r.id)      AS views_count,
         EXISTS(SELECT 1 FROM report_likes WHERE report_id = r.id AND user_id = ?) AS is_liked,
         EXISTS(SELECT 1 FROM favorites    WHERE report_id = r.id AND user_id = ?) AS is_favorited
       FROM reports r
       JOIN users u ON r.user_id = u.id
       WHERE r.visibility = 'public'
         AND r.status != 'rejected'
       ORDER BY r.created_at DESC`,
      [userId, userId],
    );

    res.json(reports.map(mapReport));
  } catch (error) {
    console.error('getPublicReports:', error);
    res.status(500).json({ message: 'Gagal mengambil data', error: error.message });
  }
};

// ─── 3. AMBIL LAPORAN SAYA (PROFILE) ─────────────────────────────────────────
export const getMyReports = async (req, res) => {
  try {
    const userId = req.user.id;

    const [reports] = await db.execute(
      `SELECT
         r.*,
         u.name          AS user_name,
         u.photo_profile AS user_photo_profile,
         (SELECT COUNT(*) FROM report_likes WHERE report_id = r.id)      AS likes_count,
         (SELECT COUNT(*) FROM report_views WHERE report_id = r.id)      AS views_count,
         EXISTS(SELECT 1 FROM report_likes WHERE report_id = r.id AND user_id = ?) AS is_liked,
         EXISTS(SELECT 1 FROM favorites    WHERE report_id = r.id AND user_id = ?) AS is_favorited
       FROM reports r
       LEFT JOIN users u ON r.user_id = u.id
       WHERE r.user_id = ?
          OR EXISTS(SELECT 1 FROM report_likes WHERE report_id = r.id AND user_id = ?)
          OR EXISTS(SELECT 1 FROM favorites    WHERE report_id = r.id AND user_id = ?)
       ORDER BY r.created_at DESC`,
      [userId, userId, userId, userId, userId],
    );

    res.json(reports.map(mapReport));
  } catch (error) {
    console.error('getMyReports:', error);
    res.status(500).json({ message: 'Gagal mengambil laporan', error: error.message });
  }
};

// ─── 4. LIKE / UNLIKE ─────────────────────────────────────────────────────────
export const likeReport = async (req, res) => {
  const { id }   = req.params;
  const userId   = req.user.id;
  try {
    const [existing] = await db.query(
      'SELECT id FROM report_likes WHERE report_id = ? AND user_id = ?',
      [id, userId],
    );

    if (existing.length > 0) {
      await db.query(
        'DELETE FROM report_likes WHERE report_id = ? AND user_id = ?',
        [id, userId],
      );
    } else {
      await db.query(
        'INSERT INTO report_likes (report_id, user_id) VALUES (?, ?)',
        [id, userId],
      );
    }

    const [count] = await db.query(
      'SELECT COUNT(*) AS count FROM report_likes WHERE report_id = ?',
      [id],
    );

    res.json({ likes_count: count[0].count, is_liked: existing.length === 0 });
  } catch (err) {
    console.error('likeReport:', err);
    res.status(500).json({ error: err.message });
  }
};

// ─── 5. FAVORITE / UNFAVORITE ─────────────────────────────────────────────────
export const toggleFavorite = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  try {
    const [exist] = await db.query(
      'SELECT id FROM favorites WHERE report_id = ? AND user_id = ?',
      [id, userId],
    );

    if (exist.length > 0) {
      await db.query(
        'DELETE FROM favorites WHERE report_id = ? AND user_id = ?',
        [id, userId],
      );
      res.json({ is_favorited: false });
    } else {
      await db.query(
        'INSERT INTO favorites (report_id, user_id) VALUES (?, ?)',
        [id, userId],
      );
      res.json({ is_favorited: true });
    }
  } catch (err) {
    console.error('toggleFavorite:', err);
    res.status(500).json({ error: err.message });
  }
};

// ─── 6. HITUNG VIEWS ──────────────────────────────────────────────────────────
export const incrementView = async (req, res) => {
  const { id }    = req.params;
  const userId    = req.user?.id || null;
  const ipAddress =
    req.ip ||
    req.headers['x-forwarded-for'] ||
    req.socket.remoteAddress;

  try {
    await db.query(
      'INSERT INTO report_views (report_id, user_id, ip_address) VALUES (?, ?, ?)',
      [id, userId, ipAddress],
    );
    res.json({ message: 'View counted' });
  } catch (err) {
    if (err.code !== 'ER_DUP_ENTRY') {
      console.error('incrementView:', err);
      return res.status(500).json({ error: err.message });
    }
    res.json({ message: 'Already viewed' });
  }
};

// ─── 7. UPDATE STATUS (ADMIN) ─────────────────────────────────────────────────
export const updateStatus = async (req, res) => {
  const { id }            = req.params;
  const { status, reason } = req.body;
  try {
    const [result] = await db.execute(
      'UPDATE reports SET status = ?, rejection_reason = ? WHERE id = ?',
      [status, reason || null, id],
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ message: 'Gagal, laporan tidak ada' });

    const io = req.app.get('io');
    if (io) {
      io.emit('status_updated', {
        id:               Number(id),
        status,
        rejection_reason: reason || null,
      });
    }

    res.json({ message: `Status berhasil diperbarui ke ${status}` });
  } catch (error) {
    console.error('updateStatus:', error);
    res.status(500).json({ message: 'Gagal update status', error: error.message });
  }
};

// ─── 8. AMBIL SEMUA LAPORAN MASTER (UNTUK POP-UP DASHBOARD SUPER ADMIN) ───
export const getAllReports = async (req, res) => {
  try {
    // Mengambil r.* agar properti r.user_id ikut terkirim dengan jelas ke frontend
    const [reports] = await db.execute(
      `SELECT
         r.*,
         u.name          AS user_name,
         u.photo_profile AS user_photo_profile
       FROM reports r
       JOIN users u ON r.user_id = u.id
       ORDER BY r.created_at DESC`,
    );

    // Kirim data laporan matang ke frontend dengan parsing media_url otomatis
    res.json(
      reports.map((r) => ({
        ...r,
        media_url:          JSON.parse(r.media_url || '[]'),
        is_anonymous:       Boolean(r.is_anonymous),
        user_photo_url:     buildPhotoUrl(r.user_photo_profile, r.is_anonymous),
        user_photo_profile: undefined,
      })),
    );
  } catch (error) {
    console.error('getAllReports:', error);
    res.status(500).json({ message: 'Gagal mengambil data master laporan admin', error: error.message });
  }
};

// ─── 9. STATISTIK LAPORAN (ADMIN) ─────────────────────────────────────────────
export const getReportStats = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT
         SUM(CASE WHEN status = 'pending'  THEN 1 ELSE 0 END) AS pending,
         SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END) AS approved,
         SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejected,
         COUNT(*)                                               AS total
       FROM reports`,
    );

    const stats = rows[0];
    res.status(200).json({
      message: 'Berhasil mengambil statistik laporan',
      data: {
        pending:  Number(stats.pending  || 0),
        approved: Number(stats.approved || 0),
        rejected: Number(stats.rejected || 0),
        total:    Number(stats.total    || 0),
      },
    });
  } catch (error) {
    console.error('getReportStats:', error);
    res.status(500).json({ message: 'Gagal mengambil data statistik', error: error.message });
  }
};