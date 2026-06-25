import db from '../config/db.js';

// ----------------------------------------------------------------
// HELPER: Validasi apakah user/admin berhak akses room ini
// ----------------------------------------------------------------
const validateRoomAccess = async (roomId, userId, userRole) => {
    try {
        const [rooms] = await db.query(
            "SELECT user_id, admin_id, status FROM chat_rooms WHERE id = ?",
            [roomId]
        );
        if (rooms.length === 0) return false;
        
        const room = rooms[0];

        // 1. Super Admin selalu boleh
        if (userRole === 'super_admin') return true;

        // 2. Admin Logic
        if (userRole === 'admin') {
            // Boleh akses jika status masih waiting (untuk claim) 
            // ATAU jika dia adalah admin yang mengampu room tersebut
            if (room.status === 'waiting' || Number(room.admin_id) === Number(userId)) {
                return true;
            }
            return false;
        }
        
        // 3. User Logic: Hanya boleh akses room miliknya sendiri
        return Number(room.user_id) === Number(userId);
    } catch (error) {
        console.error("Database Error in validateRoomAccess:", error);
        return false;
    }
};

export const csHandler = (io, socket) => {

    // 1. JOIN ROOM
    socket.on("join_chat_room", async ({ roomId, userId, userRole }) => {
        try {
            if (!roomId || !userId) return;

            const hasAccess = await validateRoomAccess(roomId, userId, userRole);
            if (!hasAccess) {
                socket.emit("chat_error", { message: "Akses ditolak." });
                return;
            }

            // Keluar dari room lain agar tidak terjadi double receive
            socket.rooms.forEach((room) => {
                if (room !== socket.id) socket.leave(room);
            });

            socket.join(roomId);
            
            // Simpan identitas di session socket
            socket.data.userId = userId;
            socket.data.userRole = userRole;

            console.log(`[JOIN] ${userRole} ID:${userId} bergabung ke room:${roomId}`);
        } catch (error) {
            console.error("Error join_chat_room:", error);
        }
    });

    // 2. KIRIM PESAN
    socket.on("send_chat_message", async (data) => {
        const { room_id, sender_id, message, file_url, is_first_message, sender_name, userRole } = data;

        try {
            if (!room_id || !sender_id || !message?.trim()) {
                return socket.emit("chat_error", { message: "Data tidak lengkap." });
            }

            // Validasi akses sebelum proses
            const hasAccess = await validateRoomAccess(room_id, sender_id, userRole);
            if (!hasAccess) {
                console.warn(`[DITOLAK] ${sender_id} mencoba kirim ke room:${room_id}`);
                return socket.emit("chat_error", { message: "Akses ditolak. Anda tidak berwenang." });
            }

            // A. Simpan ke Database
            const [result] = await db.query(
                "INSERT INTO chat_messages (room_id, sender_id, message, file_url) VALUES (?, ?, ?, ?)",
                [room_id, sender_id, message.trim(), file_url || null]
            );

            // B. Update Last Message di Room
            await db.query(
                "UPDATE chat_rooms SET updated_at = CURRENT_TIMESTAMP, last_message = ? WHERE id = ?",
                [message.trim(), room_id]
            );

            const finalMessage = {
                id: result.insertId,
                room_id,
                sender_id,
                sender_name,
                message: message.trim(),
                file_url: file_url || null,
                created_at: new Date()
            };

            // C. Broadcast ke semua orang di room (termasuk pengirim agar UI update)
            io.to(room_id).emit("receive_chat_message", finalMessage);

            // D. Update Sidebar Admin
            io.emit("admin_sidebar_update", { room_id, last_message: message.trim() });

            // E. Jika pesan pertama user, trigger antrean baru di admin
            if (is_first_message && userRole === 'user') {
                io.emit("new_waiting_chat", {
                    room_id,
                    sender_id,
                    user_name: sender_name,
                    message: message.trim()
                });
            }

        } catch (error) {
            console.error("Gagal simpan pesan:", error);
            socket.emit("chat_error", { message: "Gagal mengirim pesan." });
        }
    });

    // 3. TYPING INDICATOR
    socket.on("typing_start", (data) => {
        socket.to(data.room_id).emit("display_typing", {
            sender_name: data.sender_name,
            is_typing: true,
            room_id: data.room_id // Tambahkan room_id agar filter di frontend akurat
        });
    });

    socket.on("typing_stop", (data) => {
        socket.to(data.room_id).emit("display_typing", {
            is_typing: false,
            room_id: data.room_id
        });
    });

    // 4. CLAIM CHAT (Dipicu setelah Admin sukses hit API Claim)
    socket.on("admin_claim_chat", async (data) => {
        const { roomId, adminId, adminName } = data;

        try {
            // Admin join secara socket ke room tersebut
            socket.join(roomId);

            // Broadcast pesan sistem bahwa admin telah bergabung
            const systemMsg = {
                id: Date.now(),
                room_id: roomId,
                sender_id: 0, // ID Sistem
                sender_name: "Sistem",
                message: `${adminName} telah bergabung untuk membantu Anda.`,
                created_at: new Date()
            };

            io.to(roomId).emit("receive_chat_message", systemMsg);
            
            // Beritahu user secara spesifik agar mengubah state "waiting" menjadi "active"
            io.to(roomId).emit("admin_joined", { 
                admin_id: adminId, 
                admin_name: adminName 
            });

            // Update list admin lainnya
            io.emit("admin_sidebar_update");
            io.emit("remove_from_waiting_list", roomId);

        } catch (error) {
            console.error("Error admin_claim_chat:", error);
        }
    });

    // 5. LEAVE & DISCONNECT
    socket.on("leave_chat_room", (roomId) => {
        socket.leave(roomId);
    });

    socket.on("disconnect", () => {
        console.log(`[OFFLINE] ${socket.id}`);
    });
};