"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import Image from 'next/image';

import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Label from '@/components/Label';
import { ShieldCheckIcon, EnvelopeIcon, LockClosedIcon } from '@heroicons/react/24/outline';

export default function AdminLoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setIsProcessing(true);

        try {
            await signInWithEmailAndPassword(auth, email, password);
            router.push('/admin/dashboard');
        } catch (err) {
            console.error("Admin Login failed:", err);
            if (err.code === 'auth/invalid-credential') {
                setError('Invalid email or password.');
            } else {
                setError(err.message);
            }
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="w-full max-w-md">
            <Card>
                {/* Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="relative mb-6">
                        <div className="absolute inset-0 bg-red-200 rounded-full blur-xl opacity-30"></div>
                        <div className="relative z-10 w-20 h-20 bg-gradient-to-br from-red-600 to-red-800 rounded-2xl flex items-center justify-center shadow-xl">
                            <ShieldCheckIcon className="w-12 h-12 text-white" />
                        </div>
                    </div>
                    <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-red-600 to-red-800 bg-clip-text text-transparent">
                        Admin Access
                    </h2>
                    <p className="text-gray-600 text-center mt-2">Sign in to the admin portal</p>
                </div>

                {/* Security Notice */}
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
                    <p className="text-sm text-amber-800 text-center">
                        🔒 Restricted area - Admin credentials required
                    </p>
                </div>
                
                {/* Login Form */}
                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <Label htmlFor="email" required>Admin Email</Label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="admin@lspu.edu.ph"
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="password" required>Password</Label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                <LockClosedIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter admin password"
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>

                    {error && (
                        <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                            <p className="text-red-700 text-sm text-center">{error}</p>
                        </div>
                    )}

                    <Button type="submit" disabled={isProcessing} variant="danger" size="lg">
                        {isProcessing ? (
                            <span className="flex items-center justify-center">
                                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Authenticating...
                            </span>
                        ) : 'Sign In to Admin Portal'}
                    </Button>
                </form>

                {/* Back to Home */}
                <div className="mt-6 text-center">
                    <a href="/" className="text-sm text-gray-600 hover:text-brand-maroon-700 transition-colors">
                        ← Back to Home
                    </a>
                </div>
            </Card>
        </div>
    );
}