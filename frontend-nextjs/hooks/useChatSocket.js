import db from "../config/db.js";

export const csHandler = (io, socket) => {
    
    socket.on("join_chat_room", ({ roomId }) => {
        socket.join(roomId);
    });

    socket.on("send_chat_message", async (data) => {
        try {
            // Simpan ke DB
            const [result] = await db.query(
                `INSERT INTO chat_messages (room_id, sender_id, message) VALUES (?, ?, ?)`,
                [data.room_id, data.sender_id, data.message]
            );

            // Update info terakhir di room
            await db.query(
                `UPDATE chat_rooms SET last_message = ?, updated_at = NOW() WHERE id = ?`,
                [data.message, data.room_id]
            );

            const messageWithId = {
                ...data,
                id: result.insertId,
                created_at: new Date()
            };

            // Kirim ke semua orang di room (termasuk pengirim untuk konfirmasi)
            io.to(data.room_id).emit("receive_chat_message", messageWithId);

            // Trigger agar semua admin merefresh list chat mereka di sidebar
            io.emit("admin_sidebar_update");

        } catch (error) {
            console.error("Socket Error:", error);
            socket.emit("chat_error", { message: "Gagal mengirim pesan." });
        }
    });

    socket.on("admin_claim_chat", (data) => {
        // Beritahu user di room tersebut bahwa admin sudah masuk
        io.to(data.roomId).emit("receive_chat_message", {
            id: Date.now(),
            room_id: data.roomId,
            sender_id: 0, // System ID
            sender_name: "Sistem",
            message: `${data.adminName} telah bergabung.`,
            created_at: new Date()
        });
        io.emit("admin_sidebar_update");
    });
};