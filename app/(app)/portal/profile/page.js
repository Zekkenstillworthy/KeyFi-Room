"use client";

import { useAuth } from "@/lib/AuthContext";
import Card from "@/components/Card";
import { UserCircleIcon } from "@heroicons/react/24/outline";

// --- 1. Import the QR Code components ---
import QRCode from 'react-qr-code';
import { QrCodeIcon } from '@heroicons/react/24/solid';

export default function ProfilePage() {
    const { user, userProfile } = useAuth(); // Get both auth and DB user data

    if (!user || !userProfile) {
        return <p>Loading profile...</p>;
    }

    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-brand-maroon">My Profile</h1>
            
            {/* --- 2. Create a grid layout --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* --- CARD 1: USER DETAILS (Your existing card) --- */}
                <Card className="lg:col-span-1">
                    <div className="flex items-center space-x-6">
                        <UserCircleIcon className="w-24 h-24 text-gray-400 flex-shrink-0" />
                        <div className="space-y-2">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {userProfile.fullName}
                            </h2>
                            <p className="text-lg text-gray-600">{userProfile.role}</p>
                            <p className="text-md text-gray-500">{userProfile.borrowerId}</p>
                        </div>
                    </div>
                    
                    <div className="pt-6 border-t mt-6">
                        <h3 className="text-xl font-semibold text-gray-800">Account Details</h3>
                        <div className="mt-4 space-y-2">
                            <div>
                                <span className="font-semibold text-gray-700">Email: </span>
                                <span>{user.email}</span>
                            </div>
                            <div>
                                <span className="font-semibold text-gray-700">Email Verified: </span>
                                {user.emailVerified ? (
                                    <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">Verified</span>
                                ) : (
                                    <span className="px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-medium">Not Verified</span>
                                )}
                            </div>
                        </div>
                    </div>
                </Card>

                {/* --- 3. CARD 2: BORROWER QR CODE (The new card) --- */}
                <Card className="lg:col-span-2">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                        <QrCodeIcon className="w-6 h-6" /> My Borrower ID
                    </h2>
                    <p className="text-gray-600 mb-6">
                        Present this QR code to an SBO officer to check out or return a key.
                    </p>
                    <div className="w-full max-w-xs mx-auto p-6 bg-white rounded-lg border border-gray-200">
                        {/* The QR Code itself */}
                        <QRCode
                            value={userProfile.borrowerId} // The QR code's data
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                        />
                    </div>
                    <p className="text-center mt-4 font-mono text-xl font-bold text-gray-800">
                        {userProfile.borrowerId}
                    </p>
                </Card>
            </div>
        </div>
    );
}