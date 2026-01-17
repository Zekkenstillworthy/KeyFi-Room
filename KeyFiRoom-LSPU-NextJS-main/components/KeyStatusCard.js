// components/KeyStatusCard.js

"use client";

import { useMemo } from 'react';
import Card from './Card';
import { ClockIcon, KeyIcon } from '@heroicons/react/24/solid';
import { formatTime } from '@/lib/utils'; // Assumed function for time display

const KeyStatusCard = ({ keyData }) => {
    
    // 1. Determine Status based on data fields (Robust Logic)
    const { statusText, statusColor, detailText, dueTimeText, iconColor } = useMemo(() => {
        const now = new Date().getTime();
        const isBorrowed = keyData.holderId;
        const isReserved = keyData.reservedBy;
        const isOverdue = isBorrowed && keyData.returnTime && new Date(keyData.returnTime).getTime() < now;
        
        // --- OVERDUE STATE ---
        if (isOverdue) {
            return {
                statusText: "OVERDUE",
                statusColor: "bg-red-700 border-red-700 text-white shadow-xl animate-pulse",
                iconColor: "text-white",
                detailText: `OVERDUE SINCE ${formatTime(keyData.returnTime)}`,
                dueTimeText: `Holder: ${keyData.holderName}`,
            };
        }
        
        // --- BORROWED STATE ---
        if (isBorrowed) {
            return {
                statusText: "CHECKED OUT",
                statusColor: "bg-red-500 border-red-500 text-white",
                iconColor: "text-white",
                detailText: `Due Back: ${formatTime(keyData.returnTime)}`,
                dueTimeText: `Holder: ${keyData.holderName}`,
            };
        }
        
        // --- RESERVED STATE ---
        if (isReserved) {
            const start = formatTime(keyData.reservationStart);
            const end = formatTime(keyData.reservationEnd);
            
            return {
                statusText: "RESERVED",
                statusColor: "bg-purple-600 border-purple-600 text-white",
                iconColor: "text-white",
                detailText: `Slot: ${start} - ${end}`,
                dueTimeText: `Reserved By: ${keyData.reservedBy}`,
            };
        }

        // --- FALLBACK (Should only appear if data is corrupt) ---
        return {
            statusText: "UNKNOWN",
            statusColor: "bg-gray-400 border-gray-400 text-white",
            iconColor: "text-gray-800",
            detailText: "Time N/A",
            dueTimeText: "Holder N/A",
        };
    }, [keyData]);


    return (
        <Card className={`p-4 shadow-lg border-l-4 ${statusColor}`}>
            
            <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    {/* ICON COLOR: Uses white when background is dark (red/purple) */}
                    <KeyIcon className={`w-6 h-6 ${iconColor}`} />
                    <div>
                        <h3 className="text-xl font-bold text-gray-900">{keyData.id}</h3>
                        <p className="text-sm text-gray-600">{keyData.name || 'Key Asset'}</p>
                    </div>
                </div>
                
                {/* STATUS BADGE */}
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${statusColor}`}>
                    {statusText}
                </span>
            </div>
            
            {/* DETAILS SECTION */}
            <div className="mt-3 pt-3 border-t border-gray-100">
                <div className="flex justify-between items-center text-sm">
                    {/* Detail 1: Time Slot or Due Date */}
                    <p className={`font-semibold ${statusText === 'OVERDUE' ? 'text-red-700' : 'text-gray-700'}`}>
                        <ClockIcon className="w-4 h-4 inline-block mr-1" />
                        {detailText}
                    </p>
                    
                    {/* Detail 2: Holder Info */}
                    <p className="text-gray-500 text-xs">
                        {dueTimeText}
                    </p>
                </div>
            </div>
        </Card>
    );
};

export default KeyStatusCard;