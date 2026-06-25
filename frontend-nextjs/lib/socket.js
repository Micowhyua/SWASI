// hooks/useChatsocket.js
import db from "../config/db.js";

export const csHandler = (io, socket) => {
    
    // Join Room logic
    socket.on("join_chat_room", ({ roomId }) => {
        socket.join(roomId);
        console.log(`User joined room: ${roomId}`);
    });

    socket.on("send_chat_message", async (data) => {
        try {
            // 1. Simpan pesan ke database
            const [result] = await db.query(
                `INSERT INTO chat_messages (room_id, sender_id, message) VALUES (?, ?, ?)`,
                [data.room_id, data.sender_id, data.message]
            );

            // 2. Update pesan terakhir di room
            await db.query(
                `UPDATE chat_rooms SET last_message = ?, updated_at = NOW() WHERE id = ?`,
                [data.message, data.room_id]
            );

            // 3. Kirim pesan ke semua orang di room tersebut
            // Tambahkan ID dari insert database agar frontend bisa handle key/duplicate
            const messageWithId = {
                ...data,
                id: result.insertId,
                created_at: new Date()
            };

            io.to(data.room_id).emit("receive_chat_message", messageWithId);

            // 4. TRIGGER SIDEBAR UPDATE (PENTING!)
            // Ini agar list chat di kiri langsung update tanpa refresh
            io.emit("admin_sidebar_update"); 

        } catch (error) {
            console.error("Socket Error:", error);
            socket.emit("chat_error", { message: "Gagal mengirim pesan." });
        }
    });

    // Handle typing (opsional tapi bagus untuk UX)
    socket.on("typing", ({ roomId, isTyping, userName }) => {
        socket.to(roomId).emit("display_typing", { is_typing: isTyping, user: userName });
    });
};