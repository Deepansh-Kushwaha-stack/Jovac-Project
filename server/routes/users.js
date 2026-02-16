import express from 'express';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('firstName').optional().trim().isLength({ min: 1 }).withMessage('First name cannot be empty'),
  body('lastName').optional().trim().isLength({ min: 1 }).withMessage('Last name cannot be empty'),
  body('phone').optional().trim(),
  body('location').optional().trim(),
  body('title').optional().trim(),
  body('bio').optional().trim().isLength({ max: 1000 }).withMessage('Bio cannot exceed 1000 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const updates = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile updated successfully',
      success: true,
      user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add/Update skills
router.put('/skills', auth, [
  body('skills').isArray().withMessage('Skills must be an array'),
  body('skills.*').trim().isLength({ min: 1 }).withMessage('Each skill must be non-empty')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { skills } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: { skills } },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Skills updated successfully',
      success: true,
      user
    });
  } catch (error) {
    console.error('Update skills error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add experience
router.post('/experience', auth, [
  body('company').trim().isLength({ min: 1 }).withMessage('Company is required'),
  body('position').trim().isLength({ min: 1 }).withMessage('Position is required'),
  body('duration').trim().isLength({ min: 1 }).withMessage('Duration is required'),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const experience = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $push: { experience } },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Experience added successfully',
      user
    });
  } catch (error) {
    console.error('Add experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update experience
router.put('/experience/:experienceId', auth, async (req, res) => {
  try {
    const { experienceId } = req.params;
    const updates = req.body;

    const user = await User.findOneAndUpdate(
      {
        _id: req.user.userId,
        'experience._id': experienceId
      },
      {
        $set: {
          'experience.$.company': updates.company,
          'experience.$.position': updates.position,
          'experience.$.duration': updates.duration,
          'experience.$.description': updates.description
        }
      },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User or experience not found' });
    }

    res.json({
      message: 'Experience updated successfully',
      user
    });
  } catch (error) {
    console.error('Update experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete experience
router.delete('/experience/:experienceId', auth, async (req, res) => {
  try {
    const { experienceId } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $pull: { experience: { _id: experienceId } } },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Experience deleted successfully',
      user
    });
  } catch (error) {
    console.error('Delete experience error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add education
router.post('/education', auth, [
  body('school').trim().isLength({ min: 1 }).withMessage('School is required'),
  body('degree').trim().isLength({ min: 1 }).withMessage('Degree is required'),
  body('year').trim().isLength({ min: 1 }).withMessage('Year is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const education = req.body;
    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $push: { education } },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Education added successfully',
      user
    });
  } catch (error) {
    console.error('Add education error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload profile picture
router.post('/upload/profile-picture', auth, upload.single('profilePicture'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: { profilePicture: req.file.path } },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Profile picture uploaded successfully',
      profilePicture: user.profilePicture,
      user
    });
  } catch (error) {
    console.error('Upload profile picture error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Upload resume
router.post('/upload/resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const user = await User.findByIdAndUpdate(
      req.user.userId,
      { $set: { resume: req.file.path } },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      message: 'Resume uploaded successfully',
      resume: user.resume,
      user
    });
  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Search users (for recruiters)
router.get('/search', auth, async (req, res) => {
  try {
    const {
      skills,
      location,
      experience,
      page = 1,
      limit = 10,
      userType = 'candidate'
    } = req.query;

    const query = { userType, isActive: true };

    // Build search query
    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      query.skills = { $in: skillsArray };
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .select('-password -emailVerificationToken -passwordResetToken')
      .limit(limit * 1)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: page,
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;