"use client";

import { useState, useEffect } from 'react';
import Card from '@/components/Card';
import { KeyIcon } from '@heroicons/react/24/solid';
import { formatTimeRemaining } from '@/lib/utils'; // Import our new helper

// This helper determines status and *when* the status ends
function getKeyStatusInfo(key) {
  const now = new Date().getTime();

  if (key.holderId) {
    return { 
      text: "Borrowed", 
      color: "bg-red-500", 
      textColor: "text-red-600",
      endDate: key.returnTime // The time it's due
    };
  }
  if (key.reservedBy && new Date(key.reservationEnd).getTime() > now) {
    return { 
      text: "Reserved", 
      color: "bg-purple-500", 
      textColor: "text-purple-600",
      endDate: key.reservationEnd // The time the reservation ends
    };
  }
  return { 
    text: "Available", 
    color: "bg-green-500", 
    textColor: "text-green-600",
    endDate: null 
  };
}

export default function PublicStatusCard({ keyId, keyData }) {
  const [timeRemaining, setTimeRemaining] = useState("");
  const status = getKeyStatusInfo(keyData);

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
      if (newTimeRemaining === "Overdue") {
        clearInterval(interval);
      }
    }, 1000);

    // 4. Clean up the interval when the component unmounts
    return () => clearInterval(interval);

  }, [status.endDate, keyData]); // Re-run this effect if the key's data changes

return (
    // We'll keep the min-height for a uniform grid
    <Card className="flex flex-col justify-between space-y-4 shadow-lg min-h-[12rem]">
      
      {/* --- 1. MODIFIED Top Section --- */}
      <div className="flex justify-between items-start">
        <div className="flex items-center gap-4">
          <KeyIcon className={`w-8 h-8 ${status.textColor}`} />
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              {keyId}
            </h3>
            <p className="text-sm text-gray-600">
              {keyData.name || "Classroom Key"}
            </p>
          </div>
        </div>
        
        {/* --- The top-right status badge is now REMOVED --- */}
      </div>

      {/* --- 2. MODIFIED Bottom Section --- */}
      <div className="pt-4 border-t border-gray-100 text-center">
        {status.endDate ? (
          // If borrowed/reserved, show the COLORED, PULSING timer
          <>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              {status.text === "Borrowed" ? "Due in:" : "Reservation ends in:"}
            </p>
            {/* Changes:
                1. Added status.textColor (e.g., text-red-600)
                2. Added animate-pulse for a live effect
            */}
            <p className={`text-3xl font-bold ${status.textColor} tracking-tight animate-pulse`}>
              {timeRemaining}
            </p>
          </>
        ) : (
          // If available, show a clear "Available" message (unchanged)
          <>
            <p className="text-sm font-medium text-gray-500 uppercase tracking-wide">
              Status
            </p>
            <p className="text-3xl font-bold text-green-600 tracking-tight">
              Available
            </p>
          </>
        )}
      </div>
    </Card>
  );
}