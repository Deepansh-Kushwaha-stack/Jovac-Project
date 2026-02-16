import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  updateProfile
} from 'firebase/auth';
import { auth } from '../config/firebase';
import { userService } from '../services/firebaseService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Get additional user data from Firestore
        try {
          const userData = await userService.getUserById(firebaseUser.uid);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL,
            ...userData
          });
        } catch (error) {
          console.error('Error fetching user data:', error);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    // Check for redirect result on app load
    const checkRedirectResult = async () => {
      try {
        const result = await getRedirectResult(auth);
        if (result) {
          // Handle redirect result same as popup result
          let userData = await userService.getUserById(result.user.uid);

          if (!userData) {
            const newUserData = {
              firstName: result.user.displayName?.split(' ')[0] || '',
              lastName: result.user.displayName?.split(' ').slice(1).join(' ') || '',
              email: result.user.email,
              userType: 'candidate',
              profilePicture: result.user.photoURL || '',
              skills: [],
              experience: [],
              education: []
            };

            await userService.createUser(newUserData);
            userData = newUserData;
          }
        }
      } catch (error) {
        console.error('Redirect result error:', error);
      }
    };

    checkRedirectResult();
    return () => unsubscribe();
  }, []);

  const login = async (credentials) => {
    try {
      const { email, password } = credentials;
      const userCredential = await signInWithEmailAndPassword(auth, email, password);

      // Get additional user data from Firestore
      const userData = await userService.getUserById(userCredential.user.uid);

      const user = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName,
        photoURL: userCredential.user.photoURL,
        ...userData
      };

      setUser(user);
      return { success: true, data: { user } };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        error: error.message || 'Login failed'
      };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const provider = new GoogleAuthProvider();

      try {
        // Try popup first
        const userCredential = await signInWithPopup(auth, provider);

        // Check if user exists in Firestore, if not create them
        let userData = await userService.getUserById(userCredential.user.uid);

        if (!userData) {
          // Create new user in Firestore
          const newUserData = {
            uid: userCredential.user.uid,
            firstName: userCredential.user.displayName?.split(' ')[0] || '',
            lastName: userCredential.user.displayName?.split(' ').slice(1).join(' ') || '',
            email: userCredential.user.email,
            userType: 'candidate', // Default to candidate
            profilePicture: userCredential.user.photoURL || '',
            phone: '',
            location: '',
            title: '',
            bio: '',
            skills: [],
            experience: [],
            education: [],
            resume: ''
          };

          await userService.createUser(userCredential.user.uid, newUserData);
          userData = newUserData;
        }

        const user = {
          uid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: userCredential.user.displayName,
          photoURL: userCredential.user.photoURL,
          ...userData
        };

        setUser(user);
        return { success: true, data: { user } };

      } catch (popupError) {
        // If popup is blocked, fall back to redirect
        if (popupError.code === 'auth/popup-blocked') {
          console.log('Popup blocked, using redirect method...');
          await signInWithRedirect(auth, provider);
          // The redirect will handle the rest, so we return a pending state
          return { success: true, redirect: true };
        } else {
          throw popupError;
        }
      }
    } catch (error) {
      console.error('Google login error:', error);
      return {
        success: false,
        error: error.message || 'Google login failed'
      };
    }
  };

  const loginWithLinkedIn = async () => {
    // LinkedIn OAuth would require additional setup and a backend
    // For now, we'll show an alert
    alert('LinkedIn login is coming soon! Please use email/password or Google for now.');
    return { success: false, error: 'LinkedIn login not implemented yet' };
  };

  const register = async (userData) => {
    try {
      const { email, password, firstName, lastName, userType } = userData;

      // Create Firebase Auth user
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Update display name
      await updateProfile(userCredential.user, {
        displayName: `${firstName} ${lastName}`
      });

      // Create user document in Firestore
      const firestoreUserData = {
        uid: userCredential.user.uid,
        firstName,
        lastName,
        email,
        userType,
        phone: '',
        location: '',
        title: '',
        bio: '',
        skills: [],
        experience: [],
        education: [],
        profilePicture: '',
        resume: ''
      };

      await userService.createUser(userCredential.user.uid, firestoreUserData);

      const user = {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName,
        ...firestoreUserData
      };

      setUser(user);
      return { success: true, data: { user } };
    } catch (error) {
      console.error('Registration error:', error);
      return {
        success: false,
        error: error.message || 'Registration failed'
      };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateUser = (userData) => {
    setUser(userData);
  };

  const value = {
    user,
    loading,
    login,
    loginWithGoogle,
    loginWithLinkedIn,
    register,
    logout,
    updateUser,
    isAuthenticated: !!user,
    isRecruiter: user?.userType === 'recruiter',
    isCandidate: user?.userType === 'candidate',
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};