import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import AboutUsPage from './pages/AboutUsPage';
import BlogPage from './pages/BlogPage';
import JobsPage from './pages/JobsPage';
import ProfilePage from './pages/ProfilePage';
import RecruiterDashboard from './pages/RecruiterDashboard';
import ContactPage from './pages/ContactPage';
import PostJobPage from './pages/PostJobPage';
import { useDispatch } from 'react-redux';
import { useEffect } from 'react';
import { getUser } from './redux/slices/authSlice';
function App() {

  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(getUser())
  }, [])
  return (
    <AuthProvider>
      <Router>
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-stone-100">
          <Navbar />
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route path="/about" element={<AboutUsPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/jobs" element={<JobsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/recruiter" element={<RecruiterDashboard />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/post-job" element={<PostJobPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;