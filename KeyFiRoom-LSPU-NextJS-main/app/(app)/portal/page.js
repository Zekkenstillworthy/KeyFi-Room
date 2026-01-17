// app/(app)/portal/page.js

"use client";

import { useState, useEffect, useMemo } from 'react';
// --- FIX: Import the missing functions ---
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo, limitToLast, push, set } from 'firebase/database';
// ------------------------------------------
import { useAuth } from '@/lib/AuthContext';
import { formatTime } from '@/lib/utils'; 
// --- NEW IMPORT: Centralized Status Logic ---
import { getKeyStatusInfo } from '@/lib/keyStatusUtils'; 
// ------------------------------------------

import Card from '@/components/Card';
import KeyStatusCard from '@/components/KeyStatusCard';
import Button from '@/components/Button';
import Select from '@/components/Select';
import Label from '@/components/Label';
import Input from '@/components/Input';
// --- NEW IMPORT: Image for the logo ---
import Image from 'next/image'; 

// Import icons for visual clarity
import { KeyIcon, CalendarIcon, ListBulletIcon, CheckCircleIcon } from '@heroicons/react/24/solid';

export default function DashboardPage() {
    const { userProfile } = useAuth();
    const [keys, setKeys] = useState({});
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [requestSuccess, setRequestSuccess] = useState(false);

    // --- STATES FOR INTEGRATED FORM (MODIFIED) ---
    const [requestType, setRequestType] = useState('IMMEDIATE');
    const [selectedKeyId, setSelectedKeyId] = useState('');
    
    // NEW DURATION STATES
    const [durationInput, setDurationInput] = useState('2'); // Holds the value (string for manual/select)
    const [durationMode, setDurationMode] = useState('preset'); // 'preset' or 'manual'
    
    const [reservationDate, setReservationDate] = useState(new Date().toISOString().substring(0, 10));
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('11:00');
    
    const today = new Date().toISOString().substring(0, 10);
    // --- END NEW STATES ---

    // Fetch keys & logs (UNCHANGED)
    useEffect(() => {
        const keysRef = ref(database, 'Keys');
        const unsubscribeKeys = onValue(keysRef, (snapshot) => {
            setKeys(snapshot.val() || {});
            setLoading(false);
        });
        
        if (userProfile?.borrowerId) {
            const logsRef = query(ref(database, 'Logs'), orderByChild('borrowerId'), equalTo(userProfile.borrowerId), limitToLast(5));
            const unsubscribeLogs = onValue(logsRef, (snapshot) => {
                const logsData = [];
                snapshot.forEach(child => { logsData.push({ id: child.key, ...child.val() }); });
                setLogs(logsData.reverse());
            });
            return () => { unsubscribeKeys(); unsubscribeLogs(); };
        }
        return () => unsubscribeKeys();
    }, [userProfile]);

    // Get active keys, reservations, and available keys (UNCHANGED REFRACTORED LOGIC)
    const { activeKeys, upcomingReservations, availableKeys } = useMemo(() => {
        if (!keys || !userProfile) return { activeKeys: [], upcomingReservations: [], availableKeys: [] };
        
        const activeKeysList = [];
        const reservationsList = [];
        const availableList = [];
        const myId = userProfile.borrowerId;

        Object.entries(keys).forEach(([keyId, keyData]) => {
            const keyWithId = { ...keyData, id: keyId };
            
            const statusInfo = getKeyStatusInfo(keyWithId);

            if (keyData.holderId === myId) {
                activeKeysList.push(keyWithId);
            } else if (statusInfo.text === 'RESERVED' && keyData.reservedBy === myId) {
                reservationsList.push(keyWithId);
            } else if (statusInfo.text === 'AVAILABLE' || statusInfo.text === 'OVERDUE' || statusInfo.text === 'BORROWED') {
                if (!keyData.holderId && !keyData.reservedBy) { 
                    availableList.push(keyWithId);
                }
            }
        });
        
        return { 
            activeKeys: activeKeysList, 
            upcomingReservations: reservationsList, 
            availableKeys: availableList 
        };
    }, [keys, userProfile]);

// --- LOGIC TO SUBMIT REQUEST TO ADMIN QUEUE (FINAL MODIFICATION) ---
    const handleSubmitRequest = async (e) => {
        e.preventDefault();
        if (!selectedKeyId) return;

        setIsProcessing(true);
        let requestPayload = {};
        let error = '';

        try {
            if (requestType === 'IMMEDIATE') {
                // ... (Immediate Checkout logic remains unchanged) ...
                const durationValue = durationMode === 'manual' ? parseFloat(durationInput) : parseInt(durationInput);

                if (isNaN(durationValue) || durationValue <= 0) { error = 'Duration must be a positive number of hours.'; }

                if (!error) {
                    requestPayload = {
                        action: "CHECKOUT",
                        keyId: selectedKeyId,
                        borrowerId: userProfile.borrowerId,
                        borrowerName: userProfile.fullName,
                        duration: durationValue, // Use the dynamically calculated value
                    };
                }
            } else { // RESERVE (FINAL VALIDATION FIX)
                
                // --- 1. Construct Dates in Local Time ---
                let startDate = new Date(`${reservationDate}T${startTime}:00`); 
                let endDate = new Date(`${reservationDate}T${endTime}:00`);
                
                // --- 2. Check for Cross-Day Roll-over ---
                // If the end time is earlier than the start time, assume it rolls over to the next day.
                if (endDate.getTime() <= startDate.getTime()) {
                    endDate.setDate(endDate.getDate() + 1);
                }

                // --- 3. Validation Checks ---
                if (startDate.getTime() < new Date().getTime()) { 
                    error = 'Reservation Start Time must be in the future.'; 
                } else if (endDate.getTime() <= startDate.getTime()) {
                    // This should theoretically only catch 0-duration, but kept for strict safety
                    error = 'Reservation End Time must be strictly after Start Time.';
                }

                // --- 4. Final Payload Construction ---
                if (!error) {
                    // Convert to UTC/ISO standard for storage, removing the 'Z' if needed, but using UTC for standard logging
                    const startISO = startDate.toISOString(); 
                    const endISO = endDate.toISOString(); 
                    
                    requestPayload = {
                        action: "RESERVE",
                        keyId: selectedKeyId,
                        borrowerId: userProfile.borrowerId,
                        borrowerName: userProfile.fullName,
                        reservationStart: startISO,
                        reservationEnd: endISO,
                    };
                }
            }

            if (error) {
                alert(`Request Error: ${error}`);
                setIsProcessing(false); 
                return;
            }
            
            // 1. Write the request to the dedicated Requests node (UNCHANGED)
            const requestsRef = ref(database, 'Requests');
            const newRequestRef = push(requestsRef);
            await set(newRequestRef, {
                ...requestPayload,
                timestamp: new Date().toISOString(),
                status: 'PENDING',
            });
            
            // 2. Clear fields and show success (UNCHANGED)
            setSelectedKeyId('');
            setRequestSuccess(true); 

        } catch (err) {
            alert('Failed to submit request. Please try again.');
            console.error("Request submission failed:", err);
        } finally {
            setIsProcessing(false);
        }
    };
    // --- END FINAL MODIFIED LOGIC ---


    if (loading || !userProfile) {
        return <p className="p-8 text-center">Loading dashboard...</p>;
    }

    const hasActiveItems = activeKeys.length > 0 || upcomingReservations.length > 0;
    
    if (requestSuccess) {
        return (
            <Card className="text-center max-w-lg mx-auto p-12">
                <CheckCircleIcon className="w-20 h-20 mx-auto text-green-500"/>
                <h2 className="text-3xl font-bold text-gray-800 mt-4">Request Submitted!</h2>
                <p className="text-lg text-gray-600 mt-2">
                    Your request has been sent to the key keeper for review.
                </p>
                <Button onClick={() => setRequestSuccess(false)} className="mt-6">
                    Return to Dashboard
                </Button>
            </Card>
        );
    }

    return (
        <div className="space-y-6 md:space-y-8">
            {/* --- MODERN HEADER (MODIFIED FOR ROTATING LOGO & BACKGROUND) --- */}
            <div className="relative bg-gradient-to-r from-brand-maroon-700 via-brand-maroon-800 to-brand-maroon-900 rounded-2xl p-6 md:p-8 shadow-xl overflow-hidden">
                
                {/* 1. BACKGROUND KEY SILHOUETTE */}
                <KeyIcon className="absolute top-1/2 left-1/2 w-48 h-48 md:w-64 md:h-64 text-white/10 transform -translate-x-1/2 -translate-y-1/2 rotate-45 pointer-events-none" />
                
                {/* 2. CONTENT (Ensure content is z-10) */}
                <div className="relative z-10">
                    <div className="flex items-center mb-4">
                        
                        <div>
                            <h1 className="text-2xl md:text-4xl font-bold text-white mb-2">
                                Welcome back, {userProfile.fullName.split(' ')[0]}! 
                            </h1>
                            <p className="text-brand-maroon-100 text-sm md:text-base">
                                Manage your keys and track your borrowing history
                            </p>
                        </div>
                    </div>
                </div>
            </div>
            {/* --- END MODIFIED HEADER --- */}
            
            {/* --- SECTION 1: STATUS OVERVIEW (TOP) (UNCHANGED) --- */}
            <Card className="bg-white/80 backdrop-blur-sm border-2 border-brand-maroon-200 shadow-xl hover:shadow-2xl transition-shadow duration-300">
                <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent flex items-center gap-2 mb-6">
                    <KeyIcon className="w-6 h-6 text-brand-maroon-700"/> My Current Status
                </h2>
                
                {hasActiveItems ? (
                    <div className="space-y-3">
                        {activeKeys.map(key => (
                            <KeyStatusCard key={key.id} keyData={key} />
                        ))}
                        {upcomingReservations.map(key => (
                            <KeyStatusCard key={key.id} keyData={key} />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8 px-4">
                        <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 rounded-full flex items-center justify-center mx-auto mb-4">
                            <KeyIcon className="w-8 h-8 text-gray-500" />
                        </div>
                        <p className="font-semibold text-gray-800 text-lg">No active keys or reservations</p>
                        <p className="text-sm mt-1">Use the request form below to borrow a key.</p>
                    </div>
                )}
            </Card>

            {/* --- SECTION 2 & 3: REQUEST FORM AND HISTORY (TWO COLUMNS) --- */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 md:gap-8">
                
                {/* --- COLUMN 1: NEW REQUEST FORM --- */}
                <Card className="bg-white/90 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-shadow duration-300">
                    <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent flex items-center gap-2 mb-6 pb-3 border-b-2 border-gray-100">
                        <CalendarIcon className="w-6 h-6 text-brand-maroon-700"/> Key Request Form
                    </h2>
                    
                    <form onSubmit={handleSubmitRequest} className="space-y-5">
                        
                        {/* Key Selection (UNCHANGED) */}
                        <div>
                            <Label htmlFor="req-key-select" className="text-sm font-semibold text-gray-700">Select Key to Request</Label>
                            <Select id="req-key-select" value={selectedKeyId} onChange={(e) => setSelectedKeyId(e.target.value)} required>
                                <option value="">-- Choose a key ({availableKeys.length} available) --</option>
                                {availableKeys.map(key => (
                                    <option key={key.id} value={key.id}>{key.name} ({key.id})</option>
                                ))}
                            </Select>
                        </div>

                        {/* Request Type Toggle (UNCHANGED) */}
                        <div className="flex flex-col sm:flex-row gap-3 border-t-2 border-gray-100 pt-5">
                            <Button
                                type="button"
                                onClick={() => setRequestType('IMMEDIATE')}
                                className={`flex-1 font-semibold transition-all duration-300 ${
                                    requestType === 'IMMEDIATE' 
                                        ? 'bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-800 shadow-lg transform scale-[1.02]' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md border border-gray-300'
                                }`}
                            >
                                 Immediate Checkout
                            </Button>
                            <Button
                                type="button"
                                onClick={() => setRequestType('RESERVE')}
                                className={`flex-1 font-semibold transition-all duration-300 ${
                                    requestType === 'RESERVE' 
                                        ? 'bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-800 shadow-lg transform scale-[1.02]' 
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:shadow-md border border-gray-300'
                                }`}
                            >
                                 Future Reservation
                            </Button>
                        </div>
                        
                        {/* Conditional Input Forms */}
                        {requestType === 'IMMEDIATE' ? (
                            // --- IMMEDIATE CHECKOUT (UPDATED DURATION INPUT) ---
                            <div className="p-5 bg-gradient-to-br from-brand-maroon-50 to-brand-gold-50/30 rounded-xl border-2 border-brand-maroon-200 shadow-inner space-y-3">
                                
                                <Label htmlFor="duration-mode" className="text-sm font-semibold text-gray-700">Set Duration (Hours)</Label>
                                <Select 
                                    id="duration-mode" 
                                    value={durationMode} 
                                    onChange={(e) => { setDurationMode(e.target.value); setDurationInput(e.target.value === 'preset' ? '2' : ''); }}
                                >
                                    <option value="preset">Preset Hours</option>
                                    <option value="manual">Manual Input</option>
                                </Select>

                                {durationMode === 'preset' ? (
                                    <Select 
                                        id="duration-select" 
                                        value={durationInput} 
                                        onChange={(e) => setDurationInput(e.target.value)} 
                                        required 
                                        className="mt-2"
                                    >
                                        <option value="1">1 Hour</option>
                                        <option value="2">2 Hours (Recommended)</option>
                                        <option value="4">4 Hours</option>
                                    </Select>
                                ) : (
                                    <>
                                        <Input 
                                            type="number" 
                                            id="manual-duration" 
                                            value={durationInput} 
                                            onChange={(e) => setDurationInput(e.target.value)} 
                                            placeholder="Enter hours (e.g., 1.5)"
                                            step="0.1"
                                            min="0.1"
                                            required 
                                            className="mt-2"
                                        />
                                        <p className="text-xs text-gray-500 mt-1">Max recommended is 8 hours.</p>
                                    </>
                                )}
                            </div>
                            // --- END IMMEDIATE CHECKOUT UPDATE ---
                        ) : (
                            // RESERVATION FORM (UNCHANGED)
                            <div className="p-5 bg-gradient-to-br from-brand-maroon-50 to-brand-gold-50/30 rounded-xl border-2 border-brand-maroon-200 shadow-inner space-y-4">
                                <h3 className="font-bold text-brand-maroon-800 flex items-center gap-2">
                                    <CalendarIcon className="w-5 h-5" />
                                    Reservation Time Slot
                                </h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div className="sm:col-span-2">
                                        <Label htmlFor="res-date" className="text-sm font-semibold text-gray-700">Date</Label>
                                        <Input type="date" id="res-date" value={reservationDate} onChange={(e) => setReservationDate(e.target.value)} min={today} required className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="res-start" className="text-sm font-semibold text-gray-700">Start Time</Label>
                                        <Input type="time" id="res-start" value={startTime} onChange={(e) => setStartTime(e.target.value)} required className="mt-1" />
                                    </div>
                                    <div>
                                        <Label htmlFor="res-end" className="text-sm font-semibold text-gray-700">End Time</Label>
                                        <Input type="time" id="res-end" value={endTime} onChange={(e) => setEndTime(e.target.value)} required className="mt-1" />
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <Button 
                            type="submit" 
                            className="w-full bg-gradient-to-r from-brand-maroon-700 via-brand-maroon-800 to-brand-maroon-900 hover:from-brand-maroon-800 hover:via-brand-maroon-900 hover:to-brand-maroon-950 shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 font-semibold text-base" 
                            disabled={isProcessing}
                        >
                           {isProcessing ? '⏳ Submitting...' : ' Submit Request to Admin'}
                        </Button>
                    </form>
                </Card>

                {/* --- COLUMN 2: RECENT ACTIVITY (UNCHANGED) --- */}
                <div className="space-y-6">

                    <Card className="bg-white/90 backdrop-blur-sm shadow-xl hover:shadow-2xl transition-shadow duration-300">
                        <h2 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent flex items-center gap-2 mb-6">
                            <ListBulletIcon className="w-6 h-6 text-brand-maroon-700"/> My Recent Activity
                        </h2>
                        {logs.length > 0 ? (
                            <>
                                <ul className="divide-y divide-gray-200">
                                    {logs.map(log => (
                                        <li key={log.id} className="py-4 hover:bg-gray-50/50 transition-colors duration-200 rounded-lg px-2">
                                            <div className="flex justify-between items-start">
                                                <div className="flex-1">
                                                    <p className="font-semibold text-gray-900 mb-1">
                                                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold mr-2 ${
                                                            log.action === 'CHECKOUT' ? 'bg-red-100 text-red-700' : 
                                                            (log.action === 'RESERVE' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700')
                                                        }`}>
                                                            {log.action}
                                                        </span>
                                                        {log.keyId}
                                                    </p>
                                                    <p className="text-xs text-gray-500 ml-1">
                                                        {new Date(log.timestamp).toLocaleString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                                <div className="mt-6 pt-4 border-t border-gray-200">
                                    <a 
                                        href="/portal/history" 
                                        className="block text-center py-3 px-4 bg-gradient-to-r from-brand-maroon-50 to-brand-gold-50 hover:from-brand-maroon-100 hover:to-brand-gold-100 rounded-xl text-sm font-bold text-brand-maroon-700 hover:text-brand-maroon-900 transition-all duration-300 border-2 border-brand-maroon-200 hover:border-brand-maroon-300 hover:shadow-md"
                                    >
                                        View All History →
                                    </a>
                                </div>
                            </>
                        ) : (
                            <div className="text-center py-8">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <ListBulletIcon className="w-8 h-8 text-gray-400" />
                                </div>
                                <p className="text-gray-600 font-medium">No activity recorded yet</p>
                                <p className="text-sm text-gray-500 mt-1">Your key transactions will appear here</p>
                            </div>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}