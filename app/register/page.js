// app/register/page.js

"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

// --- NEW IMPORT ---
import { registerBorrower } from '@/lib/authActions'; // Import the separated logic
// ---

import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Select from '@/components/Select';
import Label from '@/components/Label';

export default function RegisterPage() {
    // --- State (UNCHANGED) ---
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [fullName, setFullName] = useState('');
    const [cellphoneNumber, setCellphoneNumber] = useState(''); 
    const [borrowerId, setBorrowerId] = useState('');
    const [role, setRole] = useState('Student');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const router = useRouter();

    // --- LOGIC CALL (UPDATED) ---
    const handleRegister = async (e) => {
        e.preventDefault();
        setError('');
        setIsProcessing(true);

        const formData = { email, password, fullName, cellphoneNumber, borrowerId, role };
        
        // --- Input Validation ---
        const idPattern = /^\d{4}-\d{4}$/;
        if (!idPattern.test(borrowerId)) {
            setError('Please enter a valid ID in the format XXXX-XXXX.');
            setIsProcessing(false);
            return;
        }

        // --- Call Separated Logic ---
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
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <Card className="w-full max-w-lg">
                <div className="flex flex-col items-center">
                    <Image
                        src="/ccs-logo.png"
                        alt="CCS Logo"
                        width={100}
                        height={100}
                    />
                    <h2 className="mt-4 text-3xl font-bold text-center text-brand-maroon">
                        Create Your Account
                    </h2>
                </div>
                
                <form onSubmit={handleRegister} className="space-y-4">
                    <div>
                        <Label htmlFor="fullName">Full Name</Label>
                        <Input
                            id="fullName"
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="e.g., Juan Dela Cruz"
                            required
                        />
                    </div>
                    
                    <div>
                        <Label htmlFor="phone">Cellphone Number</Label>
                        <Input
                            id="phone"
                            type="tel"
                            value={cellphoneNumber}
                            onChange={(e) => setCellphoneNumber(e.target.value)}
                            placeholder="e.g., 0917xxxxxxx"
                            required
                        />
                    </div>

                    <div className="flex flex-col md:flex-row md:space-x-4">
                        <div className="flex-1">
                            <Label htmlFor="role">Role</Label>
                            <Select
                                id="role"
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                            >
                                <option value="Student">Student</option>
                                <option value="Faculty">Faculty</option>
                            </Select>
                        </div>
                        <div className="flex-1 mt-4 md:mt-0">
                            <Label htmlFor="borrowerId">Student/Faculty ID</Label>
                            <Input
                                id="borrowerId"
                                type="text"
                                value={borrowerId}
                                onChange={handleIdChange}
                                placeholder="e.g., 0222-2421"
                                required
                                pattern="\d{4}-\d{4}"
                                title="Format: XXXX-XXXX"
                                maxLength={9}
                            />
                        </div>
                    </div>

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
                            placeholder="Min. 6 characters"
                            required
                            minLength={6}
                        />
                    </div>

                    {error && <p className="text-red-600 text-sm text-center">{error}</p>}

                    <Button
                        type="submit"
                        disabled={isProcessing}
                    >
                        {isProcessing ? 'Creating Account...' : 'Register'}
                    </Button>
                </form>

                <div className="text-center">
                    <p className="text-sm text-gray-600">
                        Already have an account?{' '}
                        <a href="/login" className="font-medium text-brand-maroon hover:underline">
                            Login here
                        </a>
                    </p>
                </div>
            </Card>
        </div>
    );
}