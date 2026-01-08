import "dotenv/config";
import express from "express";
import cors from "cors";
import connectDB from "./config/db.js";
import surveyRoutes from "./routes/surveyRoutes.js";

const app = express();


app.use(cors());
app.use(express.json());


connectDB();


app.use("/api/survey", surveyRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} `);
});
