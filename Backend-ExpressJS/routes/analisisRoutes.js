// routes/analytics.routes.js
import express from "express";
import { topViewedReports } from "../controllers/analisisController.js";

const router = express.Router();

router.get("/top-reports", topViewedReports);

export default router;