import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient from '../../api/apiClient';

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();

  const initialEmail = location.state?.email || '';
  const initialInfo = location.state?.infoMessage || '';

  // NOTE: Confirm exact field names with your backend API documentation
  // (for example: email vs phone vs userId, and otp vs code vs otpCode).
  const [email, setEmail] = useState(initialEmail);
  const [otp, setOtp] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState(initialInfo);

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);

    // Update these payload keys if your API documentation uses different names.
    const payload = {
      email: email.trim(),
      otp: otp.trim(),
    };

    try {
      const data = await apiClient.post('/auth/verify-otp', payload, {
        skipAuth: true,
      });

      const message =
        data?.message || 'OTP verified successfully! Redirecting to login...';
      setSuccessMessage(message);

      setTimeout(() => {
        navigate('/login', {
          state: {
            email: payload.email,
            infoMessage: 'Account verified. You can now log in.',
          },
        });
      }, 1000);
    } catch (error) {
      setErrorMessage(
        error.message || 'OTP verification failed. Please check your code.'
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-rose-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-md border border-rose-100">
        <h1 className="text-2xl font-bold text-gray-900 text-center">
          Verify Your OTP
        </h1>
        <p className="mt-2 text-sm text-gray-600 text-center">
          Enter the verification code sent to your email
        </p>

        {errorMessage && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div
            role="status"
            className="mt-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
          >
            {successMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="verify-email"
              className="block text-sm font-medium text-gray-700"
            >
              Email Address
            </label>
            <input
              id="verify-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </div>

          <div>
            <label
              htmlFor="verify-otp"
              className="block text-sm font-medium text-gray-700"
            >
              OTP Code
            </label>
            <input
              id="verify-otp"
              type="text"
              inputMode="numeric"
              required
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              placeholder="Enter OTP code"
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm tracking-widest focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
          >
            {isLoading ? 'Verifying...' : 'Verify OTP'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          Need to register again?{' '}
          <Link
            to="/register"
            className="font-medium text-rose-600 hover:underline"
          >
            Back to Register
          </Link>
        </p>
      </div>
    </div>
  );
}
