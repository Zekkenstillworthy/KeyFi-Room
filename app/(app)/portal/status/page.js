// app/(app)/portal/status/page.js

"use client";

import { useState, useEffect } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import Card from '@/components/Card';
import { KeyIcon } from '@heroicons/react/24/solid';
import { formatTimeRemaining } from '@/lib/utils';

// Helper function to determine key status (UNCHANGED LOGIC)
function getKeyStatus(key) {
    const now = new Date().getTime();

    // Check if the time has passed and if it's currently held
    const isOverdue = key.holderId && key.returnTime && new Date(key.returnTime).getTime() < now;

    if (isOverdue) {
        return { text: "OVERDUE", color: "text-red-700", badgeColor: "bg-red-500", endDate: key.returnTime };
    }
    if (key.holderId) {
        return { text: "BORROWED", color: "text-red-600", badgeColor: "bg-red-500", endDate: key.returnTime };
    }
    if (key.reservedBy && new Date(key.reservationEnd).getTime() > now) {
        return { text: "RESERVED", color: "text-purple-600", badgeColor: "bg-purple-500", endDate: key.reservationEnd };
    }
    return { text: "AVAILABLE", color: "text-green-600", badgeColor: "bg-green-500", endDate: null };
}

// Component to handle the live timer (UI ENHANCED)
function PortalStatusCard({ keyId, keyData }) {
    const [timeRemaining, setTimeRemaining] = useState("");
    const status = getKeyStatus(keyData);

    useEffect(() => {
        if (!status.endDate) {
            setTimeRemaining("");
            return;
        }

        const updateTimer = () => {
            const newTimeRemaining = formatTimeRemaining(status.endDate);
            setTimeRemaining(newTimeRemaining);
        };
        
        updateTimer();
        const interval = setInterval(updateTimer, 1000);

        return () => clearInterval(interval);
    }, [status.endDate, keyData]);

    // Determine card styling based on status
    const isOverdue = status.text === "OVERDUE";
    const cardBorderColor = isOverdue ? 'border-red-500' : 'border-gray-200';
    const cardShadow = isOverdue ? 'shadow-2xl' : 'shadow-lg';

    return (
        <Card className={`flex flex-col justify-between ${cardShadow} border-2 ${cardBorderColor} transition duration-300`}>
            
            {/* Top Section: Key Info and ID */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
                <div className="flex items-center gap-3">
                    {/* The Key Icon changes color based on status */}
                    <KeyIcon className={`w-8 h-8 ${status.color} ${isOverdue && 'animate-pulse'}`} />
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{keyId}</h3>
                        <p className="text-sm text-gray-600">{keyData.name || "Classroom Key"}</p>
                    </div>
                </div>
            </div>

            {/* Bottom Section: STATUS & TIMER (Unified Look) */}
            <div className="p-4 flex flex-col items-center justify-center h-24">
                {status.endDate ? (
                    <>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">
                            {isOverdue ? "DUE TIME PASSED" : status.text === "RESERVED" ? "RESERVATION ENDS IN" : "DUE IN"}
                        </p>
                        <p className={`text-4xl font-extrabold ${status.color} tracking-tight ${isOverdue ? 'text-red-700 animate-pulse' : 'animate-pulse'}`}>
                            {timeRemaining || "OVERDUE"}
                        </p>
                    </>
                ) : (
                    <>
                        <p className="text-sm font-medium text-gray-500 uppercase tracking-widest">
                            {keyData.reservedBy ? "RESERVED" : "STATUS"}
                        </p>
                        <p className={`text-4xl font-extrabold text-green-600 tracking-tight`}>
                            Available
                        </p>
                        <p className="text-sm font-medium text-gray-500 mt-1">Ready to Check Out</p>
                    </>
                )}
            </div>
        </Card>
    );
}

// Main Page Component
export default function KeyStatusPage() {
    const [keys, setKeys] = useState(null);
    const [loading, setLoading] = useState(true);

    // Fetch all keys (UNCHANGED)
    useEffect(() => {
        const keysRef = ref(database, 'Keys');
        const unsubscribe = onValue(keysRef, (snapshot) => {
            setKeys(snapshot.val() || {});
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const keysArray = keys ? Object.entries(keys).map(([id, data]) => ({ id, ...data })) : [];

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Key Availability Status
            </h1>
            <p className="text-lg text-gray-700">
                View the real-time status of all keys in the system.
            </p>

            {loading && (
                <p>Loading status...</p>
            )}

            {!loading && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {keysArray.map((key) => (
                        <PortalStatusCard key={key.id} keyId={key.id} keyData={key} />
                    ))}
                </div>
            )}
        </div>
    );
}