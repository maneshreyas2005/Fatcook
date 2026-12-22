import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ArrowLeft, LogIn } from 'lucide-react';
import NoiseOverlay from './NoiseOverlay';
import { loginAdmin } from '../utils/api';

export default function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await loginAdmin(email.trim(), password);
      const adminUser = result?.data?.admin || result?.admin || { email: email.trim() };
      localStorage.setItem('fatcook_admin_user', JSON.stringify(adminUser));
      navigate('/admin');
    } catch (err) {
      if (err?.status === 401 || err?.status === 400 || err?.status === 423) {
        setError(err.message || 'Invalid email or password.');
      } else {
        setError(err?.message || 'Unable to connect to the backend server. Please ensure it is running.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-midnight-black flex items-center justify-center p-6 relative overflow-hidden">
      <NoiseOverlay />
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Back to site */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-logo-white/60 hover:text-fatcook-yellow transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Fatcook
          </Link>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
          className="bg-card border border-white/10 p-8 lg:p-10"
        >
          {/* Logo */}
          <div className="text-center mb-8">
            <Link to="/" className="inline-block">
              <span className="font-poppins text-display-lg text-logo-white tracking-tight">
                <span className="font-bold">FAT</span><span className="font-normal">C</span><span className="font-bold text-fatcook-yellow">O</span><span className="font-bold text-fatcook-magenta">O</span><span className="font-normal">K</span>
              </span>
            </Link>
            <p className="text-body-md text-logo-white/50 mt-2">Admin Panel</p>
          </div>

          <h2 className="text-heading-lg font-bold text-logo-white text-center mb-2">
            Sign In
          </h2>
          <p className="text-body-md text-logo-white/50 text-center mb-8">
            Manage your restaurant content, festivals & offers
          </p>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 p-4 bg-fatcook-magenta/10 border border-fatcook-magenta/30 text-fatcook-magenta text-body-sm rounded-none"
            >
              {error}
            </motion.div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-body-sm font-medium text-logo-white/80 mb-2">
                Email Address
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-white/40" aria-hidden="true" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full pl-12 pr-4 py-3.5 bg-white/5 border border-white/10 text-logo-white placeholder:text-logo-white/30 focus:outline-none focus:ring-2 focus:ring-fatcook-yellow focus:border-transparent transition-all"
                  placeholder="admin@fatcook.in"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-body-sm font-medium text-logo-white/80 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-logo-white/40" aria-hidden="true" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="current-password"
                  className="w-full pl-12 pr-12 py-3.5 bg-white/5 border border-white/10 text-logo-white placeholder:text-logo-white/30 focus:outline-none focus:ring-2 focus:ring-fatcook-yellow focus:border-transparent transition-all"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-logo-white/40 hover:text-logo-white transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary py-4 text-body-lg"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.99 }}
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                <>
                  <LogIn className="w-5 h-5" />
                  Sign In to Admin Panel
                </>
              )}
            </motion.button>
          </form>
        </motion.div>

        {/* Footer */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-center text-caption text-logo-white/30 mt-8 uppercase tracking-wider"
        >
          FATCOOK Restaurant Management
        </motion.p>
      </motion.div>
    </div>
  );
}