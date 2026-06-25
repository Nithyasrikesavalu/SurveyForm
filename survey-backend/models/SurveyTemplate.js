import mongoose from "mongoose";

const surveyTemplateSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("SurveyTemplate", surveyTemplateSchema);
