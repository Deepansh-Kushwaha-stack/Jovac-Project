import React from 'react';
import { MapPin, Clock, DollarSign, ArrowRight, Bookmark } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useFeaturedJobs } from '../hooks/useJobs';
import { useAuth } from '../context/AuthContext';
import { applicationService } from '../services/firebaseService';

const FeaturedJobs = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { jobs, loading, error } = useFeaturedJobs();

  const handleNavigation = (path) => {
    navigate(path);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  const handleApply = async (job) => {
    if (!user) {
      alert('Please login to apply for jobs');
      navigate('/login');
      return;
    }

    if (user.userType === 'recruiter') {
      alert('Recruiters cannot apply for jobs');
      return;
    }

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
        coverLetter: '',
        resume: user.resume || ''
      };

      await applicationService.createApplication(applicationData);
      alert('Application submitted successfully!');
    } catch (error) {
      console.error('Error applying for job:', error);
      alert('Failed to submit application. Please try again.');
    }
  };

  const formatSalary = (job) => {
    if (job.salary?.min && job.salary?.max) {
      return `${job.salary.currency} ${job.salary.min.toLocaleString()} - ${job.salary.max.toLocaleString()}`;
    }
    return 'Competitive salary';
  };

  const formatPostedDate = (createdAt) => {
    if (!createdAt) return 'Recently posted';
    
    const date = createdAt.toDate ? createdAt.toDate() : new Date(createdAt);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    return `${Math.ceil(diffDays / 7)} weeks ago`;
  };

  return (
    <section className="py-20 bg-gradient-to-br from-amber-50 to-stone-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-stone-800 mb-6 animate-slideInDown">
            FEATURED
            <span className="block text-yellow-600 gradient-text">OPPORTUNITIES</span>
          </h2>
          <p className="text-xl text-stone-600 max-w-3xl mx-auto animate-slideInUp" style={{ animationDelay: '0.3s' }}>
            Discover hand-picked job opportunities from top companies across various industries
          </p>
        </div>

        {loading && (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-400 mx-auto"></div>
            <p className="text-stone-600 mt-4">Loading featured jobs...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-12">
            <p className="text-red-600">{error}</p>
          </div>
        )}

        {!loading && !error && jobs.length === 0 && (
          <div className="text-center py-12">
            <p className="text-stone-600">No featured jobs available at the moment.</p>
          </div>
        )}

        {!loading && !error && jobs.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {jobs.map((job, index) => (
            <div
              key={job.id}
              className="group bg-white rounded-2xl shadow-lg hover:shadow-4xl transition-all duration-300 hover:scale-105 border border-stone-200 overflow-hidden card-hover animate-slideInUp shadow-glow hover:shadow-glow-xl"
              style={{ animationDelay: `${0.6 + index * 0.1}s` }}
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-3xl animate-float" style={{ animationDelay: `${index * 0.2}s` }}>{job.logo || '💼'}</div>
                    <div>
                      <h3 className="text-xl font-bold text-stone-800 group-hover:text-yellow-600 transition-colors duration-300">
                        {job.title}
                      </h3>
                      <p className="text-stone-600 font-medium">{job.company}</p>
                    </div>
                  </div>
                  <button className="text-stone-400 hover:text-yellow-500 transition-colors duration-300 hover:scale-110 transform">
                    <Bookmark className="h-5 w-5" />
                  </button>
                </div>

                <div className="space-y-3 mb-4">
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

                <p className="text-stone-600 text-sm mb-4 line-clamp-2">
                  {job.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-4">
                  {job.skills?.slice(0, 3).map((skill, skillIndex) => (
                    <span
                      key={skillIndex}
                      className="px-3 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded-full hover:bg-yellow-200 transition-colors duration-300 hover:scale-105 transform"
                    >
                      {skill}
                    </span>
                  ))}
                  {job.skills?.length > 3 && (
                    <span className="px-3 py-1 bg-stone-100 text-stone-600 text-xs font-medium rounded-full">
                      +{job.skills.length - 3} more
                    </span>
                  )}
                </div>

                <button 
                  onClick={() => handleApply(job)}
                  className="w-full bg-stone-800 hover:bg-stone-700 text-white py-3 px-4 rounded-lg font-semibold transition-all duration-300 hover:shadow-lg flex items-center justify-center group btn-animate hover:shadow-glow"
                >
                  Apply Now
                  <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                </button>
              </div>
            </div>
          ))}
          </div>
        )}

        <div className="text-center animate-scaleIn" style={{ animationDelay: '1.8s' }}>
          <button
            onClick={() => handleNavigation('/jobs')}
            className="inline-flex items-center bg-yellow-500 hover:bg-yellow-400 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 hover:shadow-lg hover:scale-105 btn-animate shadow-glow hover:shadow-glow-xl"
          >
            View All Jobs
            <ArrowRight className="ml-2 h-5 w-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default FeaturedJobs;