import express from "express";
import User from "../models/User.js";
import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// @route   GET /api/users/me
// @desc    Get the logged-in user's own profile — any authenticated role
router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

// @route   GET /api/users
// @desc    List all users — Administrator only.
// This route exists specifically to demonstrate FR09 (role-based access
// control) working end to end: it will return 403 for any non-admin token.
router.get("/", protect, authorizeRoles("Administrator"), async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

export default router;
