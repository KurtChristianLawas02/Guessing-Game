import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { Button, Input } from '../components/UI';
import { Sparkles, CheckCircle, LogOut } from 'lucide-react';

const formatRegisterError = (err) => {
  if (!err) return 'Registration failed';
  if (typeof err === 'string') return err;
  if (err.message && typeof err.message === 'string') {
    return err.detail ? `${err.message}: ${err.detail}` : err.message;
  }
  if (Array.isArray(err.errors)) {
    return err.errors.map((e) => e.message || e.field).join('. ');
  }
  return 'Registration failed';
};

export const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    country: '',
    city: '',
  });
  const [loading, setLoading] = useState(false);
  const { register, isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();
  const { addNotification } = useNotification();

  const handleChange = (field) => (e) => {
    setFormData((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validate passwords match
      if (formData.password !== formData.confirmPassword) {
        addNotification('Passwords do not match. Please try again.', 'error');
        setLoading(false);
        return;
      }

      const payload = {
        username: formData.username.trim(),
        email: formData.email.trim(),
        password: formData.password,
        confirmPassword: formData.confirmPassword,
      };

      const phoneDigits = formData.phone.replace(/\D/g, '');
      if (phoneDigits.length >= 10 && phoneDigits.length <= 15) {
        payload.phone = phoneDigits;
      }

      if (formData.firstName.trim()) payload.firstName = formData.firstName.trim();
      if (formData.lastName.trim()) payload.lastName = formData.lastName.trim();
      if (formData.dateOfBirth) payload.dateOfBirth = formData.dateOfBirth;
      if (formData.country.trim()) payload.country = formData.country.trim();
      if (formData.city.trim()) payload.city = formData.city.trim();

      await register(payload);
      addNotification('Account created. Please verify your email, then sign in.', 'success', 6000);
      navigate('/login');
    } catch (error) {
      addNotification(formatRegisterError(error), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-8 max-w-md w-full"
      >
        {isAuthenticated ? (
          // Already registered - show confirmation message
          <div className="text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ duration: 0.5 }}
              className="flex justify-center mb-6"
            >
              <CheckCircle size={64} className="text-green-400" />
            </motion.div>

            <h1 className="text-3xl font-bold gradient-text mb-2">You Already Registered!</h1>
            <p className="text-gray-400 mb-2">Welcome back, <span className="text-purple-400 font-semibold">{user?.username}</span>!</p>
            <p className="text-gray-400 mb-6">Your account is active and ready to use.</p>

            <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-8">
              <p className="text-green-300 text-sm">
                <strong>Email:</strong> {user?.email}
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={() => navigate('/dashboard')}
                className="w-full"
                variant="primary"
              >
                Go to Dashboard
              </Button>
              <Button
                onClick={() => {
                  logout();
                  navigate('/login');
                }}
                className="w-full"
                variant="secondary"
              >
                <LogOut size={18} className="mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        ) : (
          // Registration form for new users
          <>
            <div className="text-center mb-8">
              <div className="flex items-center justify-center mb-4">
                <Sparkles className="text-purple-400 mr-2" size={32} />
                <h1 className="text-3xl font-bold gradient-text">Create account</h1>
              </div>
              <p className="text-gray-400">Join Gaming Hub</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-1 max-h-[calc(90vh-250px)] overflow-y-auto pr-2">
              <Input
                label="Username"
                type="text"
                placeholder="letters and numbers only"
                autoComplete="username"
                value={formData.username}
                onChange={handleChange('username')}
                minLength={3}
                maxLength={30}
                pattern="[a-zA-Z0-9]+"
                title="Alphanumeric only, 3–30 characters"
                required
              />

              <Input
                label="Email"
                type="email"
                placeholder="your@email.com"
                autoComplete="email"
                value={formData.email}
                onChange={handleChange('email')}
                required
              />

              <Input
                label="Password"
                type="password"
                placeholder="At least 8 characters"
                autoComplete="new-password"
                value={formData.password}
                onChange={handleChange('password')}
                minLength={8}
                required
              />

              <Input
                label="Confirm password"
                type="password"
                placeholder="Repeat password"
                autoComplete="new-password"
                value={formData.confirmPassword}
                onChange={handleChange('confirmPassword')}
                minLength={8}
                required
              />

              <Input
                label="Phone (optional)"
                type="tel"
                placeholder="10–15 digits"
                value={formData.phone}
                onChange={handleChange('phone')}
              />

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="First name"
                  type="text"
                  value={formData.firstName}
                  onChange={handleChange('firstName')}
                />
                <Input
                  label="Last name"
                  type="text"
                  value={formData.lastName}
                  onChange={handleChange('lastName')}
                />
              </div>

              <Input label="Date of birth" type="date" value={formData.dateOfBirth} onChange={handleChange('dateOfBirth')} />

              <div className="grid grid-cols-2 gap-3">
                <Input label="Country" type="text" value={formData.country} onChange={handleChange('country')} />
                <Input label="City" type="text" value={formData.city} onChange={handleChange('city')} />
              </div>

              <div className="pt-4">
                <Button variant="primary" size="lg" className="w-full" disabled={loading} type="submit">
                  {loading ? 'Creating account...' : 'Register'}
                </Button>
              </div>
            </form>

            <div className="mt-6 text-center">
              <p className="text-gray-400">
                Already have an account?{' '}
                <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold">
                  Sign in
                </Link>
              </p>
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
};
