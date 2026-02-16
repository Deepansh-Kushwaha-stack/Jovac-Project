import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { jobService } from '../services/firebaseService';
import {
  Briefcase,
  MapPin,
  DollarSign,
  Users,
  Building,
  FileText,
  Plus,
  X,
  Save,
  ArrowLeft
} from 'lucide-react';
import Footer from '../components/Footer';

const PostJobPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    requirements: [''],
    responsibilities: [''],
    skills: [''],
    location: '',
    jobType: 'Full-time',
    workMode: 'On-site',
    experienceLevel: 'Mid Level',
    category: '',
    department: '',
    salary: {
      min: '',
      max: '',
      currency: 'USD',
      period: 'yearly'
    },
    benefits: [''],
    applicationDeadline: '',
    urgent: false,
    featured: false,
    tags: ['']
  });

  const jobTypes = ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'];
  const workModes = ['Remote', 'On-site', 'Hybrid'];
  const experienceLevels = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];
  const categories = [
    'Technology', 'Marketing', 'Sales', 'Design', 'Finance', 'Human Resources',
    'Operations', 'Customer Service', 'Engineering', 'Product Management',
    'Data Science', 'Healthcare', 'Education', 'Legal', 'Consulting'
  ];

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: type === 'checkbox' ? checked : value
        }
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleArrayChange = (field, index, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].map((item, i) => i === index ? value : item)
    }));
  };

  const addArrayItem = (field) => {
    setFormData(prev => ({
      ...prev,
      [field]: [...prev[field], '']
    }));
  };

  const removeArrayItem = (field, index) => {
    if (formData[field].length > 1) {
      setFormData(prev => ({
        ...prev,
        [field]: prev[field].filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Validate required fields
      if (!formData.title || !formData.company || !formData.description || !formData.location || !formData.category) {
        throw new Error('Please fill in all required fields');
      }

      // Filter out empty array items
      const cleanedData = {
        ...formData,
        requirements: formData.requirements.filter(item => item.trim() !== ''),
        responsibilities: formData.responsibilities.filter(item => item.trim() !== ''),
        skills: formData.skills.filter(item => item.trim() !== ''),
        benefits: formData.benefits.filter(item => item.trim() !== ''),
        tags: formData.tags.filter(item => item.trim() !== ''),
        postedBy: user.uid,
        companyId: user.uid, // For now, using user ID as company ID
        status: 'Active',
        views: 0,
        applications: []
      };

      // Convert salary to numbers
      if (cleanedData.salary.min) {
        cleanedData.salary.min = parseInt(cleanedData.salary.min);
      }
      if (cleanedData.salary.max) {
        cleanedData.salary.max = parseInt(cleanedData.salary.max);
      }

      const result = await jobService.createJob(cleanedData);
      setSuccess('Job posted successfully!');

      // Redirect to recruiter dashboard after 2 seconds
      setTimeout(() => {
        navigate('/jobs');
      }, 2000);

    } catch (err) {
      setError(err.message || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-20 bg-gradient-to-br from-amber-50 to-stone-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <button
              onClick={() => navigate('/recruiter')}
              className="flex items-center text-stone-600 hover:text-stone-800 mb-4 transition-colors duration-200"
            >
              <ArrowLeft className="h-5 w-5 mr-2" />
              Back to Dashboard
            </button>
            <h1 className="text-4xl font-bold text-stone-800">
              POST A NEW
              <span className="block text-yellow-600">JOB</span>
            </h1>
            <p className="text-stone-600 mt-2">Fill in the details to create a compelling job posting</p>
          </div>
        </div>

        {/* Success/Error Messages */}
        {success && (
          <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg mb-6">
            {success}
          </div>
        )}
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {/* Job Posting Form */}
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center mb-6">
              <Briefcase className="h-6 w-6 text-yellow-500 mr-3" />
              <h2 className="text-2xl font-bold text-stone-800">Basic Information</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Job Title *
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  placeholder="e.g. Senior Frontend Developer"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Company Name *
                </label>
                <input
                  type="text"
                  name="company"
                  value={formData.company}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  placeholder="e.g. TechCorp Solutions"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Category *
                </label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  required
                >
                  <option value="">Select Category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Department
                </label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  placeholder="e.g. Engineering"
                />
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-sm font-medium text-stone-700 mb-2">
                Job Description *
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={6}
                className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300 resize-none"
                placeholder="Describe the role, what the candidate will be doing, and what makes this opportunity exciting..."
                required
              />
            </div>
          </div>

          {/* Job Details */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center mb-6">
              <MapPin className="h-6 w-6 text-yellow-500 mr-3" />
              <h2 className="text-2xl font-bold text-stone-800">Job Details</h2>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Location *
                </label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  placeholder="e.g. San Francisco, CA"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Job Type
                </label>
                <select
                  name="jobType"
                  value={formData.jobType}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                >
                  {jobTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Work Mode
                </label>
                <select
                  name="workMode"
                  value={formData.workMode}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                >
                  {workModes.map(mode => (
                    <option key={mode} value={mode}>{mode}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Experience Level
                </label>
                <select
                  name="experienceLevel"
                  value={formData.experienceLevel}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                >
                  {experienceLevels.map(level => (
                    <option key={level} value={level}>{level}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Application Deadline
                </label>
                <input
                  type="date"
                  name="applicationDeadline"
                  value={formData.applicationDeadline}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                />
              </div>
            </div>
          </div>

          {/* Salary Information */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center mb-6">
              <DollarSign className="h-6 w-6 text-yellow-500 mr-3" />
              <h2 className="text-2xl font-bold text-stone-800">Salary Information</h2>
            </div>

            <div className="grid md:grid-cols-4 gap-6">
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Minimum Salary
                </label>
                <input
                  type="number"
                  name="salary.min"
                  value={formData.salary.min}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  placeholder="50000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Maximum Salary
                </label>
                <input
                  type="number"
                  name="salary.max"
                  value={formData.salary.max}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                  placeholder="80000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Currency
                </label>
                <select
                  name="salary.currency"
                  value={formData.salary.currency}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                >
                  <option value="USD">USD</option>
                  <option value="EUR">EUR</option>
                  <option value="GBP">GBP</option>
                  <option value="INR">INR</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-stone-700 mb-2">
                  Period
                </label>
                <select
                  name="salary.period"
                  value={formData.salary.period}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                >
                  <option value="yearly">Yearly</option>
                  <option value="monthly">Monthly</option>
                  <option value="hourly">Hourly</option>
                </select>
              </div>
            </div>
          </div>

          {/* Requirements & Responsibilities */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center mb-6">
              <FileText className="h-6 w-6 text-yellow-500 mr-3" />
              <h2 className="text-2xl font-bold text-stone-800">Requirements & Responsibilities</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Requirements */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                  Requirements
                </label>
                {formData.requirements.map((requirement, index) => (
                  <div key={index} className="flex items-center mb-3">
                    <input
                      type="text"
                      value={requirement}
                      onChange={(e) => handleArrayChange('requirements', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                      placeholder="e.g. 3+ years of React experience"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('requirements', index)}
                      className="ml-2 p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('requirements')}
                  className="flex items-center text-yellow-600 hover:text-yellow-700 font-medium transition-colors duration-200"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Requirement
                </button>
              </div>

              {/* Responsibilities */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                  Responsibilities
                </label>
                {formData.responsibilities.map((responsibility, index) => (
                  <div key={index} className="flex items-center mb-3">
                    <input
                      type="text"
                      value={responsibility}
                      onChange={(e) => handleArrayChange('responsibilities', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                      placeholder="e.g. Develop user-facing features"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('responsibilities', index)}
                      className="ml-2 p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('responsibilities')}
                  className="flex items-center text-yellow-600 hover:text-yellow-700 font-medium transition-colors duration-200"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Responsibility
                </button>
              </div>
            </div>
          </div>

          {/* Skills & Benefits */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center mb-6">
              <Users className="h-6 w-6 text-yellow-500 mr-3" />
              <h2 className="text-2xl font-bold text-stone-800">Skills & Benefits</h2>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {/* Skills */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                  Required Skills
                </label>
                {formData.skills.map((skill, index) => (
                  <div key={index} className="flex items-center mb-3">
                    <input
                      type="text"
                      value={skill}
                      onChange={(e) => handleArrayChange('skills', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                      placeholder="e.g. React, TypeScript"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('skills', index)}
                      className="ml-2 p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('skills')}
                  className="flex items-center text-yellow-600 hover:text-yellow-700 font-medium transition-colors duration-200"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Skill
                </button>
              </div>

              {/* Benefits */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                  Benefits
                </label>
                {formData.benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center mb-3">
                    <input
                      type="text"
                      value={benefit}
                      onChange={(e) => handleArrayChange('benefits', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                      placeholder="e.g. Health insurance, Remote work"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('benefits', index)}
                      className="ml-2 p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('benefits')}
                  className="flex items-center text-yellow-600 hover:text-yellow-700 font-medium transition-colors duration-200"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Benefit
                </button>
              </div>
            </div>
          </div>

          {/* Tags & Options */}
          <div className="bg-white rounded-2xl shadow-lg p-8 border border-stone-200">
            <div className="flex items-center mb-6">
              <Building className="h-6 w-6 text-yellow-500 mr-3" />
              <h2 className="text-2xl font-bold text-stone-800">Additional Options</h2>
            </div>

            <div className="space-y-6">
              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-stone-700 mb-3">
                  Tags (for better searchability)
                </label>
                {formData.tags.map((tag, index) => (
                  <div key={index} className="flex items-center mb-3">
                    <input
                      type="text"
                      value={tag}
                      onChange={(e) => handleArrayChange('tags', index, e.target.value)}
                      className="flex-1 px-4 py-2 border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 transition-all duration-300"
                      placeholder="e.g. startup, tech, remote-friendly"
                    />
                    <button
                      type="button"
                      onClick={() => removeArrayItem('tags', index)}
                      className="ml-2 p-2 text-red-500 hover:text-red-700 transition-colors duration-200"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => addArrayItem('tags')}
                  className="flex items-center text-yellow-600 hover:text-yellow-700 font-medium transition-colors duration-200"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Tag
                </button>
              </div>

              {/* Checkboxes */}
              <div className="flex space-x-8">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="urgent"
                    checked={formData.urgent}
                    onChange={handleInputChange}
                    className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500 focus:ring-2"
                  />
                  <span className="ml-2 text-stone-700">Urgent Hiring</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="featured"
                    checked={formData.featured}
                    onChange={handleInputChange}
                    className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500 focus:ring-2"
                  />
                  <span className="ml-2 text-stone-700">Featured Job</span>
                </label>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => navigate('/recruiter')}
              className="px-8 py-3 border border-stone-300 text-stone-600 rounded-lg hover:border-stone-400 hover:text-stone-800 transition-all duration-300 font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="group relative px-8 py-3 bg-gradient-to-r from-yellow-400 to-amber-400 hover:from-yellow-300 hover:to-amber-300 text-stone-800 rounded-lg font-semibold transition-all duration-300 hover:shadow-xl hover:scale-105 flex items-center disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-stone-800 mr-2"></div>
                  Posting Job...
                </>
              ) : (
                <>
                  <Save className="mr-2 h-5 w-5" />
                  Post Job
                </>
              )}
              <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/30 to-amber-400/30 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default PostJobPage;