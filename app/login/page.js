// app/login/page.js

"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

// --- NEW IMPORT ---
import { signInBorrower, resendVerificationEmail } from '@/lib/authActions'; 
// ---

import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Label from '@/components/Label';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [showVerificationMessage, setShowVerificationMessage] = useState(false);

    const router = useRouter();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError('');
        setShowVerificationMessage(false);
        setIsProcessing(true);

        const result = await signInBorrower(email, password);

        if (result.success) {
            if (result.needsVerification) {
                // Unverified User Path
                setShowVerificationMessage(true);
                setError(result.message);
            } else {
                // Happy Path
                router.push('/portal');
            }
        } else {
            // General Error Path
            setError(result.message);
        }

        setIsProcessing(false);
    };

    const handleResendVerification = async () => {
        // Error validation is now handled in the authActions file
        const result = await resendVerificationEmail(email, password);
        
        if (result.success) {
            alert(result.message); // Show success alert
            setShowVerificationMessage(true); // Keep message visible
        } else {
            setError(result.message); // Show error to user
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <Card className="w-full max-w-md">
                <div className="flex flex-col items-center">
                    <Image
                        src="/lspu-logo.png"
                        alt="LSPU Logo"
                        width={100}
                        height={100}
                    />
                    <h2 className="mt-4 text-3xl font-bold text-center text-brand-maroon">
                        Borrower Login
                    </h2>
                </div>
                
                {/* DYNAMIC VERIFICATION MESSAGE */}
                {showVerificationMessage && (
                    <div className="p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-700 space-y-2">
                        <h3 className="font-bold">Check Your Email!</h3>
                        <p className="text-sm">A verification link was sent to **{email}**. Please click the link to activate your account.</p>
                        <button 
                            type="button" // Use type="button" to prevent form submission
                            onClick={handleResendVerification}
                            className="text-sm font-bold text-blue-600 hover:underline"
                        >
                            Didn't get it? Resend email.
                        </button>
                    </div>
                )}
                
                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your-email@lspu.edu.ph"
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="password">Password</Label>
                        <Input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Your password"
                            required
                        />
                    </div>

                    {error && <p className="text-red-600 text-sm text-center">{error}</p>}

                    <Button type="submit" disabled={isProcessing}>
                        {isProcessing ? 'Logging In...' : 'Login'}
                    </Button>
                </form>
                <div className="text-center">
                    <p className="text-sm text-gray-600">
                        Need an account?{' '}
                        <a href="/register" className="font-medium text-brand-maroon hover:underline">
                            Register here
                        </a>
                    </p>
                </div>
            </Card>
        </div>
    );
}