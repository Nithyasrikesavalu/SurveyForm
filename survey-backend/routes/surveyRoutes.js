import express from "express";
import { submitSurvey, updateSurveyResponse, createField, updateField, deleteField, getTemplate, getDraft, saveDraft, getMySubmission } from "../controllers/surveyController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/submit", protect(["student", "admin"]), submitSurvey);
router.put("/response/:id", protect(["student", "admin"]), updateSurveyResponse);
router.get("/template", protect(["student", "admin"]), getTemplate);
router.get("/me", protect(["student", "admin"]), getMySubmission);
router.get("/draft", protect(["student", "admin"]), getDraft);
router.post("/draft", protect(["student", "admin"]), saveDraft);

// Admin only routes
router.post("/create", protect(["admin"]), createField);
router.put("/update/:id", protect(["admin"]), updateField);
router.delete("/delete/:id", protect(["admin"]), deleteField);

export default router;
