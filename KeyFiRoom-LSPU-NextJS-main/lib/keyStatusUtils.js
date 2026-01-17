// /home/makima/Projects/keyfiroom-app/lib/keyStatusUtils.js

// --- Configuration ---
const GRACE_PERIOD_MINUTES = 15;
const GRACE_PERIOD_MS = GRACE_PERIOD_MINUTES * 60 * 1000;

/**
 * Determines the current operational status of a key based on Firebase data.
 * This is the definitive source of truth for all status displays across the application.
 * * @param {object} key - The key data object from the Firebase 'Keys' node.
 * @returns {object} An object containing the key's status text, color class, and end date.
 */
export function getKeyStatusInfo(key) {
    const now = new Date().getTime();

    // 1. CHECKOUT / OVERDUE (Highest Priority)
    if (key.holderId) {
        const isOverdue = key.returnTime && new Date(key.returnTime).getTime() < now;
        return { 
            text: isOverdue ? "OVERDUE" : "BORROWED", 
            colorClass: isOverdue ? "text-red-700" : "text-red-600",
            endDate: key.returnTime,
            isHeld: true
        };
    }

    // 2. EXPIRED RESERVATION (Grace Period Check)
    if (key.reservedBy) {
        const reservationStartTimeMs = new Date(key.reservationStart).getTime();
        
        // If (Reservation Start Time + Grace Period) has passed, the reservation is expired.
        if ((reservationStartTimeMs + GRACE_PERIOD_MS) < now) {
            // Logically Available. Status reverts to AVAILABLE.
            return { 
                text: "AVAILABLE", 
                colorClass: "text-green-600",
                endDate: null,
                isReserved: false,
                note: "Reservation expired."
            };
        }
    }

    // 3. ACTIVE RESERVATION (Still within grace period or upcoming)
    if (key.reservedBy && key.reservationEnd && new Date(key.reservationEnd).getTime() > now) {
        return { 
            text: "RESERVED", 
            colorClass: "text-purple-600",
            endDate: key.reservationEnd,
            isReserved: true
        };
    }
    
    // 4. AVAILABLE (Default)
    return { 
        text: "AVAILABLE", 
        colorClass: "text-green-600",
        endDate: null,
        isReserved: false
    };
}