// lib/utils.js

// Function A: formatTime
export const formatTime = (isoString) => {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
};

// Function B: isKeyOverdue
export const isKeyOverdue = (expectedReturnTime) => {
    if (!expectedReturnTime) return false;
    return new Date(expectedReturnTime) < new Date();
};

// Function C: calculateReturnTime
export const calculateReturnTime = (durationHours) => {
    const now = new Date();
    now.setHours(now.getHours() + durationHours);
    return now.toISOString();
};

// --- NEW FUNCTION ---

// Function D: formatTimeRemaining
export function formatTimeRemaining(endDate) {
  const now = new Date().getTime();
  const end = new Date(endDate).getTime();
  
  // Get time difference in seconds
  let delta = Math.max(0, end - now) / 1000; 

  if (delta === 0) {
    return "Overdue";
  }

  const hours = Math.floor(delta / 3600);
  delta %= 3600;
  const minutes = Math.floor(delta / 60);
  delta %= 60;
  const seconds = Math.floor(delta);

  // Build the time string
  const parts = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  
  // Always show seconds if under a minute, or if it's 0
  if (seconds > 0 || (hours === 0 && minutes === 0)) {
    parts.push(`${seconds}s`);
  }
  
  return parts.join(' ') + " left";
}