const express = require('express');
const Application = require('../models/Application');
const Drive = require('../models/Drive');
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// @route   POST /api/applications
// @desc    Student applies to a drive (with CGPA & branch eligibility check)
router.post('/', protect, async (req, res) => {
  try {
    const { driveId } = req.body;

    const drive = await Drive.findById(driveId);
    if (!drive) {
      return res.status(404).json({ message: 'Drive not found' });
    }

    const student = await User.findById(req.user.id);
    if (student.cgpa < drive.minCgpa) {
      return res.status(400).json({ message: `Minimum CGPA required is ${drive.minCgpa}` });
    }
    if (!drive.eligibleBranches.includes(student.branch)) {
      return res.status(400).json({ message: `Branch ${student.branch} is not eligible` });
    }

    const application = await Application.create({
      student: req.user.id,
      drive: driveId,
    });

    res.status(201).json(application);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already applied to this drive' });
    }
    res.status(500).json({ message: 'Application failed', error: error.message });
  }
});

// @route   GET /api/applications/my
// @desc    Logged-in student views their own applications
router.get('/my', protect, async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate('drive', 'companyName role ctc deadline')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch applications', error: error.message });
  }
});

// @route   GET /api/applications
// @desc    Admin views all applications across the batch
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate('student', 'name email branch cgpa')
      .populate('drive', 'companyName role ctc')
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch applications', error: error.message });
  }
});

// @route   PATCH /api/applications/:id/status
// @desc    Admin updates a student's round status
router.patch('/:id/status', protect, adminOnly, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    res.json(application);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update status', error: error.message });
  }
});

// @route   GET /api/applications/stats
// @desc    Placement dashboard analytics (total drives, offers, avg CTC, status breakdown)
router.get('/stats', protect, async (req, res) => {
  try {
    const totalDrives = await Drive.countDocuments();
    const totalApplications = await Application.countDocuments();

    const statusBreakdown = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    const offerStats = await Application.aggregate([
      { $match: { status: 'Selected' } },
      {
        $lookup: {
          from: 'drives',
          localField: 'drive',
          foreignField: '_id',
          as: 'driveInfo',
        },
      },
      { $unwind: '$driveInfo' },
      {
        $group: {
          _id: null,
          totalOffers: { $sum: 1 },
          avgCtc: { $avg: '$driveInfo.ctc' },
          highestCtc: { $max: '$driveInfo.ctc' },
        },
      },
    ]);

    res.json({
      totalDrives,
      totalApplications,
      totalOffers: offerStats[0]?.totalOffers || 0,
      avgCtc: offerStats[0]?.avgCtc ? Number(offerStats[0].avgCtc.toFixed(2)) : 0,
      highestCtc: offerStats[0]?.highestCtc || 0,
      statusBreakdown,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load stats', error: error.message });
  }
});

module.exports = router;