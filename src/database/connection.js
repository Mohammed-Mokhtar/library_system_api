import mongoose from "mongoose";

export const databaseConnection = async () => {
  try {
    await mongoose.connect("mongodb://localhost:27017/library-nti");
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection error:", error);
  }
};
