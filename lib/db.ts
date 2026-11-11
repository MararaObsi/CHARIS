import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "";

export const connectMongo = async () => {
  if (!MONGODB_URI) {
    return false;
  }

  if (mongoose.connection.readyState === 1) {
    return true;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    return true;
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    return false;
  }
};
