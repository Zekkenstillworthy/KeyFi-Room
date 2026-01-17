// app/admin/requests/page.js

"use client";

import { useState, useEffect } from 'react';
// --- FIX: Import 'get' from firebase/database ---
import { database } from '@/lib/firebase';
import { ref, onValue, update, remove, push, set, get } from 'firebase/database'; // ADDED 'get'
// --- FIX: Import 'calculateReturnTime' from lib/utils ---
import { calculateReturnTime } from '@/lib/utils';
// ----------------------------------------------------
import Card from '@/components/Card';
import Button from '@/components/Button';
import { ClockIcon, XCircleIcon, CheckCircleIcon, CalendarIcon, ListBulletIcon } from '@heroicons/react/24/solid';

export default function RequestQueuePage() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isProcessing, setIsProcessing] = useState(false);

    // 1. Fetch all pending requests from the 'Requests' node
    useEffect(() => {
        const requestsRef = ref(database, 'Requests');
        const unsubscribe = onValue(requestsRef, (snapshot) => {
            const requestsData = [];
            snapshot.forEach(child => {
                requestsData.push({ id: child.key, ...child.val() });
            });
            // Sort by oldest requests first
            setRequests(requestsData.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp)));
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // 2. Handle request processing (Checkout or Reserve)
    const handleProcessRequest = async (request) => {
        if (isProcessing) return;
        
        // Safety check to ensure key is still available
        const keyRef = ref(database, `Keys/${request.keyId}`);
        // --- FIX: Use the imported 'get' function ---
        const keySnapshot = await get(keyRef);
        const keyData = keySnapshot.val();
        // ----------------------------------------------------

        if (keyData.holderId || keyData.reservedBy) {
            alert(`Error: Key ${request.keyId} is now unavailable. Please reject this request.`);
            return;
        }

        setIsProcessing(true);
        let updates = {};
        let logAction = request.action;

        try {
            if (request.action === 'CHECKOUT') {
                // Use the imported calculateReturnTime
                const returnTime = calculateReturnTime(request.duration); 
                updates = {
                    holderId: request.borrowerId,
                    holderName: request.borrowerName,
                    returnTime: returnTime,
                    reservedBy: null,
                    reservationStart: null,
                    reservationEnd: null,
                };
            } else if (request.action === 'RESERVE') {
                // Reserve Logic: Update reservation fields
                // Ensure reservation time hasn't passed
                if (new Date(request.reservationStart).getTime() < new Date().getTime()) {
                     alert(`Error: Reservation start time has already passed. Please reject this request.`);
                     return;
                }
                updates = {
                    reservedBy: request.borrowerId,
                    reservationStart: request.reservationStart,
                    reservationEnd: request.reservationEnd,
                };
            }

            // A. Apply updates to the Key table
            await update(keyRef, updates);

            // B. Write to the Log table (The Audit Trail)
            const logRef = ref(database, 'Logs');
            const newLogRef = push(logRef);
            await set(newLogRef, {
                action: logAction,
                keyId: request.keyId,
                borrowerId: request.borrowerId,
                borrowerName: request.borrowerName,
                timestamp: new Date().toISOString(),
                // Include time data if applicable
                ...(request.duration && { duration: request.duration }),
                ...(request.reservationStart && { reservationStart: request.reservationStart, reservationEnd: request.reservationEnd }),
            });

            // C. Remove the request from the queue
            const requestQueueRef = ref(database, `Requests/${request.id}`);
            await remove(requestQueueRef);
            
            alert(`${request.action} for ${request.borrowerName} completed successfully!`);

        } catch (error) {
            console.error("Failed to process request:", error);
            alert(`Failed to complete transaction: ${error.message}`);
        } finally {
            setIsProcessing(false);
        }
    };
    
    // 3. Handle Request Rejection (UNCHANGED)
    const handleRejectRequest = async (requestId) => {
        if (isProcessing) return;
        if (!confirm("Are you sure you want to REJECT this request? It will be deleted from the queue.")) return;
        
        setIsProcessing(true);
        try {
            const requestRef = ref(database, `Requests/${requestId}`);
            await remove(requestRef);
            alert("Request rejected and removed from queue.");
        } catch (error) {
            console.error("Failed to reject request:", error);
            alert("Failed to remove request from queue.");
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Incoming Borrower Requests
            </h1>

            <Card>
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                    <ListBulletIcon className="w-5 h-5"/> Request Queue ({requests.length})
                </h2>
                
                {loading && <p className="py-6 text-center">Loading requests...</p>}
                
                {!loading && requests.length === 0 && (
                    <p className="py-6 text-center text-gray-600">
                        The request queue is empty.
                    </p>
                )}

                {!loading && requests.length > 0 && (
                    <div className="space-y-4">
                        {requests.map(req => (
                            <div key={req.id} className={`p-4 rounded-lg shadow-md border-l-4 ${req.action === 'RESERVE' ? 'border-purple-500 bg-purple-50' : 'border-brand-maroon-500 bg-brand-maroon-50'}`}>
                                
                                <div className="flex justify-between items-start">
                                    {/* Request Info */}
                                    <div>
                                        <p className={`font-extrabold text-lg ${req.action === 'RESERVE' ? 'text-purple-700' : 'text-brand-maroon-700'}`}>
                                            {req.action} Request: <span className="font-semibold">{req.keyId}</span>
                                        </p>
                                        <p className="text-sm text-gray-600 mt-1">
                                            Borrower: {req.borrowerName} ({req.borrowerId})
                                        </p>
                                        <p className="text-xs text-gray-500 flex items-center gap-1 mt-1">
                                            <ClockIcon className="w-4 h-4"/> 
                                            Received: {new Date(req.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                    
                                    {/* Action Buttons */}
                                    <div className="flex flex-col space-y-2">
                                        <Button 
                                            onClick={() => handleProcessRequest(req)}
                                            className="bg-green-600 hover:bg-green-700"
                                            disabled={isProcessing}
                                        >
                                            <CheckCircleIcon className="w-5 h-5"/> Process & Fulfill
                                        </Button>
                                        <Button 
                                            onClick={() => handleRejectRequest(req.id)}
                                            className="bg-gray-400 hover:bg-gray-500"
                                            disabled={isProcessing}
                                        >
                                            <XCircleIcon className="w-5 h-5"/> Reject
                                        </Button>
                                    </div>
                                </div>

                                {/* Reservation Details */}
                                {req.action === 'RESERVE' && (
                                    <div className="mt-3 p-2 bg-white rounded-md border border-purple-200">
                                        <p className="text-xs font-bold text-purple-700 flex items-center gap-1">
                                            <CalendarIcon className="w-4 h-4"/> Slot: 
                                            <span className="font-normal ml-1 text-gray-800">
                                                {new Date(req.reservationStart).toLocaleString()} to {new Date(req.reservationEnd).toLocaleString()}
                                            </span>
                                        </p>
                                    </div>
                                )}
                                
                                {req.action === 'CHECKOUT' && (
                                    <div className="mt-3 p-2 bg-white rounded-md border border-brand-maroon-200">
                                        <p className="text-xs font-bold text-brand-maroon-700 flex items-center gap-1">
                                            <ClockIcon className="w-4 h-4"/> Duration: 
                                            <span className="font-normal ml-1 text-gray-800">
                                                {req.duration} Hours
                                            </span>
                                        </p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </Card>
        </div>
    );
}