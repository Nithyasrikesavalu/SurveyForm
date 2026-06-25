import mongoose from "mongoose";

const surveyFieldSchema = new mongoose.Schema({
  templateId: { type: mongoose.Schema.Types.ObjectId, ref: "SurveyTemplate" },
  name: { type: String, required: true },
  label: { type: String, required: true },
  type: { 
    type: String, 
    enum: ["text", "email", "number", "tel", "select", "textarea", "url", "date", "radio", "rating"], 
    required: true 
  },
  options: [{ type: String }], // Used for "select" or "radio" type
  required: { type: Boolean, default: false },
  section: { 
    type: String, 
    enum: [
      "Personal Information", 
      "Academic Information", 
      "Placement Information", 
      "Skills Information",
      "Feedback Section"
    ],
    default: "Personal Information"
  },
  conditionalOn: { type: String, default: "" }, // Internal name of parent field
  conditionalValue: { type: String, default: "" }, // Value of parent field required to show this
  order: { type: Number, default: 0 }, // For ordering fields in UI
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("SurveyField", surveyFieldSchema);
