import express from 'express';
import { body, validationResult } from 'express-validator';
import Company from '../models/Company.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();

// Get all companies
router.get('/', async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      search, 
      industry, 
      size 
    } = req.query;

    const query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (industry) {
      query.industry = industry;
    }

    if (size) {
      query.size = size;
    }

    const skip = (page - 1) * limit;

    const companies = await Company.find(query)
      .limit(limit * 1)
      .skip(skip)
      .sort({ createdAt: -1 });

    const total = await Company.countDocuments(query);

    res.json({
      companies,
      pagination: {
        current: parseInt(page),
        pages: Math.ceil(total / limit),
        total
      }
    });
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Get single company
router.get('/:id', async (req, res) => {
  try {
    const company = await Company.findById(req.params.id)
      .populate('jobs')
      .populate('employees.user', 'firstName lastName');

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json({ company });
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Create company (authenticated users only)
router.post('/', auth, [
  body('name').trim().isLength({ min: 1 }).withMessage('Company name is required'),
  body('industry').trim().isLength({ min: 1 }).withMessage('Industry is required'),
  body('size').isIn(['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+']).withMessage('Invalid company size')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const company = new Company({
      ...req.body,
      employees: [{
        user: req.user.userId,
        role: 'admin'
      }]
    });

    await company.save();

    const populatedCompany = await Company.findById(company._id)
      .populate('employees.user', 'firstName lastName');

    res.status(201).json({
      message: 'Company created successfully',
      company: populatedCompany
    });
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Update company
router.put('/:id', auth, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if user is admin of this company
    const userEmployee = company.employees.find(
      emp => emp.user.toString() === req.user.userId && emp.role === 'admin'
    );

    if (!userEmployee) {
      return res.status(403).json({ message: 'Not authorized to update this company' });
    }

    const updatedCompany = await Company.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    res.json({
      message: 'Company updated successfully',
      company: updatedCompany
    });
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add employee to company
router.post('/:id/employees', auth, [
  body('userId').isMongoId().withMessage('Valid user ID is required'),
  body('role').isIn(['admin', 'recruiter', 'hr']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        message: 'Validation failed', 
        errors: errors.array() 
      });
    }

    const { userId, role } = req.body;
    const company = await Company.findById(req.params.id);

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    // Check if user is admin
    const userEmployee = company.employees.find(
      emp => emp.user.toString() === req.user.userId && emp.role === 'admin'
    );

    if (!userEmployee) {
      return res.status(403).json({ message: 'Not authorized to add employees' });
    }

    // Check if user is already an employee
    const existingEmployee = company.employees.find(
      emp => emp.user.toString() === userId
    );

    if (existingEmployee) {
      return res.status(400).json({ message: 'User is already an employee' });
    }

    company.employees.push({ user: userId, role });
    await company.save();

    const updatedCompany = await Company.findById(req.params.id)
      .populate('employees.user', 'firstName lastName email');

    res.json({
      message: 'Employee added successfully',
      company: updatedCompany
    });
  } catch (error) {
    console.error('Add employee error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;