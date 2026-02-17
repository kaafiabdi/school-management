import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Lock, Mail, ArrowRight, BookOpen } from 'lucide-react';
import Button from '../components/Button';
import Input from '../components/Input';

const Login = () => {
    const [email, setEmail] = useState('akaafi25@gmail.com');
    const [password, setPassword] = useState('kaafi123');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const response = await api.post('/auth/login', { email, password });
            login(response.data.token, response.data.user);
            navigate('/');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex bg-slate-50">
            {/* Left Side - Simple Brand/Welcome */}
            <div className="hidden lg:flex lg:w-1/2 bg-blue-600 items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-800"></div>

                {/* Abstract shapes */}
                <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                        <path d="M0 0 L100 0 L100 100 Z" fill="white" />
                    </svg>
                </div>

                <div className="relative z-10 text-center px-12 text-white">
                    <div className="bg-white/10 p-4 rounded-2xl inline-block mb-8 backdrop-blur-sm">
                        <BookOpen className="w-16 h-16 text-white" />
                    </div>
                    <h1 className="text-4xl font-bold mb-6">School Management System</h1>
                    <p className="text-blue-100 text-lg max-w-md mx-auto leading-relaxed">
                        Streamline your educational administration with our comprehensive and easy-to-use platform.
                    </p>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
                    <div className="text-center mb-8">
                        <div className="lg:hidden inline-flex items-center justify-center w-12 h-12 bg-blue-100 rounded-xl mb-4 text-blue-600">
                            <BookOpen className="h-6 w-6" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800">Welcome Back</h2>
                        <p className="text-slate-500 mt-2">Please sign in to your account</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-lg mb-6 text-sm flex items-center">
                            <span className="mr-2">⚠️</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-6">
                        <Input
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@school.com"
                            required
                            autoFocus
                        // leftIcon={<Mail className="w-4 h-4 text-slate-400" />} // Input component needs generic leftIcon support or wrapper
                        />

                        <div>
                            <Input
                                label="Password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                            // leftIcon={<Lock className="w-4 h-4 text-slate-400" />}
                            />
                            <div className="flex justify-end mt-1">
                                <a href="#" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                                    Forgot password?
                                </a>
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full justify-center"
                            size="lg"
                            isLoading={isLoading}
                            rightIcon={!isLoading ? <ArrowRight className="w-4 h-4" /> : undefined}
                        >
                            Sign In
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-sm text-slate-500">
                        Don't have an account? <span className="text-slate-900 font-medium">Contact your administrator</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
