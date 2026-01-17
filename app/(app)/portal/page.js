// app/(app)/portal/page.js

"use client";

import { useState, useEffect, useMemo } from 'react';
// --- FIX: Import the missing functions ---
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo, limitToLast, push, set } from 'firebase/database'; // ADDED query, equalTo, orderByChild, limitToLast, push, set
// ------------------------------------------
import { useAuth } from '@/lib/AuthContext';
import { formatTime } from '@/lib/utils'; 

import Card from '@/components/Card';
import KeyStatusCard from '@/components/KeyStatusCard';
import Button from '@/components/Button';
import Select from '@/components/Select';
import Label from '@/components/Label';
import Input from '@/components/Input';

// Import icons for visual clarity
import { KeyIcon, CalendarIcon, ListBulletIcon, CheckCircleIcon } from '@heroicons/react/24/solid';

export default function DashboardPage() {
    const { userProfile } = useAuth();
    const [keys, setKeys] = useState({});
    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);
    const [requestSuccess, setRequestSuccess] = useState(false);

    // --- STATES FOR INTEGRATED FORM (UNCHANGED) ---
    const [requestType, setRequestType] = useState('IMMEDIATE');
    const [selectedKeyId, setSelectedKeyId] = useState('');
    const [duration, setDuration] = useState(2); 
    const [reservationDate, setReservationDate] = useState(new Date().toISOString().substring(0, 10));
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('11:00');
    
    const today = new Date().toISOString().substring(0, 10);
    // --- END NEW STATES ---

    // Fetch keys & logs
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

    // Get active keys, reservations, and available keys (UNCHANGED)
    const { activeKeys, upcomingReservations, availableKeys } = useMemo(() => {
        if (!keys || !userProfile) return { activeKeys: [], upcomingReservations: [], availableKeys: [] };
        
        const activeKeysList = [];
        const reservationsList = [];
        const availableList = [];
        const myId = userProfile.borrowerId;
        const now = new Date().getTime();

        Object.entries(keys).forEach(([keyId, keyData]) => {
            const keyWithId = { ...keyData, id: keyId };
            
            if (keyData.holderId === myId) {
                activeKeysList.push(keyWithId);
            } else if (keyData.reservedBy === myId && new Date(keyData.reservationEnd).getTime() > now) {
                reservationsList.push(keyWithId);
            } else if (!keyData.holderId && !keyData.reservedBy) {
                availableList.push(keyWithId);
            }
        });
        
        return { 
            activeKeys: activeKeysList, 
            upcomingReservations: reservationsList, 
            availableKeys: availableList 
        };
    }, [keys, userProfile]);

    // --- LOGIC TO SUBMIT REQUEST TO ADMIN QUEUE ---
    const handleSubmitRequest = async (e) => {
        e.preventDefault();
        if (!selectedKeyId) return;

        setIsProcessing(true);
        let requestPayload = {};
        let error = '';

        try {
            if (requestType === 'IMMEDIATE') {
                if (duration < 1) { error = 'Duration must be set.'; }
                requestPayload = {
                    action: "CHECKOUT",
                    keyId: selectedKeyId,
                    borrowerId: userProfile.borrowerId,
                    borrowerName: userProfile.fullName,
                    duration: duration,
                };
            } else { // RESERVE
                const startISO = `${reservationDate}T${startTime}:00Z`; 
                const endISO = `${reservationDate}T${endTime}:00Z`;

                if (new Date(startISO) >= new Date(endISO)) { error = 'End Time must be after Start Time.'; }
                if (new Date(startISO) < new Date()) { error = 'Start Time must be in the future.'; }

                if (!error) {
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
                return;
            }
            
            // 1. Write the request to the dedicated Requests node
            const requestsRef = ref(database, 'Requests');
            const newRequestRef = push(requestsRef);
            await set(newRequestRef, {
                ...requestPayload,
                timestamp: new Date().toISOString(),
                status: 'PENDING',
            });
            
            // 2. Clear fields and show success
            setSelectedKeyId('');
            setRequestSuccess(true); 

        } catch (err) {
            alert('Failed to submit request. Please try again.');
            console.error("Request submission failed:", err);
        } finally {
            setIsProcessing(false);
        }
    };
    // --- END NEW LOGIC ---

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
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Welcome, {userProfile.fullName.split(' ')[0]}
            </h1>
            
            {/* --- SECTION 1: STATUS OVERVIEW (TOP) --- */}
            <Card className="bg-brand-maroon-50 border-2 border-brand-maroon-300">
                <h2 className="text-xl font-bold text-brand-maroon-700 flex items-center gap-2 mb-4">
                    <KeyIcon className="w-5 h-5"/> My Current Status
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
                    <div className="text-center py-6 text-gray-700">
                        <p className="font-semibold">You have no keys checked out or reserved.</p>
                        <p className="text-sm mt-1">Use the request form below to borrow a key.</p>
                    </div>
                )}
            </Card>

            {/* --- SECTION 2 & 3: REQUEST FORM AND HISTORY (TWO COLUMNS) --- */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* --- COLUMN 1: NEW REQUEST FORM --- */}
                <Card className="p-6">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4 border-b pb-2">
                        <CalendarIcon className="w-5 h-5"/> Key Request Form
                    </h2>
                    
                    <form onSubmit={handleSubmitRequest} className="space-y-4">
                        
                        {/* Key Selection */}
                        <div>
                            <Label htmlFor="req-key-select">Select Key to Request</Label>
                            <Select id="req-key-select" value={selectedKeyId} onChange={(e) => setSelectedKeyId(e.target.value)} required>
                                <option value="">-- Select a key ({availableKeys.length} available) --</option>
                                {availableKeys.map(key => (
                                    <option key={key.id} value={key.id}>{key.name} ({key.id})</option>
                                ))}
                            </Select>
                        </div>

                        {/* Request Type Toggle */}
                        <div className="flex space-x-2 border-t pt-4">
                            <Button
                                type="button"
                                onClick={() => setRequestType('IMMEDIATE')}
                                className={`flex-1 ${requestType === 'IMMEDIATE' ? 'bg-brand-maroon-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            >
                                Immediate Checkout
                            </Button>
                            <Button
                                type="button"
                                onClick={() => setRequestType('RESERVE')}
                                className={`flex-1 ${requestType === 'RESERVE' ? 'bg-brand-maroon-700' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                            >
                                Future Reservation
                            </Button>
                        </div>
                        
                        {/* Conditional Input Forms */}
                        {requestType === 'IMMEDIATE' ? (
                            <div className="p-3 bg-brand-maroon-50 rounded-lg border border-brand-maroon-300">
                                <Label htmlFor="duration-select">Duration (Hours)</Label>
                                <Select id="duration-select" value={duration} onChange={(e) => setDuration(parseInt(e.target.value))} required>
                                    <option value={1}>1 Hour</option>
                                    <option value={2}>2 Hours (Default)</option>
                                    <option value={4}>4 Hours</option>
                                </Select>
                            </div>
                        ) : (
                            <div className="p-3 bg-brand-maroon-50 rounded-lg border border-brand-maroon-300 space-y-3">
                                <h3 className="font-semibold text-brand-maroon-700">Reservation Time Slot</h3>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="col-span-2">
                                        <Label htmlFor="res-date">Date</Label>
                                        <Input type="date" id="res-date" value={reservationDate} onChange={(e) => setReservationDate(e.target.value)} min={today} required />
                                    </div>
                                    <div>
                                        <Label htmlFor="res-start">Start Time</Label>
                                        <Input type="time" id="res-start" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
                                    </div>
                                    <div>
                                        <Label htmlFor="res-end">End Time</Label>
                                        <Input type="time" id="res-end" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        <Button type="submit" className="w-full" disabled={isProcessing}>
                           {isProcessing ? 'Submitting...' : 'Submit Request to Admin'}
                        </Button>
                    </form>
                </Card>

                {/* --- COLUMN 2: RECENT ACTIVITY (UNCHANGED) --- */}
                <div className="space-y-4">

                    <Card>
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                            <ListBulletIcon className="w-5 h-5"/> My Recent Activity
                        </h2>
                        {logs.length > 0 ? (
                            <ul className="divide-y divide-gray-200">
                                {logs.map(log => (
                                    <li key={log.id} className="py-3 flex justify-between items-center">
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                <span className={`font-bold ${log.action === 'CHECKOUT' ? 'text-red-600' : (log.action === 'RESERVE' ? 'text-purple-600' : 'text-green-600')}`}>
                                                    {log.action}
                                                </span>
                                                : {log.keyId}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {new Date(log.timestamp).toLocaleString()}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                                <a href="/portal/history" className="block text-center pt-4 text-sm font-semibold text-brand-maroon hover:underline">
                                    View All History
                                </a>
                            </ul>
                        ) : (
                            <p className="text-gray-600">No activity recorded yet.</p>
                        )}
                    </Card>
                </div>
            </div>
        </div>
    );
}