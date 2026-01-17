// /home/makima/Projects/keyfiroom-app/app/(public)/status/page.js

"use client";

import { useState, useEffect } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import PublicStatusCard from '@/components/PublicStatusCard';

// Define the policy note here, as it's part of the page content
const RESERVATION_POLICY_NOTE = "Reservations are held strictly until their designated start time, plus a short grace period. If a key's status changes from 'Reserved' to 'Available', it means the scheduled reservation has been cancelled or expired.";

export default function StatusPage() {
  const [keys, setKeys] = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch all keys (this is unchanged)
  useEffect(() => {
    const keysRef = ref(database, 'Keys');
    const unsubscribe = onValue(keysRef, (snapshot) => {
      setKeys(snapshot.val() || {});
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // Convert keys object to an array (this is unchanged)
  const keysArray = keys ? Object.entries(keys).map(([id, data]) => ({ id, ...data })) : [];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-brand-maroon">
        Live Key Status
      </h1>
      <p className="text-lg text-gray-700">
        Here is the real-time availability of all keys managed by the CCS SBO.
      </p>

      {/* Loading/Empty states (unchanged) */}
      {loading && (
        <p className="text-gray-600">Loading key status...</p>
      )}
      {!loading && keysArray.length === 0 && (
        <p className="text-gray-600">No keys are registered in the system yet.</p>
      )}

      {/* Grid for Key Status Cards */}
      {!loading && keysArray.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {/* Map and render the new component */}
          {keysArray.map((key) => (
            <PublicStatusCard 
              key={key.id} 
              keyId={key.id} 
              keyData={key} 
            />
          ))}

        </div>
      )}

      {/* --- ADDED: Public Note on Reservation Policy --- */}
      <div className="pt-4 border-t border-gray-200">
        <p className="text-sm text-gray-500 italic">
          <span className="font-semibold text-brand-maroon">Note on Reservations:</span> {RESERVATION_POLICY_NOTE}
        </p>
      </div>
    </div>
  );
}