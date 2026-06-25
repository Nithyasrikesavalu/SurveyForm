import mongoose from "mongoose";

const responseSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  answers: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  submittedAt: { type: Date, default: Date.now },
});

export default mongoose.model("Response", responseSchema);
