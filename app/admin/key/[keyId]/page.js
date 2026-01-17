"use client";

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo } from 'firebase/database';
import Card from '@/components/Card';
import { KeyIcon, UserIcon, ClockIcon } from '@heroicons/react/24/solid';

// --- IMPORT NEW COMPONENT ---
import KeyLogTable from '@/components/KeyLogTable'; 

// Helper to get status (UNCHANGED)
function getKeyStatus(key) {
  if (key.holderId) {
    return { text: "Borrowed", color: "text-red-600" };
  }
  if (key.reservedBy) {
    return { text: "Reserved", color: "text-purple-600" };
  }
  return { text: "Available", color: "text-green-600" };
}

export default function KeyHistoryPage() {
    const params = useParams();
    const keyId = params.keyId;

    const [keyData, setKeyData] = useState(null);
    const [keyLogs, setKeyLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // 1. Fetch this specific key's data (Unchanged)
    useEffect(() => {
        if (!keyId) return;
        const keyRef = ref(database, `Keys/${keyId}`);
        const unsubscribe = onValue(keyRef, (snapshot) => {
            setKeyData(snapshot.val());
        });
        return () => unsubscribe();
    }, [keyId]);

    // 2. Fetch all logs for this specific key (Unchanged)
    useEffect(() => {
        if (!keyId) return;
        setLoading(true);
        const logsRef = query(
            ref(database, 'Logs'),
            orderByChild('keyId'),
            equalTo(keyId)
        );
        
        const unsubscribe = onValue(logsRef, (snapshot) => {
            const logsData = [];
            snapshot.forEach(child => {
                logsData.push({ id: child.key, ...child.val() });
            });
            setKeyLogs(logsData.reverse());
            setLoading(false);
        });

        return () => unsubscribe();
    }, [keyId]);

    const status = keyData ? getKeyStatus(keyData) : { text: "Loading...", color: "text-gray-500" };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Key Details: {keyId}
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* --- COLUMN 1: CURRENT STATUS CARD (Cleaned up) --- */}
                <Card className="lg:col-span-1 p-6">
                    <h2 className="text-2xl font-bold text-gray-800 border-b pb-2 mb-4">Current Status</h2>
                    {keyData ? (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3">
                                <KeyIcon className={`w-8 h-8 ${status.color}`} />
                                <div>
                                    <p className="text-sm text-gray-500">Status</p>
                                    <p className={`text-xl font-bold ${status.color}`}>
                                        {status.text}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 border-t pt-4">
                                <UserIcon className="w-8 h-8 text-gray-500" />
                                <div>
                                    <p className="text-sm text-gray-500">Holder/Reserved By</p>
                                    <p className="text-lg font-bold text-gray-900">
                                        {keyData.holderName || keyData.reservedBy || "N/A"}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3 border-t pt-4">
                                <ClockIcon className="w-8 h-8 text-gray-500" />
                                <div>
                                    <p className="text-sm text-gray-500">Due/End Time</p>
                                    <p className="text-lg font-bold text-gray-900">
                                        {keyData.returnTime || keyData.reservationEnd ? new Date(keyData.returnTime || keyData.reservationEnd).toLocaleTimeString() : "N/A"}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <p>Loading key data...</p>
                    )}
                </Card>

                {/* --- COLUMN 2/3: FULL HISTORY LOG TABLE (The new component) --- */}
                <div className="lg:col-span-2">
                    <KeyLogTable keyLogs={keyLogs} loading={loading} />
                </div>
                
            </div>
        </div>
    );
}