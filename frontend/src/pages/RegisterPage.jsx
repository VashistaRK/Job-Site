import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Pydantic v2 returns detail as an array of error objects.
// Pydantic v1 / custom errors return detail as a plain string.
// This helper normalises both into a single displayable string.
function parseApiError(err, fallback) {
  const detail = err.response?.data?.detail;
  if (!detail) return fallback;
  if (Array.isArray(detail)) {
    // Extract the first validation message and strip the "Value error, " prefix
    // that Pydantic v2 adds to validator-raised errors.
    return detail[0]?.msg?.replace(/^Value error,\s*/i, '') ?? fallback;
  }
  return detail;
}

// Mirror the backend's password rules so the user gets instant feedback
// instead of a round-trip 422.
function getPasswordErrors(password) {
  const errors = [];
  if (password.length < 8)           errors.push('at least 8 characters');
  if (!/[A-Z]/.test(password))       errors.push('one uppercase letter');
  if (!/[a-z]/.test(password))       errors.push('one lowercase letter');
  if (!/[0-9]/.test(password))       errors.push('one number');
  return errors;
}

export default function RegisterPage() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    full_name: '',
    role: 'seeker',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const passwordErrors = getPasswordErrors(formData.password);
  const passwordTouched = formData.password.length > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side guard — same rules as the backend validator
    if (passwordErrors.length > 0) {
      setError(`Password must contain ${passwordErrors.join(', ')}.`);
      return;
    }

    setLoading(true);
    try {
      await register(formData);
      navigate('/login', { state: { message: 'Registration successful! Please login.' } });
    } catch (err) {
      setError(parseApiError(err, 'Registration failed. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4 font-mulish">
      <div className="w-full max-w-md p-8">
        {/* Header */}
        <h2 className="text-2xl sm:text-4xl font-bold text-gray-800 mb-2">
          Create Account
        </h2>
        <p className="text-gray-800 mb-12">Please use same as the FresherReady details</p>

        {/* Error */}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-4 py-2 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              value={formData.full_name}
              onChange={(e) =>
                setFormData({ ...formData, full_name: e.target.value })
              }
              placeholder="John Doe"
              className="w-full px-4 py-2.5 ring ring-gray-300 rounded focus:border-l-4 focus:border-zinc-500 outline-none transition"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              placeholder="you@example.com"
              className="w-full px-4 py-2.5 ring ring-gray-300 rounded focus:border-l-4 focus:border-zinc-500 outline-none transition"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
                placeholder="••••••••"
                className="w-full px-4 py-2.5 ring ring-gray-300 rounded focus:border-l-4 focus:border-zinc-500 outline-none transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "👁️" : "👁️‍🗨️"}
              </button>
            </div>

            {/* Live password requirements */}
            {passwordTouched && passwordErrors.length > 0 ? (
              <p className="mt-1 text-xs text-red-500">
                Missing: {passwordErrors.join(' · ')}
              </p>
            ) : (
              <p className="mt-1 text-xs text-gray-500">
                Min 8 characters, uppercase, lowercase, and a number
              </p>
            )}
          </div>

          {/* Account Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Account Type
            </label>
            <select
              value={formData.role}
              onChange={(e) =>
                setFormData({ ...formData, role: e.target.value })
              }
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-500"
            >
              <option value="seeker">Job Seeker</option>
              <option value="employer">Employer</option>
            </select>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-zinc-600 py-2 text-sm font-semibold text-white hover:bg-zinc-700 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        {/* Footer */}
        <p className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-blue-600 hover:underline"
          >
            Login here
          </Link>
        </p>
      </div>
    </div>
  );
}
