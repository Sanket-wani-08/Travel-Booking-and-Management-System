import mongoose from "mongoose";
import dotenv from "dotenv";
import dns from 'dns';

dns.setServers(["1.1.1.1"]);

dotenv.config();

const mongo_url = process.env.MONGO_URL;

export const connectDB = async () => {
  try {
    await mongoose.connect(mongo_url);

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.log("MongoDB Connection Failed:", error.message);
    process.exit(1);
  }
};

