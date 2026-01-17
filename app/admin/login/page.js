"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';

// Import our Design System components for theme alignment
import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Label from '@/components/Label';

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
        // We use our <Card> component now
        <Card className="w-full max-w-md">
            <h2 className="text-3xl font-bold text-center text-brand-maroon">
                Admin Portal Login
            </h2>
            <form onSubmit={handleLogin} className="space-y-4">
                <div>
                    <Label htmlFor="email">Admin Email</Label>
                    <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="admin-email@lspu.edu.ph"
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

                {/* Our <Button> component defaults to maroon */}
                <Button type="submit" disabled={isProcessing}>
                    {isProcessing ? 'Logging In...' : 'Login'}
                </Button>
            </form>
        </Card>
    );
}