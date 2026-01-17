// /app/admin/borrowers/[borrowerId]/page.js

"use client";

import { useState, useEffect } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo, limitToLast } from 'firebase/database';
import Card from '@/components/Card';
import { UserCircleIcon, QrCodeIcon, ClockIcon, ListBulletIcon, ArrowLeftIcon, PhoneIcon, KeyIcon } from '@heroicons/react/24/solid';
import Link from 'next/link';
import QRCode from 'react-qr-code';
import { getKeyStatusInfo } from '@/lib/keyStatusUtils'; 
// --- REUSABLE COMPONENT IMPORT ---
import KeyCountdownEntry from '@/components/KeyCountdownEntry'; 
// ---------------------------------

// Helper to determine badge color for logs (UNCHANGED)
const getActionTagColor = (action) => {
    if (action === 'CHECKOUT' || action === 'FULFILLED_CHECKOUT') return 'bg-red-100 text-red-700';
    if (action === 'RETURN') return 'bg-green-100 text-green-700';
    if (action === 'RESERVE') return 'bg-purple-100 text-purple-700';
    if (action.includes('CANCELLED')) return 'bg-yellow-100 text-yellow-700';
    return 'bg-gray-100 text-gray-700';
};

export default function BorrowerDetailPage({ params }) {
    const borrowerId = params.borrowerId; 
    const [borrower, setBorrower] = useState(null);
    const [logs, setLogs] = useState([]);
    const [activeKeys, setActiveKeys] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fetch Borrower Details, Logs, and Active Keys (Optimized Logic)
    useEffect(() => {
        if (!borrowerId) {
            setLoading(false);
            return;
        }

        let userFetched = false;
        let logsFetched = false;
        let keysFetched = false; 

        const checkComplete = () => {
            if (userFetched && logsFetched && keysFetched) { 
                setLoading(false);
            }
        };

        // A. Fetch User Details
        const usersRef = query(ref(database, 'Borrowers'), orderByChild('borrowerId'), equalTo(borrowerId));
        const unsubscribeUser = onValue(usersRef, (snapshot) => {
            let foundUser = null;
            snapshot.forEach(child => { foundUser = { uid: child.key, ...child.val() }; });
            setBorrower(foundUser);
            userFetched = true;
            if (!foundUser) setLoading(false); 
            else checkComplete();
        });

        // B. Fetch Recent Logs (last 10)
        const logsRef = query(
            ref(database, 'Logs'), 
            orderByChild('borrowerId'), 
            equalTo(borrowerId), 
            limitToLast(10)
        );
        const unsubscribeLogs = onValue(logsRef, (snapshot) => {
            const logsData = [];
            snapshot.forEach(child => { logsData.push({ id: child.key, ...child.val() }); });
            setLogs(logsData.reverse()); 
            logsFetched = true;
            checkComplete();
        });
        
        // C. Fetch Active Keys
        const allKeysRef = ref(database, 'Keys');
        const unsubscribeKeys = onValue(allKeysRef, (snapshot) => {
            const allKeysData = snapshot.val() || {};
            const keysList = [];
            
            Object.entries(allKeysData).forEach(([keyId, keyData]) => {
                const keyWithId = { id: keyId, ...keyData };
                const statusInfo = getKeyStatusInfo(keyWithId);

                // Filter for keys held OR reserved by the current borrower ID
                if (keyData.holderId === borrowerId || (statusInfo.isReserved && keyData.reservedBy === borrowerId)) {
                    keysList.push(keyWithId);
                }
            });
            setActiveKeys(keysList);
            keysFetched = true;
            checkComplete();
        });

        return () => { 
            unsubscribeUser(); 
            unsubscribeLogs(); 
            unsubscribeKeys();
        };
    }, [borrowerId]);

    // RENDER LOGIC: Handles all error/loading states first (UNCHANGED)
    if (!borrowerId) {
         return (
             <p className="p-8 text-center text-red-600 font-bold">
                Navigation Error: No Borrower ID specified in the URL. Please return to the list.
             </p>
        );
    }
    
    if (loading) {
        return <p className="p-8 text-center">Loading borrower details for ID: {borrowerId}...</p>;
    }
    
    if (!borrower) {
        return <p className="p-8 text-center text-red-600">Error: Borrower **{borrowerId}** not found in the database.</p>;
    }

    return (
        <div className="space-y-8">
            <Link href="/admin/borrowers" className="text-sm font-semibold text-gray-600 hover:text-brand-maroon-700 flex items-center gap-1 transition-colors">
                <ArrowLeftIcon className="w-4 h-4" />
                Back to Borrowers List
            </Link>

            <h1 className="text-3xl font-bold text-gray-900">
                Borrower Profile: <span className="text-brand-maroon">{borrower.fullName}</span>
            </h1>

            {/* --- GRID LAYOUT (Profile Details and QR Code) --- */}
            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 lg:gap-8">
                
                {/* --- CARD 1: USER DETAILS & ACTIVE KEYS (MODIFIED) --- */}
                <Card className="lg:col-span-1 p-6 space-y-6">
                    {/* ... User Info (UNCHANGED) ... */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        <UserCircleIcon className="w-20 h-20 text-brand-maroon-600 flex-shrink-0" />
                        <div className="space-y-1 text-center sm:text-left">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {borrower.fullName}
                            </h2>
                            <p className="text-lg text-gray-600">{borrower.role}</p>
                            <p className="text-md font-semibold text-brand-maroon-700">{borrower.borrowerId}</p>
                        </div>
                    </div>
                    
                    <div className="pt-6 border-t border-gray-100">
                        <h3 className="text-xl font-semibold text-gray-800">Contact & Account</h3>
                        <div className="mt-4 space-y-3 text-sm">
                            <div className="flex flex-col">
                                <span className="font-semibold text-gray-700">Email</span>
                                <span className="text-gray-900 break-all">{borrower.email}</span>
                            </div>
                            {borrower.cellphoneNumber && (
                                <div className="flex flex-col">
                                    <span className="font-semibold text-gray-700">Phone</span>
                                    <span className="text-gray-900">{borrower.cellphoneNumber}</span>
                                </div>
                            )}
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                <span className="font-semibold text-gray-700">Email Verified</span>
                                {borrower.emailVerified ? (
                                    <span className="inline-flex items-center justify-center px-2.5 py-1 bg-green-100 text-green-700 rounded-full text-xs font-semibold w-fit">Verified</span>
                                ) : (
                                    <span className="inline-flex items-center justify-center px-2.5 py-1 bg-red-100 text-red-700 rounded-full text-xs font-semibold w-fit">Not Verified</span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* --- ACTIVE KEY STATUS SECTION (NOW USING KEYCOUNTDOWNENTRY) --- */}
                    <div className="pt-6 border-t border-gray-100">
                        <h3 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-3">
                            <KeyIcon className="w-5 h-5 text-brand-maroon-700" /> Active Keys ({activeKeys.length})
                        </h3>
                        {activeKeys.length > 0 ? (
                            <ul className="space-y-3 divide-y divide-gray-100">
                                {activeKeys.map(key => (
                                    // REUSED COMPONENT: Displays status, holder, and timer
                                    <KeyCountdownEntry 
                                        key={key.id} 
                                        keyId={key.id} 
                                        keyData={key} 
                                        className="py-3" // Add padding/styling if needed
                                    />
                                ))}
                            </ul>
                        ) : (
                            <p className="text-sm text-gray-600">This borrower currently has no active keys or reservations.</p>
                        )}
                    </div>
                    {/* --- END ACTIVE KEY STATUS SECTION --- */}
                </Card>

                {/* --- CARD 2: BORROWER QR CODE (UNCHANGED) --- */}
                <Card className="lg:col-span-2 p-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
                        <QrCodeIcon className="w-6 h-6 text-brand-maroon-700" /> Borrower ID QR Code
                    </h2>
                    <p className="text-gray-600 mb-6">
                        This QR code uniquely identifies the borrower for quick transactions in the Transaction Center.
                    </p>
                    <div className="w-full max-w-xs mx-auto p-6 bg-white rounded-lg border border-gray-200">
                        <QRCode
                            value={borrower.borrowerId} 
                            style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                            viewBox={`0 0 256 256`}
                        />
                    </div>
                    <p className="text-center mt-4 font-mono text-xl font-bold text-gray-800">
                        {borrower.borrowerId}
                    </p>
                </Card>
            </div>

            {/* --- SECTION 3: RECENT TRANSACTIONS (UNCHANGED) --- */}
            <Card className="shadow-xl">
                <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2 mb-4 border-b pb-2">
                    <ListBulletIcon className="w-6 h-6 text-brand-maroon-700" /> Recent Transactions (Last {logs.length})
                </h2>
                
                {logs.length === 0 ? (
                    <p className="py-4 text-center text-gray-600">No recent activity found for this borrower.</p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {logs.map(log => (
                            <li key={log.id} className="py-4 flex justify-between items-start hover:bg-gray-50/50 transition-colors duration-200 rounded-lg px-2">
                                <div className="flex-1">
                                    <p className="font-semibold text-gray-900 mb-1">
                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold mr-2 ${getActionTagColor(log.action)}`}>
                                            {log.action}
                                        </span>
                                        Key: <span className="font-bold">{log.keyId}</span>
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