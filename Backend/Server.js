import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { connectDB } from "./Config/db.js";
import authRoutes from "./Routes/authRoutes.js";
import packageRoutes from "./Routes/packageRoutes.js";
import bookingRoutes from "./Routes/bookingRoutes.js";
import adminRoutes from "./Routes/adminRoutes.js";
import { errorHandler, notFound } from "./Middleware/errorHandler.js";

dotenv.config();

// Connect to MongoDB
connectDB();

const app = express();

// Middleware
app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
app.use(express.json());

// check
app.get("/", (req, res) => {
  res.status(200).json({
    status: "online",
    message: "Travel Booking & Management System API is running smoothly",
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/packages", packageRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/admin", adminRoutes);

// 404 & Global Error Handler
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Krishna Holidays Server running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
});

