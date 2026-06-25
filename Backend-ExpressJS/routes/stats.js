import express from "express";
import db from "../config/db.js"; // sesuaikan path

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'user') AS total_users,
        (SELECT COUNT(*) FROM reports) AS total_reports,
        (
          SELECT ROUND(AVG(TIMESTAMPDIFF(HOUR, r.created_at, cm.created_at)))
          FROM reports r
          JOIN chat_rooms cr ON cr.report_id = r.id
          JOIN (
            SELECT room_id, MIN(created_at) AS created_at
            FROM chat_messages
            GROUP BY room_id
          ) cm ON cm.room_id = cr.id
        ) AS avg_response_hours,
        (
          SELECT ROUND(
            COUNT(*) / NULLIF(
              (SELECT COUNT(*) FROM reports WHERE status IN ('approved','rejected')), 0
            ) * 100
          )
          FROM reports
          WHERE status = 'approved'
        ) AS satisfaction_rate
    `);

    const data = rows[0];

    res.json({
      total_users: data.total_users || 0,
      total_approved: data.total_reports || 0,  // ← ganti ke total_reports
      avg_response_hours: data.avg_response_hours || 1,
      satisfaction_rate: data.satisfaction_rate || 100,
    });
  } catch (error) {
    console.error("Stats error:", error);
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;