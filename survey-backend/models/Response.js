import mongoose from "mongoose";

const responseSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: { type: Number, required: true },
  favouriteChocolate: { type: String, required: true },
  frequency: { type: String, required: true },
  rating: { type: String, required: true },
  suggestion: { type: String },
  submittedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Response", responseSchema);
