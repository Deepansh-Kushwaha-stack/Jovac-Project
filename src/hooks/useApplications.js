import { useState, useEffect } from 'react';
import { applicationsAPI } from '../services/api';

export const useApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({});

  const fetchApplications = async (params = {}) => {
    try {
      setLoading(true);
      const response = await applicationsAPI.getMyApplications(params);
      setApplications(response.data.applications);
      setPagination(response.data.pagination);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const applyForJob = async (applicationData) => {
    try {
      const response = await applicationsAPI.applyForJob(applicationData);
      await fetchApplications(); // Refresh the list
      return { success: true, data: response.data };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.message || 'Failed to apply for job' 
      };
    }
  };

  const withdrawApplication = async (id) => {
    try {
      await applicationsAPI.withdrawApplication(id);
      await fetchApplications(); // Refresh the list
      return { success: true };
    } catch (err) {
      return { 
        success: false, 
        error: err.response?.data?.message || 'Failed to withdraw application' 
      };
    }
  };

  return { 
    applications, 
    loading, 
    error, 
    pagination, 
    fetchApplications,
    applyForJob,
    withdrawApplication
  };
};