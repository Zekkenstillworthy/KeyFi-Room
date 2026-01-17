// /app/admin/key/[keyId]/page.js

"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo, limitToLast } from 'firebase/database';
import Card from '@/components/Card';
import { KeyIcon, UserIcon, ClockIcon, ListBulletIcon, ArrowLeftIcon, CalendarIcon, ArrowRightIcon } from '@heroicons/react/24/solid';
import Link from 'next/link'; 
import { getKeyStatusInfo } from '@/lib/keyStatusUtils'; 

// --- NEW COMPONENT: Display Time Remaining (Included for completeness) ---
const TimeRemainingDisplay = ({ timestamp }) => {
    const [timeLeft, setTimeLeft] = useState(null);

    useEffect(() => {
        if (!timestamp) return;

        const calculateTime = () => {
            const end = new Date(timestamp).getTime();
            const now = new Date().getTime();
            const diff = end - now;

            if (diff <= 0) {
                setTimeLeft("Time Expired");
                return;
            }

            const totalSeconds = Math.floor(diff / 1000);
            const hours = Math.floor(totalSeconds / 3600);
            const minutes = Math.floor((totalSeconds % 3600) / 60);
            const seconds = totalSeconds % 60;

            setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
        };

        calculateTime();
        const interval = setInterval(calculateTime, 1000);
        return () => clearInterval(interval);
    }, [timestamp]);

    const isExpired = timeLeft === "Time Expired";
    const baseClasses = "text-lg font-bold";

    return (
        <span className={`${baseClasses} ${isExpired ? 'text-red-600' : 'text-gray-900'}`}>
            {timeLeft || 'Calculating...'}
        </span>
    );
};
// --- END NEW COMPONENT ---


// Helper to determine badge color for logs (Reuse existing logic)
const getActionTagColor = (action) => {
    if (action === 'CHECKOUT' || action === 'FULFILLED_CHECKOUT') return 'bg-red-100 text-red-700';
    if (action === 'RETURN') return 'bg-green-100 text-green-700';
    if (action === 'RESERVE') return 'bg-purple-100 text-purple-700';
    if (action.includes('CANCELLED')) return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
};


