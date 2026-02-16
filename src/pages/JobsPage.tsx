import React, { useState } from 'react';
import { Search, MapPin, Filter, Bookmark, Clock, DollarSign, Building } from 'lucide-react';
import Footer from '../components/Footer';
import { useJobs } from '../hooks/useJobs';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../services/firebaseService';

const JobsPage = () => {
  const { user } = useAuth();
  const { jobs, loading, error, refetch } = useJobs();
  const [filters, setFilters] = useState({
    jobType: '',
    location: '',
    salaryRange: '',
    experience: ''
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [applyingJobs, setApplyingJobs] = useState(new Set());


  const jobTypes = ['Full-time', 'Part-time', 'Internship', 'Freelance', 'Contract'];
  const salaryRanges = ['$0-50k', '$50k-100k', '$100k-150k', '$150k+'];

  const handleSearch = () => {
    // Implement search functionality
    refetch({ search: searchTerm, ...filters });
  };

  const handleApply = async (job) => {
    if (!user) {
      alert('Please login to apply for jobs');
      return;
    }

    if (user.userType === 'recruiter') {
      alert('Recruiters cannot apply for jobs');
      return;
    }

    setApplyingJobs(prev => new Set([...prev, job.id]));

    try {
      // Check if already applied
      const existingApplication = await applicationService.checkExistingApplication(job.id, user.uid);
      
      if (existingApplication) {
        alert('You have already applied for this job');
        return;
      }

      // Create application
      const applicationData = {
        jobId: job.id,
        candidateId: user.uid,
        status: 'Applied',
        coverLetter: '', // Could add a modal for cover letter
        resume: user.resume || ''
      };

      await applicationService.createApplication(applicationData);
      alert('Application submitted successfully!');
    } catch (error) {
      console.error('Error applying for job:', error);
      alert('Failed to submit application. Please try again.');
    } finally {
      setApplyingJobs(prev => {
        const newSet = new Set(prev);
        newSet.delete(job.id);
        return newSet;
      });
    }
  };

  const formatSalary = (job) => {
    if (job.salary?.min && job.salary?.max) {
      return `${job.salary.currency} ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()} ${job.salary.period}`;
    }
    return 'Salary not specified';
  };

  const formatPostedDate = (createdAt) => {
    if (!createdAt) return 'Recently posted';
    
    const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };
  return (
    <div className="min-h-screen pt-20">
      {/* Header */}
      <section className="py-16 bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-4">
              FIND YOUR
              <span className="block text-yellow-400">PERFECT JOB</span>
            </h1>
            <p className="text-xl text-gray-300">
              Discover opportunities that match your skills and aspirations
            </p>
          </div>

          {/* Search Bar */}
          <div className="max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-6 shadow-2xl border border-white/20">
              <div className="grid md:grid-cols-3 gap-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Job title or keyword"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    placeholder="Location"
                    value={filters.location}
                    onChange={(e) => setFilters({...filters, location: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400"
                  />
                </div>
                <button 
                  onClick={handleSearch}
                  className="bg-yellow-400 hover:bg-yellow-300 text-stone-800 py-3 px-6 rounded-lg font-semibold transition-all duration-300 hover:shadow-lg"
                >
                  Search Jobs
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Jobs Section */}
      <section className="py-16 bg-gradient-to-br from-amber-50 to-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-8">
            {/* Filters Sidebar */}
            <div className="lg:w-1/4">
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <div className="flex items-center mb-6">
                  <Filter className="h-5 w-5 text-stone-600 mr-2" />
                  <h3 className="text-lg font-semibold text-stone-800">Filters</h3>
                </div>

                <div className="space-y-6">
                  {/* Job Type */}
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">Job Type</label>
                    {jobTypes.map((type) => (
                      <label key={type} className="flex items-center mb-2">
                        <input
                          type="checkbox"
                          checked={filters.jobType === type}
                          onChange={(e) => setFilters({...filters, jobType: e.target.checked ? type : ''})}
                          className="rounded border-gray-300 text-yellow-500 focus:ring-yellow-500"
                        />
                        <span className="ml-2 text-stone-600">{type}</span>
                      </label>
                    ))}
                  </div>

                  {/* Salary Range */}
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">Salary Range</label>
                    {salaryRanges.map((range) => (
                      <label key={range} className="flex items-center mb-2">
                        <input
                          type="radio"
                          name="salary"
                          checked={filters.salaryRange === range}
                          onChange={(e) => setFilters({...filters, salaryRange: e.target.checked ? range : ''})}
                          className="text-yellow-500 focus:ring-yellow-500"
                        />
                        <span className="ml-2 text-stone-600">{range}</span>
                      </label>
                    ))}
                  </div>

                  {/* Experience Level */}
                  <div>
                    <label className="block text-sm font-medium text-stone-700 mb-3">Experience</label>
                    <select 
                      value={filters.experience}
                      onChange={(e) => setFilters({...filters, experience: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500"
                    >
                      <option>Any Experience</option>
                      <option>Entry Level</option>
                      <option>Mid Level</option>
                      <option>Senior Level</option>
                      <option>Executive</option>
                    </select>
                  </div>
                </div>
              </div>
            </div>

            {/* Job Listings */}
            <div className="lg:w-3/4">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-stone-800">
                  {loading ? 'Loading...' : `${jobs.length} Jobs Found`}
                </h2>
                <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-500">
                  <option>Sort by: Relevance</option>
                  <option>Date Posted</option>
                  <option>Salary: High to Low</option>
                  <option>Salary: Low to High</option>
                </select>
              </div>

              {/* Loading State */}
              {loading && (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
                  <p className="text-stone-600 mt-4">Loading jobs...</p>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="text-center py-12">
                  <p className="text-red-600">{error}</p>
                  <button 
                    onClick={() => refetch()}
                    className="mt-4 bg-yellow-400 hover:bg-yellow-300 text-stone-800 px-6 py-2 rounded-lg font-semibold"
                  >
                    Try Again
                  </button>
                </div>
              )}
              {/* Jobs List */}
              {!loading && !error && (
                <div className="space-y-6">
                {jobs.map((job) => (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] border border-stone-200 p-6"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div className="text-4xl">{job.logo || '💼'}</div>
                        <div>
                          <h3 className="text-xl font-bold text-stone-800 hover:text-yellow-600 cursor-pointer transition-colors duration-300">
                            {job.title}
                          </h3>
                          <div className="flex items-center text-stone-600 mt-1">
                            <Building className="h-4 w-4 mr-2" />
                            <span className="font-medium">{job.company}</span>
                          </div>
                        </div>
                      </div>
                      <button className="text-stone-400 hover:text-yellow-500 transition-colors duration-300">
                        <Bookmark className="h-6 w-6" />
                      </button>
                    </div>

                    <div className="grid md:grid-cols-3 gap-4 mb-4">
                      <div className="flex items-center text-stone-600">
                        <MapPin className="h-4 w-4 mr-2" />
                        <span className="text-sm">{job.location}</span>
                      </div>
                      <div className="flex items-center text-stone-600">
                        <Clock className="h-4 w-4 mr-2" />
                        <span className="text-sm">{job.jobType} • {formatPostedDate(job.createdAt)}</span>
                      </div>
                      <div className="flex items-center text-stone-600">
                        <DollarSign className="h-4 w-4 mr-2" />
                        <span className="text-sm font-semibold">{formatSalary(job)}</span>
                      </div>
                    </div>

                    <p className="text-stone-600 mb-4">{job.description}</p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      {job.skills.map((skill, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 bg-yellow-100 text-yellow-800 text-sm font-medium rounded-full"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    <div className="flex gap-3">
                      <button 
                        onClick={() => handleApply(job)}
                        disabled={applyingJobs.has(job.id) || !user || user.userType === 'recruiter'}
                        className="flex-1 bg-stone-800 hover:bg-stone-700 text-white py-3 px-6 rounded-lg font-semibold transition-all duration-300 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {applyingJobs.has(job.id) ? 'Applying...' : 'Apply Now'}
                      </button>
                      <button className="px-6 py-3 border border-stone-300 text-stone-600 hover:text-stone-800 hover:border-stone-400 rounded-lg font-semibold transition-all duration-300">
                        View Details
                      </button>
                    </div>
                  </div>
                ))}
                </div>
              )}

              {/* Pagination */}
              {!loading && !error && jobs.length > 0 && (
                <div className="flex justify-center mt-12">
                <div className="flex space-x-2">
                  <button className="px-4 py-2 border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors duration-200">
                    Previous
                  </button>
                  <button className="px-4 py-2 bg-yellow-400 text-stone-800 rounded-lg font-semibold">
                    1
                  </button>
                  <button className="px-4 py-2 border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors duration-200">
                    2
                  </button>
                  <button className="px-4 py-2 border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors duration-200">
                    3
                  </button>
                  <button className="px-4 py-2 border border-stone-300 rounded-lg hover:bg-stone-50 transition-colors duration-200">
                    Next
                  </button>
                </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default JobsPage;