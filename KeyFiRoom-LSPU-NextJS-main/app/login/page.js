"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
// --- IMPORT THE NEW RESET ACTION ---
import { signInBorrower, resendVerificationEmail, sendResetPasswordEmail } from '@/lib/authActions'; 
// -----------------------------------

import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Label from '@/components/Label';
import { EnvelopeIcon, LockClosedIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/outline'; // Added ArrowUturnLeftIcon

// --- Password Reset Form Component ---
function ResetPasswordForm({ onBack, onResetSuccess }) {
    const [email, setEmail] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    const handleReset = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessMessage('');
        setIsProcessing(true);

        const result = await sendResetPasswordEmail(email);

        if (result.success) {
            setSuccessMessage(result.message);
            onResetSuccess(email);
        } else {
            // Show the specific error message from the auth action
            setError(result.message);
        }

        setIsProcessing(false);
    };

    return (
        <div className="space-y-6">
             <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h3 className="text-xl font-bold text-brand-maroon-700">Password Reset</h3>
                <button 
                    onClick={onBack} 
                    className="text-gray-500 hover:text-brand-maroon-700 transition-colors text-sm font-semibold flex items-center gap-1"
                    type="button"
                >
                    <ArrowUturnLeftIcon className="w-4 h-4"/> Back to Login
                </button>
            </div>
            
            {successMessage ? (
                <div className="p-4 bg-green-50 border-l-4 border-green-500 rounded-lg">
                    <p className="text-green-700 font-semibold">{successMessage}</p>
                    <p className="text-sm text-gray-600 mt-2">You can close this window now, or click Back to Login.</p>
                </div>
            ) : (
                <p className="text-gray-600 text-sm">Enter the email address associated with your account. A reset link will be sent to you.</p>
            )}

            {!successMessage && (
                <form onSubmit={handleReset} className="space-y-4">
                    <div>
                        <Label htmlFor="reset-email" required>Email Address</Label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <Input
                                id="reset-email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="your-email@lspu.edu.ph"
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
                    
                    <Button type="submit" disabled={isProcessing} size="lg" className="w-full">
                        {isProcessing ? 'Sending...' : 'Send Reset Link'}
                    </Button>
                </form>
            )}
        </div>
    );
}
// --- End Reset Password Form Component ---


// --- Extracted function containing all the login form logic ---
function LoginFormContent() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [showVerificationMessage, setShowVerificationMessage] = useState(false);
    // --- NEW STATE: Control visibility of the reset form ---
    const [showResetForm, setShowResetForm] = useState(false); 
    // --------------------------------------------------------

    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setShowVerificationMessage(false);
        setIsProcessing(true);

        const result = await signInBorrower(email, password);

        if (result.success) {
            if (result.needsVerification) {
                setShowVerificationMessage(true);
                setError(result.message);
            } else {
                router.push('/portal');
            }
        } else {
            setError(result.message);
        }

        setIsProcessing(false);
    };

    const handleResendVerification = async () => {
        const result = await resendVerificationEmail(email, password);
        
        if (result.success) {
            alert(result.message);
            setShowVerificationMessage(true);
        } else {
            setError(result.message);
        }
    };
    
    // The rendered output of the login form
    return (
        <div className="flex items-center justify-center min-h-full py-12 px-4 flex-1">
            <Card className="w-full max-w-md">
                
                {/* --- RENDER RESET FORM IF showResetForm IS TRUE --- */}
                {showResetForm ? (
                    <ResetPasswordForm 
                        onBack={() => setShowResetForm(false)}
                        onResetSuccess={(resetEmail) => {
                            // After success, switch back to login and pre-fill the email
                            setEmail(resetEmail);
                            setShowResetForm(false);
                            // Set a temporary message for the user
                            setError('Check your email. A password reset link has been sent.');
                        }}
                    />
                ) : (
                    <>
                        {/* Header */}
                        <div className="flex flex-col items-center mb-8">
                            <div className="relative mb-6">
                                <div className="absolute inset-0 bg-brand-maroon-200 rounded-full blur-xl opacity-30"></div>
                                <Image
                                    src="/lspu-logo.png"
                                    alt="LSPU Logo"
                                    width={100}
                                    height={100}
                                    className="relative z-10"
                                />
                            </div>
                            <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent">
                                Welcome Back
                            </h2>
                            <p className="text-gray-600 text-center mt-2">Sign in to your borrower account</p>
                        </div>
                        
                        {/* Verification Message */}
                        {showVerificationMessage && (
                            <div className="p-4 bg-gradient-to-r from-yellow-50 to-amber-50 border-l-4 border-yellow-500 rounded-lg mb-6">
                                <h3 className="font-bold text-yellow-800 mb-2 flex items-center">
                                    <EnvelopeIcon className="w-5 h-5 mr-2" />
                                    Check Your Email!
                                </h3>
                                <p className="text-sm text-yellow-700 mb-3">A verification link was sent to <strong>{email}</strong>. Please click the link to activate your account.</p>
                                <button 
                                    type="button"
                                    onClick={handleResendVerification}
                                    className="text-sm font-bold text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                                >
                                    Didn't get it? Resend email.
                                </button>
                            </div>
                        )}
                        
                        {/* Login Form */}
                        <form onSubmit={handleLogin} className="space-y-5">
                            <div>
                                <Label htmlFor="email" required>Email Address</Label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                        <EnvelopeIcon className="h-5 w-5 text-gray-400" />
                                    </div>
                                    <Input
                                        id="email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="your-email@lspu.edu.ph"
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
                                        placeholder="Enter your password"
                                        className="pl-10"
                                        required
                                    />
                                </div>
                                
                                {/* --- NEW: Forgot Password Link --- */}
                                <div className="text-right mt-1">
                                    <button 
                                        type="button"
                                        onClick={() => setShowResetForm(true)}
                                        className="text-xs font-semibold text-gray-500 hover:text-brand-maroon-700 hover:underline transition-colors"
                                    >
                                        Forgot Password?
                                    </button>
                                </div>
                                {/* ----------------------------------- */}
                            </div>

                            {error && !showVerificationMessage && (
                                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                                    <p className="text-red-700 text-sm text-center">{error}</p>
                                </div>
                            )}

                            <Button type="submit" disabled={isProcessing} size="lg">
                                {isProcessing ? (
                                    <span className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Logging In...
                                    </span>
                                ) : 'Sign In'}
                            </Button>
                        </form>

                        {/* Divider */}
                        <div className="relative my-6">
                            <div className="absolute inset-0 flex items-center">
                                <div className="w-full border-t border-gray-200"></div>
                            </div>
                            <div className="relative flex justify-center text-sm">
                                <span className="px-4 bg-white text-gray-500">New to KeyFiRoom?</span>
                            </div>
                        </div>

                        {/* Register Link */}
                        <div className="text-center">
                            <a href="/register" className="inline-flex items-center justify-center w-full px-6 py-3 border-2 border-brand-maroon-700 text-brand-maroon-700 font-semibold rounded-xl hover:bg-brand-maroon-50 transition-all duration-300">
                                Create an Account
                            </a>
                        </div>

                        {/* Back to Landing Link */}
                        <div className="text-center mt-4">
                            <a href="/" className="text-sm text-gray-500 hover:text-brand-maroon-700 transition-colors hover:underline">
                                ← Back to Landing Page
                            </a>
                        </div>
                    </>
                )}
                
            </Card>
        </div>
    );
}

// --- The default export renders the content ---
export default function LoginPage() {
    return <LoginFormContent />;
}