export default function KeyDetailPage() {
    const params = useParams();
    const keyId = params.keyId;

    const [keyData, setKeyData] = useState(null);
    const [keyLogs, setKeyLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fetch this specific key's data
    useEffect(() => {
        if (!keyId) return;
        let keyFetched = false;
        let logsFetched = false;

        const checkComplete = () => {
            if (keyFetched && logsFetched) { 
                setLoading(false);
            }
        };

        const keyRef = ref(database, `Keys/${keyId}`);
        const unsubscribeKey = onValue(keyRef, (snapshot) => {
            setKeyData(snapshot.val());
            keyFetched = true;
            checkComplete();
        });

        // 2. Fetch all logs for this specific key (Limit to last 20)
        const logsRef = query(
            ref(database, 'Logs'),
            orderByChild('keyId'),
            equalTo(keyId),
            limitToLast(20) // Added limit for performance
        );
        
        const unsubscribeLogs = onValue(logsRef, (snapshot) => {
            const logsData = [];
            snapshot.forEach(child => {
                logsData.push({ id: child.key, ...child.val() });
            });
            setKeyLogs(logsData.reverse());
            logsFetched = true;
            checkComplete();
        });

        return () => { unsubscribeKey(); unsubscribeLogs(); };
    }, [keyId]);

    if (!keyId) {
         return <p className="p-8 text-center text-red-600 font-bold">Navigation Error: No Key ID specified.</p>;
    }
    
    if (loading) {
        return <p className="p-8 text-center">Loading key details for ID: {keyId}...</p>;
    }
    
    if (!keyData) {
        return <p className="p-8 text-center text-red-600">Error: Key **{keyId}** not found in the database.</p>;
    }

    const statusInfo = getKeyStatusInfo(keyData); // Use the global helper
    const hasHolder = !!keyData.holderId;
    const isReserved = !!keyData.reservedBy;
    const timeTarget = keyData.returnTime || keyData.reservationEnd;

    return (
        <div className="space-y-8">
            {/* --- BACK TO KEY LIST NAVIGATION --- */}
            <Link href="/admin/keys" className="text-sm font-semibold text-gray-600 hover:text-brand-maroon-700 flex items-center gap-1 transition-colors">
                <ArrowLeftIcon className="w-4 h-4" />
                Back to Key List
            </Link>
            {/* ---------------------------------- */}

            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-2">
                <KeyIcon className="w-8 h-8 text-brand-maroon"/> Key Profile: <span className="text-brand-maroon">{keyData.name || keyId}</span>
            </h1>

            {/* --- GRID LAYOUT (Status and Details) --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                
                {/* --- COLUMN 1: CURRENT STATUS CARD --- */}
                <Card className={`p-6 space-y-4 shadow-xl border-l-8 ${statusInfo.color === 'green' ? 'border-green-500' : statusInfo.color === 'red' ? 'border-red-500' : 'border-purple-500'}`}>
                    <h3 className="text-xl font-bold text-gray-800">Current Status</h3>
                    
                    <div className="flex items-center justify-between text-lg">
                        <span className="font-semibold text-gray-700">Status</span>
                        <span className={`font-extrabold text-xl ${statusInfo.color === 'green' ? 'text-green-600' : statusInfo.color === 'red' ? 'text-red-600' : 'text-purple-600'}`}>
                            {statusInfo.text}
                        </span>
                    </div>

                    {/* Holder/Reserved By Info */}
                    {(hasHolder || isReserved) && (
                        <div className="pt-4 border-t border-gray-100 space-y-3">
                            <h4 className="font-bold text-brand-maroon-700 flex items-center gap-2">
                                <UserIcon className="w-5 h-5"/> {hasHolder ? 'CURRENT HOLDER' : 'RESERVED BY'}
                            </h4>
                            
                            <p className="text-lg font-semibold text-gray-900">
                                {hasHolder ? keyData.holderName : keyData.reservedByName}
                            </p>
                            
                            {/* Link to Borrower Details */}
                            <Link 
                                href={`/admin/borrowers/${hasHolder ? keyData.holderId : keyData.reservedBy}`} 
                                className="text-sm text-blue-600 hover:text-blue-800 transition-colors flex items-center gap-1"
                            >
                                View Borrower Profile 
                                <ArrowRightIcon className="w-4 h-4"/>
                            </Link>
                        </div>
                    )}

                    {/* Time Remaining/Due Time (Using TimeRemainingDisplay) */}
                    {timeTarget && (
                        <div className="flex flex-col gap-1 border-t pt-4">
                            <p className="text-sm text-gray-500 font-semibold flex items-center gap-2">
                                <ClockIcon className="w-5 h-5"/> 
                                {hasHolder ? 'Time Remaining (Due):' : 'Time until Slot Start:'}
                            </p>
                            <TimeRemainingDisplay timestamp={timeTarget} />
                            <p className="text-xs text-gray-500 mt-1">
                                Target Time: {new Date(timeTarget).toLocaleTimeString()}
                            </p>
                        </div>
                    )}
                </Card>

                {/* --- CARD 2: KEY DETAILS & LOCATION --- */}
                <Card className="p-6 space-y-3 shadow-xl">
                    <h3 className="text-xl font-bold text-gray-800 border-b pb-2">Key Properties</h3>
                    <div className="text-sm">
                        <p className="font-semibold text-gray-700">Name</p>
                        <p className="text-gray-900">{keyData.name}</p>
                    </div>
                    <div className="text-sm">
                        <p className="font-semibold text-gray-700">Key ID</p>
                        <p className="font-mono text-gray-900">{keyData.id}</p>
                    </div>
                    <div className="text-sm">
                        <p className="font-semibold text-gray-700">Description</p>
                        <p className="text-gray-900">{keyData.description || 'N/A'}</p>
                    </div>
                    <div className="text-sm">
                        <p className="font-semibold text-gray-700">Location</p>
                        <p className="text-gray-900">{keyData.location || 'N/A'}</p>
                    </div>
                    <div className="text-sm">
                        <p className="font-semibold text-gray-700">Available For</p>
                        <p className="text-gray-900">{keyData.intendedFor || 'All Borrowers'}</p>
                    </div>
                </Card>
            </div>
            
             {/* --- SECTION 3: KEY TRANSACTION HISTORY (LOGS) --- */}
            <Card className="shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-4 border-b pb-2">
                    <ListBulletIcon className="w-6 h-6 text-brand-maroon-700" /> Key Transaction History (Last {keyLogs.length})
                </h2>
                
                {keyLogs.length === 0 ? (
                    <p className="py-4 text-center text-gray-600">No transaction history found for this key.</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {keyLogs.map(log => (
                            <li key={log.id} className="py-4 flex justify-between items-start hover:bg-gray-50/50 transition-colors duration-200 rounded-lg px-2">
                                <div className="flex-1">
                                    <p className="font-semibold text-gray-900 mb-1">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold mr-2 ${getActionTagColor(log.action)}`}>
                                            {log.action}
                                        </span>
                                        <Link 
                                            href={`/admin/borrowers/${log.borrowerId}`} 
                                            className="text-blue-600 hover:text-blue-800 hover:underline transition-colors"
                                        >
                                            {log.borrowerName} ({log.borrowerId})
                                        </Link>
                                    </p>
                                    {(log.duration || log.reservationStart) && (
                                        <p className="text-xs text-gray-600 ml-1">
                                            {log.action.includes('CHECKOUT') && log.duration && `Duration: ${log.duration} hours`}
                                            {log.action.includes('RESERVE') && `Slot: ${new Date(log.reservationStart).toLocaleString()} - ${new Date(log.reservationEnd).toLocaleString()}`}
                                        </p>
                                    )}
                                </div>
                                <div className="text-right">
                                    <p className="text-sm text-gray-500">
                                        <ClockIcon className="w-4 h-4 inline-block align-text-bottom mr-1"/>
                                        {new Date(log.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

        </div>
    );
}