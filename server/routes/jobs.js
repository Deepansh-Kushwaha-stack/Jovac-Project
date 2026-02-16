import express from 'express';
import { body, validationResult } from 'express-validator';
import Job from '../models/Job.js';
import Company from '../models/Company.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get all jobs with filtering and pagination
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      search,
      location,
      jobType,
      experienceLevel,
      skills,
      salaryMin,
      salaryMax,
      featured,
      sort = 'createdAt'
    } = req.query;

    const query = { status: 'Active' };

    // Build search query
    if (search) {
      query.$text = { $search: search };
    }

    if (location) {
      query.location = { $regex: location, $options: 'i' };
    }

    if (jobType) {
      query.jobType = jobType;
    }

    if (experienceLevel) {
      query.experienceLevel = experienceLevel;
    }

    if (skills) {
      const skillsArray = skills.split(',').map(skill => skill.trim());
      query.skills = { $in: skillsArray };
    }

    if (salaryMin || salaryMax) {
      query['salary.min'] = {};
      if (salaryMin) query['salary.min'].$gte = parseInt(salaryMin);
      if (salaryMax) query['salary.max'].$lte = parseInt(salaryMax);
    }

    if (featured === 'true') {
      query.featured = true;
    }

    const skip = (page - 1) * limit;
    const sortOrder = sort.startsWith('-') ? -1 : 1;
    const sortField = sort.replace('-', '');

    const jobs = await Job.find(query)
      .populate('company', 'name logo industry size')
      .populate('postedBy', 'firstName lastName')
      .limit(limit * 1)
      .skip(skip)
      .sort({ [sortField]: sortOrder });

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company')
      .populate('postedBy', 'firstName lastName')
      .populate({
        path: 'applications',
        populate: {
          path: 'candidate',
          select: 'firstName lastName email'
        }
      });

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Increment view count
    job.views += 1;
    await job.save();

    res.json({ job });
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create job (recruiters only)
router.post('/', auth, [
  body('title').trim().isLength({ min: 1 }).withMessage('Job title is required'),
  body('description').trim().isLength({ min: 1 }).withMessage('Job description is required'),
  body('location').trim().isLength({ min: 1 }).withMessage('Location is required'),
  body('jobType').isIn(['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship']).withMessage('Invalid job type'),
  body('experienceLevel').isIn(['Entry Level', 'Mid Level', 'Senior Level', 'Executive']).withMessage('Invalid experience level'),
  body('skills').isArray({ min: 1 }).withMessage('At least one skill is required'),
  body('company').isMongoId().withMessage('Valid company ID is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // Verify company exists and user has permission
    const company = await Company.findById(req.body.company);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const job = new Job({
      ...req.body,
      postedBy: req.user.userId
    });

    await job.save();

    // Add job to company
    company.jobs.push(job._id);
    await company.save();

    const populatedJob = await Job.findById(job._id)
      .populate('company', 'name logo')
      .populate('postedBy', 'firstName lastName');

    res.status(201).json({
      message: 'Job created successfully',
      job: populatedJob
    });
  } catch (error) {
    console.error('Create job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update job
router.put('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user owns this job
    if (job.postedBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).populate('company', 'name logo');

    res.json({
      message: 'Job updated successfully',
      job: updatedJob
    });
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Delete job
router.delete('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    // Check if user owns this job
    if (job.postedBy.toString() !== req.user.userId) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Job.findByIdAndDelete(req.params.id);

    // Remove job from company
    await Company.findByIdAndUpdate(
      job.company,
      { $pull: { jobs: job._id } }
    );

    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get jobs by recruiter
router.get('/recruiter/my-jobs', auth, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;

    const query = { postedBy: req.user.userId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const jobs = await Job.find(query)
      .populate('company', 'name logo')
      .limit(limit * 1)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Job.countDocuments(query);

    res.json({
      jobs,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get recruiter jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get featured jobs
router.get('/featured/list', async (req, res) => {
  try {
    const jobs = await Job.find({
      status: 'Active',
      featured: true
    })
      .populate('company', 'name logo industry')
      .limit(6)
      .sort({ createdAt: -1 });

    res.json({ jobs });
  } catch (error) {
    console.error('Get featured jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;