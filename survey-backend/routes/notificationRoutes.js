import express from "express";
import { getNotifications, markAsRead, markAllAsRead } from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Only admins can access notifications
router.get("/", protect(["admin"]), getNotifications);
router.put("/:id/read", protect(["admin"]), markAsRead);
router.put("/read-all", protect(["admin"]), markAllAsRead);

export default router;
