import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { clearAuthToken, getAuthToken } from './api/apiClient';
import Login from './features/authentication/Login';
import Register from './features/authentication/Register';
import VerifyOTP from './features/authentication/VerifyOTP';

function Dashboard() {
  const navigate = useNavigate();
  const token = getAuthToken();

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  function handleLogout() {
    clearAuthToken();
    localStorage.removeItem('authUser');
    navigate('/login');
  }

  return (
    <div className="min-h-screen bg-rose-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-md border border-rose-100">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">
            Beauty Salon Dashboard
          </h1>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Log Out
          </button>
        </div>
        <p className="mt-4 text-sm text-gray-600">
          You are logged in. Your authentication token is saved and ready for
          authenticated API requests.
        </p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
