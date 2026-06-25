// services/analytics.service.js
import db from "../config/db.js";

export const getTopViewedReports = async () => {
  const [rows] = await db.query(`
    SELECT 
      reports.id,
      reports.title,
      reports.media_url,
      users.name,
      COUNT(report_views.id) AS total_views
    FROM reports
    JOIN users 
      ON reports.user_id = users.id
    LEFT JOIN report_views 
      ON reports.id = report_views.report_id
    GROUP BY 
      reports.id,
      reports.title,
      reports.media_url,
      users.name
    ORDER BY total_views DESC
    LIMIT 10;
  `);

  return rows;
};