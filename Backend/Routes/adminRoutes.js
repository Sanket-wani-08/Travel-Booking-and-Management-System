import express from "express";
import {
  getAdminDashboard,
  getAllBookings,
  updateBookingStatus
} from "../Controllers/adminController.js";
import { protect, adminOnly } from "../Middleware/authMiddleware.js";

const router = express.Router();

// All admin routes require authentication and admin role
router.use(protect);
router.use(adminOnly);

router.get("/dashboard", getAdminDashboard);
router.get("/bookings", getAllBookings);
router.patch("/bookings/:id/status", updateBookingStatus);

export default router;

