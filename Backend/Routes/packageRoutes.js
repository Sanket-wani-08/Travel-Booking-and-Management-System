import express from "express";
import {
  getPackages,
  getPackageById,
  createPackage,
  updatePackage,
  deletePackage,
  togglePackageStatus
} from "../Controllers/packageController.js";
import { protect, adminOnly } from "../Middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getPackages);
router.get("/:id", getPackageById);

// Admin-only routes
router.post("/", protect, adminOnly, createPackage);
router.put("/:id", protect, adminOnly, updatePackage);
router.delete("/:id", protect, adminOnly, deletePackage);
router.patch("/:id/status", protect, adminOnly, togglePackageStatus);

export default router;

