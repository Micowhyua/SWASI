import db from '../config/db.js';

// ============================================================
// HELPER: Validasi akses ke room (mencegah akses lintas room)
// ============================================================
const validateRoomAccess = async (roomId, userId, userRole) => {
    const [rooms] = await db.query("SELECT * FROM chat_rooms WHERE id = ?", [roomId]);

    if (rooms.length === 0) return { valid: false, reason: "Room tidak ditemukan." };
    const room = rooms[0];

    if (userRole === 'super_admin') return { valid: true, room };

    if (userRole === 'admin') {
        if (room.status === 'waiting' && room.admin_id === null) return { valid: true, room };
        if (Number(room.admin_id) === Number(userId)) return { valid: true, room };
        return { valid: false, reason: "Akses ditolak. Chat ini sedang ditangani admin lain." };
    }

    if (Number(room.user_id) !== Number(userId)) {
        return { valid: false, reason: "Akses ditolak. Room ini bukan milik Anda." };
    }

    return { valid: true, room };
};

// ============================================================
// Ambil daftar admin untuk pilihan di sisi User
// ============================================================
export const getAdmins = async (req, res) => {
    try {
        const [admins] = await db.query(
            "SELECT id, name, role, is_online FROM users WHERE role = 'admin'"
        );
        res.json(admins || []);
    } catch (error) {
        console.error("Error GetAdmins:", error);
        res.status(500).json({ message: "Gagal mengambil daftar petugas." });
    }
};

// ============================================================
// Ambil chat yang ditangani oleh admin yang sedang login
// ============================================================
export const getAdminChats = async (req, res) => {
    const adminId = req.user.id;
    const adminRole = req.user.role;

    try {
        let rooms;

        if (adminRole === 'super_admin') {
            [rooms] = await db.query(`
                SELECT cr.*, u.name AS user_name, a.name AS admin_name
                FROM chat_rooms cr
                JOIN users u ON cr.user_id = u.id
                LEFT JOIN users a ON cr.admin_id = a.id
                WHERE cr.status != 'closed'
                ORDER BY cr.updated_at DESC
            `);
        } else {
            [rooms] = await db.query(`
                SELECT cr.*, u.name AS user_name
                FROM chat_rooms cr
                JOIN users u ON cr.user_id = u.id
                WHERE (
                    (cr.admin_id = ? AND cr.status = 'active')
                    OR
                    (cr.status = 'waiting' AND cr.admin_id IS NULL)
                )
                ORDER BY (cr.status = 'waiting') DESC, cr.updated_at DESC
            `, [adminId]);
        }

        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// Ambil daftar chat milik user (sisi client)
// ============================================================
export const getUserChats = async (req, res) => {
    const userId = req.user.id;
    try {
        const [rooms] = await db.query(`
            SELECT cr.*, u.name AS admin_name
            FROM chat_rooms cr
            LEFT JOIN users u ON cr.admin_id = u.id
            WHERE cr.user_id = ? AND cr.status != 'closed'
            ORDER BY cr.updated_at DESC
        `, [userId]);
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// Ambil chat yang masih berstatus 'waiting'
// ============================================================
export const getWaitingChats = async (req, res) => {
    try {
        const [rooms] = await db.query(`
            SELECT cr.*, u.name AS user_name, r.title AS report_title
            FROM chat_rooms cr
            LEFT JOIN users u ON cr.user_id = u.id
            LEFT JOIN reports r ON cr.report_id = r.id
            WHERE cr.status = 'waiting' AND cr.admin_id IS NULL
            ORDER BY cr.updated_at DESC
        `);
        res.json(rooms);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// Admin mengambil alih chat
// ============================================================
export const claimChat = async (req, res) => {
    const { roomId } = req.params;
    const adminId = req.user.id;
    try {
        const [result] = await db.query(
            "UPDATE chat_rooms SET admin_id = ?, status = 'active' WHERE id = ? AND admin_id IS NULL",
            [adminId, roomId]
        );

        if (result.affectedRows === 0) {
            return res.status(400).json({
                success: false,
                message: "Chat sudah diambil admin lain."
            });
        }

        res.json({
            success: true,
            message: "Chat berhasil di-claim!",
            admin_id: adminId
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// ============================================================
// Ambil histori pesan berdasarkan room — DENGAN VALIDASI AKSES
// ============================================================
export const getChatHistory = async (req, res) => {
    const { roomId } = req.params;
    const userId = req.user.id;
    const userRole = req.user.role;

    try {
        const { valid, reason } = await validateRoomAccess(roomId, userId, userRole);
        if (!valid) return res.status(403).json({ message: reason });

        const [messages] = await db.query(
            `SELECT cm.*, COALESCE(u.name, 'SYSTEM') AS sender_name
            FROM chat_messages cm
            LEFT JOIN users u ON cm.sender_id = u.id
            WHERE cm.room_id = ?
            ORDER BY cm.created_at ASC`,
            [roomId]
        );

        res.json(messages || []);
    } catch (error) {
        console.error("Error pada GetChatHistory:", error);
        res.status(500).json({ message: error.message });
    }
};

// ============================================================
// Membuat room baru (User ke Admin) — FIXED: handle duplicate entry
// ============================================================
export const createRoom = async (req, res) => {
    let { reportId } = req.body;
    const userId = req.user.id;

    const reportValue = (reportId === "general" || !reportId) ? null : reportId;
    const roomId = `ROOM-REP-${reportValue || 'GEN'}-${userId}`;

    console.log("=== CREATEROOM DIPANGGIL === roomId:", roomId);

    try {
        // Cek semua room termasuk yang closed
        const [existing] = await db.query(
            "SELECT id, status, admin_id FROM chat_rooms WHERE id = ?",
            [roomId]
        );

        console.log("Existing room:", existing);

        if (existing.length > 0) {
            const room = existing[0];

            if (room.status === 'closed') {
                // Reset room lama → waiting lagi, tidak perlu INSERT
                await db.query(
                    "UPDATE chat_rooms SET status = 'waiting', admin_id = NULL, updated_at = NOW() WHERE id = ?",
                    [roomId]
                );
                console.log("Room di-reset dari closed ke waiting");
                return res.json({
                    room_id: roomId,
                    status: 'waiting',
                    admin_id: null,
                    message: "Chat baru dimulai"
                });
            }

            // Room masih active/waiting, sambung langsung
            console.log("Room sudah ada, status:", room.status);
            return res.json({
                room_id: room.id,
                status: room.status,
                admin_id: room.admin_id,
                message: "Menyambung ke chat yang sudah ada"
            });
        }

        // Benar-benar belum ada → INSERT baru
        await db.query(
            "INSERT INTO chat_rooms (id, user_id, admin_id, report_id, status) VALUES (?, ?, NULL, ?, 'waiting')",
            [roomId, userId, reportValue]
        );

        console.log("Room baru berhasil dibuat:", roomId);
        res.status(201).json({
            room_id: roomId,
            status: 'waiting',
            message: "Permintaan chat dikirim. Menunggu admin..."
        });
    } catch (error) {
        console.error("DEBUG ERROR DB:", error);
        res.status(500).json({ message: "Database Error: " + error.message });
    }
};