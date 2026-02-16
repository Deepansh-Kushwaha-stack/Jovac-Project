/* eslint-disable react-hooks/rules-of-hooks */
/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User } from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { register } from '../redux/slices/authSlice';

const SignupPage = () => {
  const navigate = useNavigate();
  const { error, loading, message, isAuthenticated } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  // const [loading, setLoading] = useState(false);
  // const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    userType: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    // setLoading(true);
    // setError('');

    // Database Connection
    const result = new FormData();
    result.append('firstName', formData.firstName)
    result.append('lastName', formData.lastName)
    result.append('email', formData.email)
    result.append('password', formData.password)
    result.append('userType', formData.userType)

    dispatch(register(result))

    // Validate passwords match
    // if (formData.password !== formData.confirmPassword) {
    //   // setError('Passwords do not match');
    //   // setLoading(false);
    //   return;
    // }

    // Validate password length
    // if (formData.password.length < 8) {
    //   // setError('Password must be at least 8 characters long');
    //   // setLoading(false);
    //   return;
    // }
  }

  useEffect(() => {
    if (error) {
      dispatch(register.clearAllErrors)
    }
    if (isAuthenticated && formData.userType === "recruiter") {
      navigate('/recruiter');
    }
    if (isAuthenticated && formData.userType === "candidate") {
      navigate('/profile');
    }
  }, [dispatch, isAuthenticated, message, error, loading]);

  //   try {
  //     const res = await axios.post(`${USER_API_END_POINT}/register`, result, {
  //       headers: {
  //         'Content-Type': 'application/json',
  //       }, withCredentials: true
  //     });
  //     if (res.data.success) {
  // if (res.data.user?.userType === 'recruiter') {
  //         navigate('/recruiter')
  //       }
  //       else {
  //         navigate("/profile")
  //       }
  //     }
  //   } catch {
  //     // setError('An unexpected error occurred');
  //   } finally {
  //     // setLoading(false);
  //   }
  // };

  // const handleGoogleSignup = async () => {
  //   setLoading(true);
  //   setError('');

  //   try {
  //     const result = await loginWithGoogle();
  //     if (result.success) {
  //       navigate('/profile');
  //     } else {
  //       setError(result.error);
  //     }
  //   } catch {
  //     setError('Google signup failed');
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  // const handleLinkedInSignup = async () => {
  //   setLoading(true);
  //   setError('');

  //   try {
  //     const result = await loginWithLinkedIn();
  //     if (result.success) {
  //       navigate('/profile');
  //     } else {
  //       setError(result.error);
  //     }
  //   } catch {
  //     setError('LinkedIn signup failed');
  //   } finally {
  //     setLoading(false);
  //   }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-gradient-to-br from-stone-900 via-stone-800 to-amber-900">
        <div className="absolute inset-0 bg-black/50"></div>
      </div>

      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-20 w-72 h-72 bg-yellow-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 right-20 w-96 h-96 bg-amber-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/3 w-64 h-64 bg-yellow-300/5 rounded-full blur-3xl animate-pulse delay-500"></div>
      </div>

      <div className="relative z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8 pt-32 pb-10">
        <div className="max-w-md w-full">
          {/* Header */}
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-white animate-slideInDown">Create Account</h2>
            <p className="text-gray-300 mt-2 animate-slideInUp" style={{ animationDelay: '0.2s' }}>Join thousands of professionals today</p>
          </div>

          {/* Signup Form */}
          <div className="bg-white/10 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/20 p-8 hover:bg-white/15 transition-all duration-300 animate-scaleIn" style={{ animationDelay: '0.4s' }}>
            {/* Error Message */}
            {error && (
              <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-200 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* User Type Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-3">I am a:</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, userType: 'candidate' })}
                    className={`group relative py-3 px-4 rounded-lg font-medium transition-all duration-300 ${formData.userType === 'candidate'
                      ? 'bg-gradient-to-r from-yellow-400 to-amber-400 text-stone-800 shadow-lg'
                      : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                  >
                    Job Seeker
                    {formData.userType === 'candidate' && (
                      <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/30 to-amber-400/30 rounded-lg blur opacity-100"></div>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, userType: 'recruiter' })}
                    className={`group relative py-3 px-4 rounded-lg font-medium transition-all duration-300 ${formData.userType === 'recruiter'
                      ? 'bg-gradient-to-r from-yellow-400 to-amber-400 text-stone-800 shadow-lg'
                      : 'bg-white/10 text-white hover:bg-white/20'
                      }`}
                  >
                    Recruiter
                    {formData.userType === 'recruiter' && (
                      <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/30 to-amber-400/30 rounded-lg blur opacity-100"></div>
                    )}
                  </button>
                </div>
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">First Name</label>
                  <div className="relative group">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-hover:text-yellow-400 transition-colors duration-300" />
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 text-gray-800 placeholder-gray-500 transition-all duration-300 hover:bg-white focus:bg-white hover:shadow-lg"
                      placeholder="First name"
                      required
                      disabled={loading}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    className="w-full px-4 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 text-gray-800 placeholder-gray-500 transition-all duration-300 hover:bg-white focus:bg-white hover:shadow-lg"
                    placeholder="Last name"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-hover:text-yellow-400 transition-colors duration-300" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-10 pr-4 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 text-gray-800 placeholder-gray-500 transition-all duration-300 hover:bg-white focus:bg-white hover:shadow-lg"
                    placeholder="Enter your email"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Password</label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-hover:text-yellow-400 transition-colors duration-300" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-10 pr-12 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 text-gray-800 placeholder-gray-500 transition-all duration-300 hover:bg-white focus:bg-white hover:shadow-lg"
                    placeholder="Create password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    disabled={loading}
                  >
                    {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm Password</label>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5 group-hover:text-yellow-400 transition-colors duration-300" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    value={formData.confirmPassword}
                    onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                    className="w-full pl-10 pr-12 py-3 bg-white/90 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-400 text-gray-800 placeholder-gray-500 transition-all duration-300 hover:bg-white focus:bg-white hover:shadow-lg"
                    placeholder="Confirm password"
                    required
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                    disabled={loading}
                  >
                    {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                  </button>
                </div>
              </div>

              {/* Terms & Conditions */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  className="rounded border-gray-300 text-yellow-400 focus:ring-yellow-400 focus:ring-2"
                  required
                  disabled={loading}
                />
                <span className="ml-2 text-sm text-gray-300">
                  I agree to the{' '}
                  <Link to="/terms" className="text-yellow-400 hover:text-yellow-300 transition-colors duration-200 hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link to="/privacy" className="text-yellow-400 hover:text-yellow-300 transition-colors duration-200 hover:underline">
                    Privacy Policy
                  </Link>
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full bg-gradient-to-r from-yellow-400 to-amber-400 hover:from-yellow-300 hover:to-amber-300 text-stone-800 py-3 px-4 rounded-lg font-semibold text-lg transition-all duration-300 hover:shadow-2xl hover:scale-105 transform"
              >
                {loading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-stone-800 mr-2"></div>
                    Creating Account...
                  </div>
                ) : (
                  'Create Account'
                )}
                <div className="absolute -inset-1 bg-gradient-to-r from-yellow-400/30 to-amber-400/30 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </form>

            {/* Divider */}
            <div className="mt-6">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-600"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-transparent text-gray-400">Or continue with</span>
                </div>
              </div>
            </div>

            {/* Social Signup */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <button
                // onClick={handleGoogleSignup}
                disabled={loading}
                className="group relative w-full bg-white/10 hover:bg-white/20 text-white py-3 px-4 rounded-lg font-medium transition-all duration-300 hover:scale-105 border border-white/20 hover:border-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Google
                <div className="absolute -inset-1 bg-white/10 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
              <button
                // onClick={handleLinkedInSignup}
                disabled={loading}
                className="group relative w-full bg-white/10 hover:bg-white/20 text-white py-3 px-4 rounded-lg font-medium transition-all duration-300 hover:scale-105 border border-white/20 hover:border-white/30 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                LinkedIn
                <div className="absolute -inset-1 bg-white/10 rounded-lg blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </button>
            </div>
            {/* Sign In Link */}
            <div className="mt-6 text-center">
              <p className="text-gray-300">
                Already have an account?{' '}
                <Link to="/login" className="text-yellow-400 hover:text-yellow-300 font-semibold transition-colors duration-200 hover:underline">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SignupPage;