"use client";

import { useState, useEffect, useMemo } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, equalTo } from 'firebase/database';
import { useAuth } from '@/lib/AuthContext';
import Card from '@/components/Card';
import { ListBulletIcon, ArrowUturnLeftIcon } from '@heroicons/react/24/solid';

export default function BorrowerHistoryPage() {
    const { userProfile, loading: authLoading } = useAuth();
    const [allLogs, setAllLogs] = useState([]);
    const [loading, setLoading] = useState(true);

    // Fetch all logs related to the logged-in borrower
    useEffect(() => {
        if (authLoading || !userProfile) return;
        setLoading(true);

        const logsRef = query(
            ref(database, 'Logs'),
            orderByChild('borrowerId'),
            equalTo(userProfile.borrowerId)
        );
        
        const unsubscribe = onValue(logsRef, (snapshot) => {
            const logsData = [];
            snapshot.forEach(child => {
                logsData.push({ id: child.key, ...child.val() });
            });
            // Show the most recent logs first
            setAllLogs(logsData.reverse());
            setLoading(false);
        });

        return () => unsubscribe();
    }, [userProfile, authLoading]);

    // Filter logs for only confirmed actions (CHECKOUT and RETURN)
    const transactionLogs = useMemo(() => {
        return allLogs.filter(log => log.action === 'CHECKOUT' || log.action === 'RETURN');
    }, [allLogs]);

    if (authLoading || loading || !userProfile) {
        return <p className="p-8 text-center">Loading transaction history...</p>;
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                My Transaction History
            </h1>

            <Card>
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 mb-4 border-b pb-2">
                    <ListBulletIcon className="w-5 h-5"/> Confirmed Checkouts & Returns
                </h2>
                
                {transactionLogs.length === 0 ? (
                    <p className="py-6 text-center text-gray-600">
                        No confirmed transaction history recorded yet.
                    </p>
                ) : (
                    <ul className="divide-y divide-gray-200">
                        {transactionLogs.map(log => (
                            <li key={log.id} className="py-3 flex justify-between items-center">
                                {/* Log Action and Key */}
                                <div>
                                    <p className="font-semibold text-gray-900">
                                        <span className={`font-bold ${
                                            log.action === 'CHECKOUT' ? 'text-red-600' : 'text-green-600'
                                        }`}>
                                          {log.action}
                                        </span>
                                        : {log.keyId}
                                    </p>
                                </div>
                                {/* Timestamp */}
                                <p className="text-sm text-gray-500 text-right">
                                    {new Date(log.timestamp).toLocaleString()}
                                </p>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>

            <p className="text-sm text-gray-500 flex items-center gap-2">
                <ArrowUturnLeftIcon className="w-4 h-4"/>
                Note: Reservation requests are not shown here as they are not confirmed transactions.
            </p>
        </div>
    );
}