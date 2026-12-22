import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import apiClient, { setAuthToken } from '../../api/apiClient';

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [email, setEmail] = useState(location.state?.email || '');
    const [password, setPassword] = useState('');

    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [infoMessage, setInfoMessage] = useState(
        location.state?.infoMessage || ''
    );

    async function handleSubmit(event) {
        event.preventDefault();

        setErrorMessage('');
        setInfoMessage('');
        setIsLoading(true);

        const payload = {
            email: email.trim(),
            password,
        };

        try {
            const response = await apiClient.post(
                '/auth/login',
                payload,
                {
                    skipAuth: true,
                }
            );

            // Support both Axios response and response.data formats
            const responseData = response?.data ?? response;

            // Get token from Laravel Sanctum
            const token = responseData?.access_token;

            if (!token) {
                console.error('LOGIN RESPONSE:', responseData);

                throw new Error(
                    'Login succeeded, but access token was not found.'
                );
            }

            // Save authentication token
            setAuthToken(token);

            // Save user information
            const user = responseData?.user;

            if (user) {
                localStorage.setItem(
                    'authUser',
                    JSON.stringify(user)
                );
            }

            // Save login information
            console.log('Login successful');
            console.log('User:', user);
            console.log('Redirect:', responseData.redirect);

            // Redirect according to backend response
            navigate('/dashboard');

        } catch (error) {

            console.error(
                'LOGIN ERROR:',
                error.response?.data || error.message
            );

            setErrorMessage(
                error.response?.data?.message ||
                error.message ||
                'Invalid email or password. Please try again.'
            );

        } finally {
            setIsLoading(false);
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-rose-50 px-4 py-10">
            <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-md border border-rose-100">

                <h1 className="text-2xl font-bold text-gray-900 text-center">
                    Welcome Back
                </h1>

                <p className="mt-2 text-sm text-gray-600 text-center">
                    Log in to manage your salon bookings
                </p>

                {errorMessage && (
                    <div
                        role="alert"
                        className="mt-4 rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
                    >
                        {errorMessage}
                    </div>
                )}

                {infoMessage && (
                    <div
                        role="status"
                        className="mt-4 rounded-lg bg-green-50 border border-green-200 px-4 py-3 text-sm text-green-700"
                    >
                        {infoMessage}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-6 space-y-4">

                    <div>
                        <label
                            htmlFor="login-email"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Email Address
                        </label>

                        <input
                            id="login-email"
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
                            htmlFor="login-password"
                            className="block text-sm font-medium text-gray-700"
                        >
                            Password
                        </label>

                        <input
                            id="login-password"
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-200"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60 transition-colors"
                    >
                        {isLoading ? 'Logging in...' : 'Log In'}
                    </button>

                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Don&apos;t have an account?{' '}

                    <Link
                        to="/register"
                        className="font-medium text-rose-600 hover:underline"
                    >
                        Register
                    </Link>
                </p>

            </div>
        </div>
    );
}