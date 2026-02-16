import { useState, useEffect } from 'react';
import { jobService } from '../services/firebaseService';

export const useJobs = (initialFilters = {}) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState(initialFilters);

  const fetchJobs = async (searchParams = {}) => {
    try {
      setLoading(true);
      const jobsData = await jobService.getAllJobs();
      setJobs(jobsData);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [filters]);

  const refetch = (newFilters = {}) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  };

  return { jobs, loading, error, refetch, filters, setFilters };
};

export const useFeaturedJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchFeaturedJobs = async () => {
      try {
        const jobsData = await jobService.getFeaturedJobsLimited();
        setJobs(jobsData);
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to fetch featured jobs');
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedJobs();
  }, []);

  return { jobs, loading, error };
};