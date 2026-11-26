import express from "express";
import {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking
} from "../Controllers/bookingController.js";
import { protect, useronly } from "../Middleware/authMiddleware.js";

const router = express.Router();

// All booking routes require user authentication
router.use(protect);
router.use(useronly);

router.post("/", createBooking);
router.get("/my", getMyBookings);
router.get("/:id", getBookingById);
router.patch("/:id/cancel", cancelBooking);

export default router;

