const express = require('express');
const Drive = require('../models/Drive');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/drives
// @desc    Create a new placement drive (Admin only)
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { companyName, role, ctc, minCgpa, eligibleBranches, deadline } = req.body;

    const drive = await Drive.create({
      companyName,
      role,
      ctc,
      minCgpa,
      eligibleBranches,
      deadline,
      createdBy: req.user.id,
    });

    res.status(201).json(drive);
  } catch (error) {
    res.status(500).json({ message: 'Failed to create drive', error: error.message });
  }
});

// @route   GET /api/drives
// @desc    Get all placement drives (Any logged-in user)
router.get('/', protect, async (req, res) => {
  try {
    const drives = await Drive.find().sort({ createdAt: -1 });
    res.json(drives);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch drives', error: error.message });
  }
});

module.exports = router;