import mongoose from "mongoose";
import User from "../models/User.js";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI); 
    console.log("MongoDB connected");
    
    // Auto-Seed Admin
    await seedAdmin();
  } catch (err) {
    console.error("MongoDB connection failed:", err);
    process.exit(1);
  }
};

const seedAdmin = async () => {
  try {
    const adminEmail = "admin@gmail.com";
    const existingAdmin = await User.findOne({ email: adminEmail });
    
    if (!existingAdmin) {
      const admin = new User({
        name: "Administrator",
        email: adminEmail,
        password: "admin123", // Default password
        role: "admin"
      });
      await admin.save();
      console.log("Admin seeded: admin@gmail.com / admin123");
    }
  } catch (err) {
    console.error("Admin seeding error:", err);
  }
};

export default connectDB;
