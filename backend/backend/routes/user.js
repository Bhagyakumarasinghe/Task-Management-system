// routes/user.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");
const verifyToken = require("../middleware/auth");
const multer = require("multer");
const path = require("path");

// Setup multer for profile pic upload
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

// GET logged-in user info
router.get("/me", verifyToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH update profile (name, email, profile picture)
router.patch(
  "/me",
  verifyToken,
  upload.single("profilePic"),
  async (req, res) => {
    try {
      const updates = {};
      if (req.body.name) updates.name = req.body.name;
      if (req.body.email) updates.email = req.body.email;
      if (req.file) updates.profilePic = `/uploads/${req.file.filename}`;

      const user = await User.findByIdAndUpdate(req.user.id, updates, {
        new: true,
      }).select("-password");

      res.json(user);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
);

module.exports = router;