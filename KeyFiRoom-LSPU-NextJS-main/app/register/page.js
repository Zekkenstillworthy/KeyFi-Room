"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { registerBorrower } from '@/lib/authActions';

import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Select from '@/components/Select';
import Label from '@/components/Label';
import { UserIcon, PhoneIcon, EnvelopeIcon, LockClosedIcon, IdentificationIcon } from '@heroicons/react/24/outline';

export default function RegisterPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [cellphoneNumber, setCellphoneNumber] = useState(''); 
    const [borrowerId, setBorrowerId] = useState('');
    const [role, setRole] = useState('Student');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setIsProcessing(true);

        const formData = { email, password, fullName, cellphoneNumber, borrowerId, role };
        
        const idPattern = /^\d{4}-\d{4}$/;
        if (!idPattern.test(borrowerId)) {
            setError('Please enter a valid ID in the format XXXX-XXXX.');
            setIsProcessing(false);
            return;
        }

        const result = await registerBorrower(formData);
        
        if (result.success) {
            alert(result.message);
            router.push('/login');
        } else {
            setError(result.message);
        }

        setIsProcessing(false);
    };

    const handleIdChange = (e) => {
        let value = e.target.value.replace(/\D/g, '');
        if (value.length > 4) {
            value = value.slice(0, 4) + '-' + value.slice(4, 8); 
        }
        setBorrowerId(value);
    };

    return (
        <div className="flex items-center justify-center min-h-screen py-12 px-4">
            <Card className="w-full max-w-2xl">
                {/* Header */}
                <div className="flex flex-col items-center mb-8">
                    <div className="relative mb-6">
                        <div className="absolute inset-0 bg-brand-gold-200 rounded-full blur-xl opacity-30"></div>
                        <Image
                            src="/ccs-logo.png"
                            alt="CCS Logo"
                            width={100}
                            height={100}
                            className="relative z-10"
                        />
                    </div>
                    <h2 className="text-3xl font-bold text-center bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent">
                        Create Your Account
                    </h2>
                    <p className="text-gray-600 text-center mt-2">Join the KeyFiRoom community today</p>
                </div>
                
                <form onSubmit={handleRegister} className="space-y-5">
                    {/* Full Name */}
                    <div>
                        <Label htmlFor="fullName" required>Full Name</Label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                <UserIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <Input
                                id="fullName"
                                type="text"
                                value={fullName}
                                onChange={(e) => setFullName(e.target.value)}
                                placeholder="Juan Dela Cruz"
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>
                    
                    {/* Cellphone Number */}
                    <div>
                        <Label htmlFor="phone" required>Cellphone Number</Label>
                        <div className="relative">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                <PhoneIcon className="h-5 w-5 text-gray-400" />
                            </div>
                            <Input
                                id="phone"
                                type="tel"
                                value={cellphoneNumber}
                                onChange={(e) => setCellphoneNumber(e.target.value)}
                                placeholder="0917xxxxxxx"
                                className="pl-10"
                                required
                            />
                        </div>
                    </div>

                    {/* Role and ID - Two columns on desktop */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <Label htmlFor="role" required>Role</Label>
                            <Select
                                id="role"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="Student">Student</option>
                                <option value="Faculty">Faculty</option>
                            </Select>
                        </div>
                        <div>
                            <Label htmlFor="borrowerId" required>Student/Faculty ID</Label>
                            <div className="relative">
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none mt-1">
                                    <IdentificationIcon className="h-5 w-5 text-gray-400" />
                                </div>
                                <Input
                                    id="borrowerId"
                                    type="text"
                                    value={borrowerId}
                                    onChange={handleIdChange}
                                    placeholder="0222-2421"
                                    className="pl-10"
                                    required
                                    pattern="\d{4}-\d{4}"
                                    title="Format: XXXX-XXXX"
                                    maxLength={9}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Email */}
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

                    {/* Password */}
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
                                placeholder="Minimum 6 characters"
                                className="pl-10"
                                required
                                minLength={6}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">Password must be at least 6 characters long</p>
                    </div>

                    {error && (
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
                                Creating Account...
                            </span>
                        ) : 'Create Account'}
                    </Button>
                </form>

                {/* Divider */}
                <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-gray-200"></div>
                    </div>
                    <div className="relative flex justify-center text-sm">
                        <span className="px-4 bg-white text-gray-500">Already have an account?</span>
                    </div>
                </div>

                {/* Login Link */}
                <div className="text-center">
                    <a href="/login" className="inline-flex items-center justify-center w-full px-6 py-3 border-2 border-brand-maroon-700 text-brand-maroon-700 font-semibold rounded-xl hover:bg-brand-maroon-50 transition-all duration-300">
                        Sign In Instead
                    </a>
                </div>

                {/* --- NEW: Simple Navigation Link --- */}
                <div className="text-center mt-4">
                    <a href="/" className="text-sm text-gray-500 hover:text-brand-maroon-700 transition-colors hover:underline">
                        ← Back to Landing Page
                    </a>
                </div>
                {/* --- END NEW LINK --- */}
                
            </Card>
        </div>
    );
}