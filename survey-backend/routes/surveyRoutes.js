import express from "express";
import { submitSurvey, getAllResponses } from "../controllers/surveyController.js";

const router = express.Router();

router.post("/submit", submitSurvey);
router.get("/responses", getAllResponses);

export default router;
