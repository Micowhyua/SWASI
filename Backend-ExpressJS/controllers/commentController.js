import db from '../config/db.js';


// 1. Tambah Komentar / Balasan
export const addComment = async (req, res) => {
    const { report_id, comment_text, parent_id } = req.body;
    const user_id = req.user.id;

    try {

        const [report] = await db.execute(
            'SELECT id FROM reports WHERE id = ?',
            [report_id]
        );

        if (report.length === 0) {
            return res.status(404).json({
                message: 'Laporan tidak ditemukan!'
            });
        }

        const [result] = await db.execute(
            `
            INSERT INTO comments
            (report_id, user_id, parent_id, comment_text)
            VALUES (?, ?, ?, ?)
            `,
            [
                report_id,
                user_id,
                parent_id || null,
                comment_text
            ]
        );

        const [newComment] = await db.execute(
            `
            SELECT 
                c.*,
                u.name as user_name,

                0 as likes,
                0 as dislikes,
                NULL as user_vote

            FROM comments c
            JOIN users u ON c.user_id = u.id
            WHERE c.id = ?
            `,
            [result.insertId]
        );

        res.status(201).json(newComment[0]);

    } catch (error) {

        res.status(500).json({
            message: 'Gagal menambahkan komentar',
            error: error.message
        });

    }
};


// 2. Ambil Semua Komentar
export const getCommentsByReport = async (req, res) => {

    const { report_id } = req.params;
    const user_id = req.user.id;

    try {

        const [comments] = await db.execute(
            `
            SELECT 
                c.*,
                u.name as user_name,

                (
                    SELECT COUNT(*)
                    FROM comment_votes
                    WHERE comment_id = c.id
                    AND type = 'like'
                ) as likes,

                (
                    SELECT COUNT(*)
                    FROM comment_votes
                    WHERE comment_id = c.id
                    AND type = 'dislike'
                ) as dislikes,

                (
                    SELECT type
                    FROM comment_votes
                    WHERE comment_id = c.id
                    AND user_id = ?
                    LIMIT 1
                ) as user_vote

            FROM comments c

            JOIN users u
            ON c.user_id = u.id

            WHERE c.report_id = ?

            ORDER BY c.created_at ASC
            `,
            [user_id, report_id]
        );

        res.json(comments);

    } catch (error) {

        res.status(500).json({
            message: 'Gagal mengambil komentar',
            error: error.message
        });

    }
};


// 3. Edit Komentar
export const updateComment = async (req, res) => {

    const { id } = req.params;
    const { comment_text } = req.body;
    const user_id = req.user.id;

    try {

        const [result] = await db.execute(
            `
            UPDATE comments
            SET comment_text = ?
            WHERE id = ?
            AND user_id = ?
            `,
            [comment_text, id, user_id]
        );

        if (result.affectedRows === 0) {

            return res.status(403).json({
                message: 'Tidak diizinkan atau komentar tidak ditemukan'
            });

        }

        res.json({
            id,
            comment_text,
            message: 'Komentar diperbarui'
        });

    } catch (error) {

        res.status(500).json({
            message: 'Gagal edit komentar',
            error: error.message
        });

    }
};


// 4. Hapus Komentar
export const deleteComment = async (req, res) => {

    const { id } = req.params;
    const user_id = req.user.id;

    try {

        const [result] = await db.execute(
            `
            DELETE FROM comments
            WHERE id = ?
            AND user_id = ?
            `,
            [id, user_id]
        );

        if (result.affectedRows === 0) {

            return res.status(403).json({
                message: 'Gagal menghapus komentar'
            });

        }

        res.json({
            id,
            message: 'Komentar dihapus'
        });

    } catch (error) {

        res.status(500).json({
            message: 'Gagal hapus komentar',
            error: error.message
        });

    }
};


// 5. Vote Like / Dislike
export const voteComment = async (req, res) => {

    const { id } = req.params;
    const { type } = req.body;

    const user_id = req.user.id;

    try {

        // CEK APA USER SUDAH VOTE
        const [existing] = await db.execute(
            `
            SELECT *
            FROM comment_votes
            WHERE comment_id = ?
            AND user_id = ?
            `,
            [id, user_id]
        );

        // BELUM ADA VOTE
        if (existing.length === 0) {

            await db.execute(
                `
                INSERT INTO comment_votes
                (comment_id, user_id, type)
                VALUES (?, ?, ?)
                `,
                [id, user_id, type]
            );

        } else {

            const oldVote = existing[0];

            // KLIK YANG SAMA = BATALKAN
            if (oldVote.type === type) {

                await db.execute(
                    `
                    DELETE FROM comment_votes
                    WHERE id = ?
                    `,
                    [oldVote.id]
                );

            } else {

                // PINDAH LIKE <-> DISLIKE
                await db.execute(
                    `
                    UPDATE comment_votes
                    SET type = ?
                    WHERE id = ?
                    `,
                    [type, oldVote.id]
                );

            }
        }


        // HITUNG TOTAL LIKE
        const [likes] = await db.execute(
            `
            SELECT COUNT(*) as total
            FROM comment_votes
            WHERE comment_id = ?
            AND type = 'like'
            `,
            [id]
        );


        // HITUNG TOTAL DISLIKE
        const [dislikes] = await db.execute(
            `
            SELECT COUNT(*) as total
            FROM comment_votes
            WHERE comment_id = ?
            AND type = 'dislike'
            `,
            [id]
        );


        // USER VOTE SEKARANG
        const [userVote] = await db.execute(
            `
            SELECT type
            FROM comment_votes
            WHERE comment_id = ?
            AND user_id = ?
            `,
            [id, user_id]
        );


        // AMBIL DATA KOMENTAR
      const [updated] = await db.execute(
    `
    SELECT 
        c.*,
        u.name as user_name
    FROM comments c
    JOIN users u ON c.user_id = u.id
    WHERE c.id = ?
    `,
    [id]
);

if (updated.length === 0) {
    return res.status(404).json({ message: 'Komentar tidak ditemukan' });
}

const comment = updated[0];
comment.likes = likes[0].total;
comment.dislikes = dislikes[0].total;
comment.user_vote = userVote[0]?.type || null;

res.json(comment);

    } catch (error) {

        res.status(500).json({
            message: 'Gagal vote',
            error: error.message
        });

    }
};