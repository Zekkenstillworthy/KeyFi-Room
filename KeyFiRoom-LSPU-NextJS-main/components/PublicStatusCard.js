// /home/makima/Projects/keyfiroom-app/components/PublicStatusCard.js

"use client";

import { useState, useEffect } from 'react';
import Card from '@/components/Card';
import { KeyIcon } from '@heroicons/react/24/solid';
import { formatTimeRemaining } from '@/lib/utils';
// --- CENTRALIZED LOGIC IMPORTED ---
import { getKeyStatusInfo } from '@/lib/keyStatusUtils'; 
// ----------------------------------

export default function PublicStatusCard({ keyId, keyData }) {
  const [timeRemaining, setTimeRemaining] = useState("");
  
  // --- USE CENTRALIZED LOGIC (The old local function is removed) ---
  const status = getKeyStatusInfo(keyData); 
  // -----------------------------------------------------------------

  useEffect(() => {
    // 1. If no end date, do nothing
    if (!status.endDate) {
      setTimeRemaining("");
      return;
    }

    // 2. Set the initial time immediately
    setTimeRemaining(formatTimeRemaining(status.endDate));

    // 3. Start an interval to update the time every second
    const interval = setInterval(() => {
      const newTimeRemaining = formatTimeRemaining(status.endDate);
      setTimeRemaining(newTimeRemaining);
      
      // Stop the interval if time is up
      if (newTimeRemaining === "Overdue" || newTimeRemaining === "Time's Up") {
        clearInterval(interval);
      }
    }, 1000);

    // 4. Clean up the interval when the component unmounts
    return () => clearInterval(interval);

  }, [status.endDate, keyData]);

return (
    // We'll keep the min-height for a uniform grid
    <Card className="flex flex-col justify-between space-y-4 shadow-lg min-h-[12rem]">
      
      {/* --- Top Section --- */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          {/* Key Icon color now uses the determined status color (colorClass) */}
          <KeyIcon className={`w-8 h-8 ${status.colorClass}`} /> 
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {keyId}
            </h3>
            <p className="text-sm text-gray-600">
              {keyData.name || "Classroom Key"}
            </p>
          </div>
        </div>
        
      </div>

      {/* --- Bottom Section --- */}
      <div className="pt-4 border-t border-gray-100 text-center">
        {status.endDate ? (
          // If borrowed/reserved, show the COLORED, PULSING timer
          <>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              {status.text === "RESERVED" ? "Reservation ends in:" : "Due in:"}
            </p>
            {/* The timer itself changes color based on status and pulses */}
            <p className={`text-3xl font-bold ${status.colorClass} tracking-tight animate-pulse`}>
              {timeRemaining}
            </p>
            {status.text === "OVERDUE" && (
                <p className="text-sm text-red-500 mt-1 font-semibold">ACTION REQUIRED</p>
            )}
          </>
        ) : (
          // If available (default or expired reservation), show "Available"
          <>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Status
            </p>
            <p className="text-3xl font-bold text-green-600 tracking-tight">
              Available
            </p>
             {status.note && (
                <p className="text-xs text-gray-500 mt-1">{status.note}</p>
            )}
          </>
        )}
      </div>
    </Card>
  );
}