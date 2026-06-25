import express from "express";
import { getDashboardStats, getUsers, getReports, getAnalytics, deleteReport } from "../controllers/adminController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/dashboard", protect(["admin"]), getDashboardStats);
router.get("/users", protect(["admin"]), getUsers);
router.get("/reports", protect(["admin"]), getReports);
router.get("/analytics", protect(["admin"]), getAnalytics);
router.delete("/reports/:id", protect(["admin"]), deleteReport);

export default router;
