// components/KeyLogTable.js

"use client";

import { ClockIcon } from '@heroicons/react/24/solid';

export default function KeyLogTable({ keyLogs, loading }) {
    if (loading) {
        return <p className="mt-4 text-center text-gray-600">Loading logs...</p>;
    }

    if (keyLogs.length === 0) {
        return <p className="mt-4 text-center text-gray-600">No transaction history found for this key.</p>;
    }

    return (
        <div className="bg-white shadow-xl rounded-lg overflow-hidden">
            <h3 className="px-6 py-3 text-lg font-bold text-gray-800 bg-gray-50 border-b">
                Transaction Log
            </h3>
            <ul className="divide-y divide-gray-200 max-h-96 overflow-y-auto">
                {keyLogs.map(log => (
                    <li key={log.id} className="px-6 py-4">
                        <div className="flex justify-between items-start">
                            {/* Left Side: Action and Borrower */}
                            <div>
                                <p className="font-semibold text-gray-900">
                                    <span className={`px-2 py-0.5 rounded-full text-xs font-extrabold mr-2 ${
                                        log.action === 'CHECKOUT' ? 'bg-red-100 text-red-700' :
                                        log.action === 'RESERVE' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                                    }`}>
                                        {log.action}
                                    </span>
                                    {' by '}
                                    <span className="text-blue-600">{log.borrowerName || "Unknown"}</span>
                                </p>
                                <p className="text-xs text-gray-500 mt-1">
                                    Student ID: {log.borrowerId || "N/A"}
                                </p>
                            </div>
                            
                            {/* Right Side: Timestamp */}
                            <p className="text-sm text-gray-500 text-right flex items-center gap-1">
                                <ClockIcon className="w-4 h-4" />
                                {new Date(log.timestamp).toLocaleString()}
                            </p>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}