// controllers/analytics.controller.js
import { getTopViewedReports } from "../Services/analisisService.js";

export const topViewedReports = async (req, res) => {
  try {
    const data = await getTopViewedReports();

    res.status(200).json({
      success: true,
      data
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};