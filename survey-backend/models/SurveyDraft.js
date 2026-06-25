import mongoose from "mongoose";

const surveyDraftSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    unique: true,
  },
  answers: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  updatedAt: { type: Date, default: Date.now },
});

export default mongoose.model("SurveyDraft", surveyDraftSchema);
