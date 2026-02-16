import { 
  collection, 
  doc, 
  setDoc,
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit,
  startAfter,
  serverTimestamp 
} from 'firebase/firestore';
import { 
  ref, 
  uploadBytes, 
  getDownloadURL, 
  deleteObject 
} from 'firebase/storage';
import { db, storage } from '../config/firebase';

// Generic Firestore operations
export const firestoreService = {
  // Create document
  create: async (collectionName, data) => {
    try {
      const docRef = await addDoc(collection(db, collectionName), {
        ...data,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: docRef.id, ...data };
    } catch (error) {
      console.error('Error creating document:', error);
      throw error;
    }
  },

  // Get document by ID
  getById: async (collectionName, id) => {
    try {
      const docRef = doc(db, collectionName, id);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() };
      } else {
        return null;
      }
    } catch (error) {
      console.error('Error getting document:', error);
      throw error;
    }
  },

  // Update document
  update: async (collectionName, id, data) => {
    try {
      const docRef = doc(db, collectionName, id);
      await updateDoc(docRef, {
        ...data,
        updatedAt: serverTimestamp()
      });
      return { id, ...data };
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  },

  // Delete document
  delete: async (collectionName, id) => {
    try {
      const docRef = doc(db, collectionName, id);
      await deleteDoc(docRef);
      return true;
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  },

  // Get all documents with optional filters
  getAll: async (collectionName, filters = [], orderByField = null, orderDirection = 'desc', limitCount = null) => {
    try {
      let q = collection(db, collectionName);
      
      // Apply filters
      filters.forEach(filter => {
        q = query(q, where(filter.field, filter.operator, filter.value));
      });
      
      // Apply ordering
      if (orderByField && filters.length === 0) {
        q = query(q, orderBy(orderByField, orderDirection));
      }
      
      // Apply limit
      if (limitCount) {
        q = query(q, limit(limitCount));
      }
      
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort on client side if we have filters and orderBy field
      if (orderByField && filters.length > 0) {
        docs.sort((a, b) => {
          const aValue = a[orderByField];
          const bValue = b[orderByField];
          
          // Handle Firestore timestamps
          const aTime = aValue?.toDate ? aValue.toDate() : new Date(aValue || 0);
          const bTime = bValue?.toDate ? bValue.toDate() : new Date(bValue || 0);
          
          return orderDirection === 'desc' ? bTime - aTime : aTime - bTime;
        });
      }
      
      return docs;
    } catch (error) {
      console.error('Error getting documents:', error);
      throw error;
    }
  },

  // Paginated query
  getPaginated: async (collectionName, pageSize = 10, lastDoc = null, filters = [], orderByField = 'createdAt') => {
    try {
      let q = collection(db, collectionName);
      
      // Apply filters
      filters.forEach(filter => {
        q = query(q, where(filter.field, filter.operator, filter.value));
      });
      
      // Apply ordering
      q = query(q, orderBy(orderByField, 'desc'));
      
      // Apply pagination
      if (lastDoc) {
        q = query(q, startAfter(lastDoc));
      }
      
      q = query(q, limit(pageSize));
      
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      return {
        docs,
        lastDoc: querySnapshot.docs[querySnapshot.docs.length - 1],
        hasMore: querySnapshot.docs.length === pageSize
      };
    } catch (error) {
      console.error('Error getting paginated documents:', error);
      throw error;
    }
  }
};

// Storage operations
export const storageService = {
  // Upload file
  uploadFile: async (file, path) => {
    try {
      const storageRef = ref(storage, path);
      const snapshot = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(snapshot.ref);
      return downloadURL;
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  },

  // Delete file
  deleteFile: async (path) => {
    try {
      const storageRef = ref(storage, path);
      await deleteObject(storageRef);
      return true;
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }
};

// Specific service functions for different collections
export const userService = {
  createUser: async (uid, userData) => {
    try {
      const userRef = doc(db, 'users', uid);
      await setDoc(userRef, {
        ...userData,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return { id: uid, ...userData };
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  },
  getUserById: (id) => firestoreService.getById('users', id),
  updateUser: async (id, userData) => {
    try {
      const userRef = doc(db, 'users', id);
      await updateDoc(userRef, {
        ...userData,
        updatedAt: serverTimestamp()
      });
      return { id, ...userData };
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  },
  deleteUser: (id) => firestoreService.delete('users', id),
  getUserByEmail: async (email) => {
    const users = await firestoreService.getAll('users', [
      { field: 'email', operator: '==', value: email }
    ]);
    return users.length > 0 ? users[0] : null;
  }
};

export const jobService = {
  createJob: (jobData) => firestoreService.create('jobs', jobData),
  getJobById: (id) => firestoreService.getById('jobs', id),
  updateJob: (id, jobData) => firestoreService.update('jobs', id, jobData),
  deleteJob: (id) => firestoreService.delete('jobs', id),
  getAllJobs: (filters = []) => firestoreService.getAll('jobs', [
    { field: 'status', operator: '==', value: 'Active' },
    ...filters
  ]),
  getJobsByCompany: (companyId) => firestoreService.getAll('jobs', [
    { field: 'companyId', operator: '==', value: companyId }
  ]),
  getJobsByRecruiter: (recruiterId) => firestoreService.getAll('jobs', [
    { field: 'postedBy', operator: '==', value: recruiterId }
  ]),
  getFeaturedJobs: () => firestoreService.getAll('jobs', [
    { field: 'featured', operator: '==', value: true },
    { field: 'status', operator: '==', value: 'Active' }
  ]),
  getFeaturedJobsLimited: async () => {
    try {
      // Get featured jobs without ordering to avoid composite index requirement
      let q = collection(db, 'jobs');
      
      // Apply filters
      q = query(q, where('featured', '==', true));
      q = query(q, where('status', '==', 'Active'));
      
      const querySnapshot = await getDocs(q);
      const allFeaturedJobs = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Sort by createdAt and limit to 6 on the client side
      return allFeaturedJobs
        .sort((a, b) => {
          const aTime = a.createdAt?.toDate?.() || new Date(a.createdAt) || new Date(0);
          const bTime = b.createdAt?.toDate?.() || new Date(b.createdAt) || new Date(0);
          return bTime - aTime;
        })
        .slice(0, 6);
    } catch (error) {
      console.error('Error getting featured jobs:', error);
      throw error;
    }
  },
  searchJobs: async (searchParams) => {
    let filters = [
      { field: 'status', operator: '==', value: 'Active' }
    ];
    
    if (searchParams.location) {
      filters.push({ field: 'location', operator: '==', value: searchParams.location });
    }
    
    if (searchParams.jobType) {
      filters.push({ field: 'jobType', operator: '==', value: searchParams.jobType });
    }
    
    if (searchParams.experienceLevel) {
      filters.push({ field: 'experienceLevel', operator: '==', value: searchParams.experienceLevel });
    }
    
    return firestoreService.getAll('jobs', filters);
  }
};

export const applicationService = {
  createApplication: (applicationData) => firestoreService.create('applications', applicationData),
  getApplicationById: (id) => firestoreService.getById('applications', id),
  updateApplication: (id, applicationData) => firestoreService.update('applications', id, applicationData),
  deleteApplication: (id) => firestoreService.delete('applications', id),
  getApplicationsByUser: (userId) => firestoreService.getAll('applications', [
    { field: 'candidateId', operator: '==', value: userId }
  ]),
  getApplicationsByJob: (jobId) => firestoreService.getAll('applications', [
    { field: 'jobId', operator: '==', value: jobId }
  ]),
  checkExistingApplication: async (jobId, candidateId) => {
    const applications = await firestoreService.getAll('applications', [
      { field: 'jobId', operator: '==', value: jobId },
      { field: 'candidateId', operator: '==', value: candidateId }
    ]);
    return applications.length > 0 ? applications[0] : null;
  }
};

export const companyService = {
  createCompany: (companyData) => firestoreService.create('companies', companyData),
  getCompanyById: (id) => firestoreService.getById('companies', id),
  updateCompany: (id, companyData) => firestoreService.update('companies', id, companyData),
  deleteCompany: (id) => firestoreService.delete('companies', id),
  getAllCompanies: (filters = []) => firestoreService.getAll('companies', filters),
  searchCompanies: async (searchParams) => {
    let filters = [
      { field: 'isActive', operator: '==', value: true }
    ];
    
    if (searchParams.industry) {
      filters.push({ field: 'industry', operator: '==', value: searchParams.industry });
    }
    
    if (searchParams.size) {
      filters.push({ field: 'size', operator: '==', value: searchParams.size });
    }
    
    return firestoreService.getAll('companies', filters);
  }
};