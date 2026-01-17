// /home/makima/Projects/keyfiroom-app/app/(app)/portal/status/page.js

"use client";

import { useState, useEffect } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import Card from '@/components/Card';
import { KeyIcon, ClockIcon } from '@heroicons/react/24/solid'; // Added ClockIcon for list view
import { formatTimeRemaining } from '@/lib/utils';
// --- NEW IMPORT: Centralized Status Logic ---
import { getKeyStatusInfo } from '@/lib/keyStatusUtils';
// ------------------------------------------

// Configuration Note (Logic is already centralized in utils)
const RESERVATION_POLICY_NOTE = `Reservations are held strictly until their designated start time, plus a short grace period. If a key's status changes from 'Reserved' to 'Available', it means the scheduled reservation has been cancelled or expired.`;

// Component to handle the live timer and display as a LIST ITEM
function PortalStatusListItem({ keyId, keyData }) {
    const [timeRemaining, setTimeRemaining] = useState("");
    
    // --- USE CENTRALIZED LOGIC ---
    const statusInfo = getKeyStatusInfo(keyData); 
    const status = { 
        ...statusInfo, 
        color: statusInfo.colorClass,
        text: statusInfo.text 
    }; 
    // -----------------------------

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

    const isOverdue = status.text === "OVERDUE";
    const isReserved = status.text === "RESERVED";
    const isAvailable = status.text === "AVAILABLE";
    
    // Determine the descriptive text
    let timerLabel = "";
    if (isOverdue) timerLabel = "Time Passed";
    else if (isReserved) timerLabel = "Ends In";
    else if (status.isHeld) timerLabel = "Due In";

    return (
        <li className={`py-3 px-2 flex justify-between items-center transition-colors ${isOverdue ? 'bg-red-50/70 border-l-4 border-red-600 rounded-r-md' : 'hover:bg-gray-50'}`}>
            
            {/* Left Side: Key ID and Name */}
            <div className="flex items-center gap-3 flex-1 min-w-0">
                <KeyIcon className={`w-5 h-5 ${status.color}`} />
                <div>
                    <p className="font-semibold text-gray-900">{keyId}</p>
                    <p className="text-xs text-gray-500 truncate">{keyData.name || "Classroom Key"}</p>
                </div>
            </div>

            {/* Right Side: Status and Timer */}
            <div className="flex items-center gap-4 text-right">
                
                {isAvailable ? (
                    // Available Status
                    <div className="min-w-[100px]">
                        <p className="text-sm font-bold text-green-600 uppercase">Available</p>
                        <p className="text-xs text-gray-500">{status.note ? 'Expired Res.' : 'Ready'}</p>
                    </div>
                ) : (
                    // Active Status (Borrowed/Reserved)
                    <div className="min-w-[100px]">
                        <p className={`text-xs font-bold uppercase ${status.color}`}>
                            {isReserved ? "RESERVED" : isOverdue ? "OVERDUE" : "BORROWED"}
                        </p>
                        <p className={`text-base font-extrabold ${status.color} tracking-tight`}>
                            {isOverdue ? timeRemaining : timeRemaining || timerLabel}
                        </p>
                    </div>
                )}
            </div>
        </li>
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
    
    // Sort keys: Overdue > Borrowed > Reserved > Available
    const sortedKeys = keysArray.sort((a, b) => {
        const statusA = getKeyStatusInfo(a).text;
        const statusB = getKeyStatusInfo(b).text;
        const order = ["OVERDUE", "BORROWED", "RESERVED", "AVAILABLE"];
        return order.indexOf(statusA) - order.indexOf(statusB);
    });

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Key Availability Status
            </h1>
            <p className="text-lg text-gray-700">
                View the real-time status of all keys in the system in a quick list format.
            </p>

            {loading && (
                <p>Loading status...</p>
            )}

            {!loading && (
                <Card className="shadow-lg">
                    {/* Render as a List View (ul) */}
                    <ul className="divide-y divide-gray-200">
                        {sortedKeys.map((key) => (
                            <PortalStatusListItem key={key.id} keyId={key.id} keyData={key} />
                        ))}
                    </ul>
                </Card>
            )}
            
            {/* --- Public Note on Reservation Policy --- */}
            <div className="pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-500 italic">
                    <span className="font-semibold text-brand-maroon">Note on Reservations:</span> {RESERVATION_POLICY_NOTE}
                </p>
            </div>
        </div>
    );
}