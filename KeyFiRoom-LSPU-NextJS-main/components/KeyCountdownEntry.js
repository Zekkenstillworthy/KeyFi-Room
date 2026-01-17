"use client";

import { useState, useEffect } from 'react';
import { ClockIcon, ArrowUturnRightIcon } from '@heroicons/react/24/solid';
import { formatTimeRemaining } from '@/lib/utils'; // Assuming this helper function is globally available

// Replicate the getKeyStatus logic for local use
function getKeyStatus(key) {
    const now = new Date().getTime();
    const isOverdue = key.holderId && key.returnTime && new Date(key.returnTime).getTime() < now;
    
    if (isOverdue) {
        return { text: "OVERDUE", color: "text-red-700", endDate: key.returnTime };
    }
    if (key.holderId) {
        return { text: "DUE IN", color: "text-red-600", endDate: key.returnTime };
    }
    if (key.reservedBy && new Date(key.reservationEnd).getTime() > now) {
        return { text: "RESERVED", color: "text-purple-600", endDate: key.reservationEnd };
    }
    return { text: "AVAILABLE", color: "text-green-600", endDate: null };
}

export default function KeyCountdownEntry({ keyId, keyData }) {
    const status = getKeyStatus(keyData);
    const [timeRemaining, setTimeRemaining] = useState("");

    // Real-time countdown timer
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
    }, [status.endDate]);

    if (!status.endDate) {
        return null; // Don't display available keys here
    }

    const isOverdue = status.text === "OVERDUE";
    const borrowerId = keyData.holderId || keyData.reservedBy || 'N/A';
    const borrowerName = keyData.holderName || keyData.reservedByName || 'Unknown';
    const dueDate = status.endDate ? new Date(status.endDate).toLocaleString() : 'N/A';

    return (
        <li className={`py-3 flex justify-between items-center ${isOverdue ? 'bg-red-50/70 border-l-4 border-red-600 px-2 rounded-r-md' : 'border-b border-gray-100'}`}>
            {/* Key ID and Name */}
            <div className="flex-1 min-w-0 pr-4">
                <p className="text-sm font-semibold text-gray-900">{keyId}</p>
                <p className="text-xs text-gray-500 truncate">{keyData.name || "N/A"}</p>
            </div>

            {/* Borrower Details (Admin Info) */}
            <div className="flex-1 min-w-0 pr-4 hidden sm:block">
                <p className="text-sm font-medium text-blue-600">{borrowerName}</p>
                <p className="text-xs text-gray-500">ID: {borrowerId}</p>
            </div>

            {/* Status and Countdown */}
            <div className="w-40 text-right">
                <p className={`text-xs font-bold uppercase ${status.color}`}>
                    {isOverdue ? "OVERDUE" : status.text}
                </p>
                <p className={`text-base font-extrabold ${status.color} ${isOverdue ? 'animate-pulse' : 'text-gray-900'}`}>
                    {isOverdue ? timeRemaining || 'OVERDUE' : timeRemaining}
                </p>
                <p className="text-[10px] text-gray-400">{isOverdue ? `DUE: ${dueDate.split(',')[0]}` : ''}</p>
            </div>
        </li>
    );
}