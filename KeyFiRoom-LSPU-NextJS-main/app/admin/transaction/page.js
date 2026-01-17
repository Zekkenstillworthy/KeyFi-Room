"use client"
// app/admin/transaction/page.js

import { useState, useEffect, useMemo } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, set, push, update } from 'firebase/database';
import { calculateReturnTime } from '@/lib/utils';
import Card from '@/components/Card';
import Button from '@/components/Button';
import { CheckCircleIcon, ArrowUturnLeftIcon, CalendarIcon, XCircleIcon } from '@heroicons/react/24/solid';
import Select from '@/components/Select';
import Label from '@/components/Label';
import Input from '@/components/Input';

// --- TRANSACTION CENTER COMPONENT ---
export default function TransactionCenterPage() {
    // --- State for our data (UNCHANGED) ---
    const [allKeys, setAllKeys] = useState({});
    const [allUsers, setAllUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- State for the forms ---
    const [selectedKeyId, setSelectedKeyId] = useState('');
    const [selectedUserId, setSelectedUserId] = useState('');
    const [keyToReturn, setKeyToReturn] = useState(''); 
    const [durationInput, setDurationInput] = useState('2'); 
    const [durationMode, setDurationMode] = useState('preset'); 

    const [reserveKeyId, setReserveKeyId] = useState('');
    const [reserveUserId, setReserveUserId] = useState('');
    const [keyToCancel, setKeyToCancel] = useState(''); // Key ID to cancel reservation for
    const [reservationDate, setReservationDate] = useState(new Date().toISOString().substring(0, 10));
    const [startTime, setStartTime] = useState('09:00');
    const [endTime, setEndTime] = useState('11:00');
    
    const [error, setError] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const today = new Date().toISOString().substring(0, 10);

    // --- Data Fetching and Memoization (UNCHANGED) ---
    useEffect(() => {
        const keysRef = ref(database, 'Keys');
        const unsubscribe = onValue(keysRef, (snapshot) => {
            setAllKeys(snapshot.val() || {});
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    useEffect(() => {
        const usersRef = ref(database, 'Borrowers');
        const unsubscribe = onValue(usersRef, (snapshot) => {
            const usersData = [];
            snapshot.forEach(child => {
                usersData.push({ uid: child.key, ...child.val() });
            });
            setAllUsers(usersData);
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    const { availableForLoan, checkedOutKeys, availableForReserve, reservedKeys } = useMemo(() => {
        const keysArray = Object.entries(allKeys).map(([id, data]) => ({ id, ...data }));
        const availableLoan = keysArray.filter(key => !key.holderId && !key.reservedBy); 
        const checkedOut = keysArray.filter(key => key.holderId); 
        const availableReserve = availableLoan; 
        const reserved = keysArray.filter(key => key.reservedBy && !key.holderId); 
        return { availableForLoan: availableLoan, checkedOutKeys: checkedOut, availableForReserve: availableReserve, reservedKeys: reserved };
    }, [allKeys]);


    // --- TRANSACTION HANDLERS (UNCHANGED) ---
    const handleManualCheckout = async (e) => {
        e.preventDefault(); setError(''); setIsProcessing(true);
        const durationValue = durationMode === 'manual' ? parseFloat(durationInput) : parseInt(durationInput);

        if (!selectedKeyId || !selectedUserId) { setError('You must select a key AND a borrower.'); setIsProcessing(false); return; }
        if (isNaN(durationValue) || durationValue <= 0) { setError('Duration must be a positive number of hours.'); setIsProcessing(false); return; }
        
        const keyData = allKeys[selectedKeyId];
        const borrowerData = allUsers.find(u => u.uid === selectedUserId);
        if (keyData.holderId || keyData.reservedBy) { setError('This key is already in use (checked out or reserved). Please refresh.'); setIsProcessing(false); return; }
        
        try {
            const returnTime = calculateReturnTime(durationValue); 
            const keyRef = ref(database, `Keys/${selectedKeyId}`);
            await update(keyRef, { holderId: borrowerData.borrowerId, holderName: borrowerData.fullName, returnTime: returnTime, });
            
            const logRef = ref(database, 'Logs');
            const newLogRef = push(logRef);
            await set(newLogRef, { 
                action: "CHECKOUT", 
                keyId: selectedKeyId, 
                borrowerId: borrowerData.borrowerId, 
                borrowerName: borrowerData.fullName, 
                timestamp: new Date().toISOString(), 
                duration: durationValue 
            });
            
            setIsSuccess(true); setSelectedKeyId(''); setSelectedUserId(''); setDurationInput('2');
        } catch (err) { console.error(err); setError("Failed to check out key.");
        } finally { setIsProcessing(false); }
    };
    
    const handleManualReturn = async (e) => {
        e.preventDefault(); setError(''); setIsProcessing(true);
        if (!keyToReturn) { setError('Please select a key to return.'); setIsProcessing(false); return; }
        const keyData = allKeys[keyToReturn];
        if (!keyData || !keyData.holderId) { setError('Key is already marked as available. Please refresh.'); setIsProcessing(false); return; }
        try {
            const keyRef = ref(database, `Keys/${keyToReturn}`);
            await update(keyRef, { holderId: null, holderName: null, returnTime: null, }); 
            
            const logRef = ref(database, 'Logs');
            const newLogRef = push(logRef);
            await set(newLogRef, { action: "RETURN", keyId: keyToReturn, borrowerId: keyData.holderId, borrowerName: keyData.holderName, timestamp: new Date().toISOString(), });
            
            setIsSuccess(true); setKeyToReturn('');
        } catch (err) { console.error(err); setError("Failed to return key.");
        } finally { setIsProcessing(false); }
    };
    
    const handleManualReserve = async (e) => {
        e.preventDefault(); setError(''); setIsProcessing(true);
        if (!reserveKeyId || !reserveUserId || !reservationDate || !startTime || !endTime) { 
            setError('All reservation fields must be filled.'); 
            setIsProcessing(false); 
            return; 
        }
        
        const keyData = allKeys[reserveKeyId];
        const borrowerData = allUsers.find(u => u.uid === reserveUserId);
        
        // --- START NEW ROBUST DATE LOGIC ---
        let startDate = new Date(`${reservationDate}T${startTime}:00`); 
        let endDate = new Date(`${reservationDate}T${endTime}:00`);
        
        // Check for cross-day reservation (If End time is less than or equal to Start time, roll End Date over)
        if (endDate.getTime() <= startDate.getTime()) {
            endDate.setDate(endDate.getDate() + 1);
        }

        const startISO = startDate.toISOString(); 
        const endISO = endDate.toISOString();
        // --- END NEW ROBUST DATE LOGIC ---

        // Validation Checks using the corrected dates
        if (endDate.getTime() <= startDate.getTime()) { 
            setError("End Time must be strictly after Start Time."); 
            setIsProcessing(false); 
            return; 
        }
        if (startDate.getTime() < new Date().getTime()) { 
            setError("Reservation Start Time must be in the future."); 
            setIsProcessing(false); 
            return; 
        }
        if (keyData.holderId || keyData.reservedBy) { 
            setError('This key is not available for reservation. Please refresh.'); 
            setIsProcessing(false); 
            return; 
        }

        try {
            const keyRef = ref(database, `Keys/${reserveKeyId}`);
            await update(keyRef, { 
                reservedBy: borrowerData.borrowerId, 
                reservedByName: borrowerData.fullName, 
                reservationStart: startISO, 
                reservationEnd: endISO, 
                holderId: null, holderName: null, returnTime: null, 
            });
            
            const logRef = ref(database, 'Logs');
            const newLogRef = push(logRef);
            await set(newLogRef, { 
                action: "RESERVE", 
                keyId: reserveKeyId, 
                borrowerId: borrowerData.borrowerId, 
                borrowerName: borrowerData.fullName, 
                timestamp: new Date().toISOString(), 
                reservationStart: startISO, 
                reservationEnd: endISO, 
            });
            
            setIsSuccess(true);
            setReserveKeyId(''); setReserveUserId('');
        } catch (err) { console.error(err); setError("Failed to create reservation.");
        } finally { setIsProcessing(false); }
    };

    // --- NEW HANDLER: CANCEL RESERVATION ---
    const handleCancelReservation = async (e) => {
        e.preventDefault(); 
        setError(''); 
        setIsProcessing(true);
        
        if (!keyToCancel) { 
            setError('Please select a key reservation to cancel.'); 
            setIsProcessing(false); 
            return; 
        }
        
        const keyData = allKeys[keyToCancel];
        
        if (!keyData || !keyData.reservedBy) { 
            setError('Key is currently not reserved. Please refresh the page.'); 
            setIsProcessing(false); 
            return; 
        }

        try {
            // 1. Clear reservation fields in the Keys node
            const keyRef = ref(database, `Keys/${keyToCancel}`);
            // Note: We use update to clear only the reservation fields
            await update(keyRef, { 
                reservedBy: null, 
                reservedByName: null, 
                reservationStart: null, 
                reservationEnd: null, 
            }); 
            
            // 2. Log the cancellation
            const logRef = ref(database, 'Logs');
            const newLogRef = push(logRef);
            await set(newLogRef, { 
                action: "CANCELLED_RESERVATION", // Use a specific action type
                keyId: keyToCancel, 
                borrowerId: keyData.reservedBy, 
                borrowerName: keyData.reservedByName, 
                timestamp: new Date().toISOString(),
                reason: "Manual admin cancellation"
            });
            
            setIsSuccess(true); 
            setKeyToCancel('');
        } catch (err) { 
            console.error(err); 
            setError("Failed to cancel reservation.");
        } finally { 
            setIsProcessing(false); 
        }
    };
    // --- END NEW HANDLER ---


    // --- RENDER LOGIC ---

    if (isSuccess) {
        return (
            <Card className="text-center max-w-lg mx-auto">
                <CheckCircleIcon className="w-24 h-24 mx-auto text-green-500" />
                <h2 className="text-3xl font-bold text-gray-800 mt-4">Success!</h2>
                <p className="text-lg text-gray-600">The transaction has been logged.</p>
                <Button onClick={() => setIsSuccess(false)} className="mt-6">
                    Start New Transaction
                </Button>
            </Card>
        );
    }

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Manual Transaction Center
            </h1>
            
            {/* --- ERROR MESSAGE --- */}
            {error && (
                <div className="p-4 bg-red-100 border-l-4 border-red-500 text-red-700 max-w-lg mx-auto">
                    <p><span className="font-bold">Error:</span> {error}</p>
                </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                {/* --- SECTION 1: CHECKOUT (UNCHANGED) --- */}
                <Card className="p-6 bg-brand-maroon-50 border-4 border-brand-maroon-300">
                    <h2 className="text-2xl font-bold text-brand-maroon-700">1. Key Checkout</h2>
                    <p className="text-sm text-gray-600 mb-4">Assign a key to a borrower.</p>

                    <form onSubmit={handleManualCheckout} className="space-y-6">
                        {/* Key Select and User Select inputs remain unchanged */}
                        <div>
                            <Label htmlFor="key-select">Select Available Key</Label>
                            <Select id="key-select" value={selectedKeyId} onChange={(e) => setSelectedKeyId(e.target.value)} required>
                                <option value="">-- {loading ? "Loading..." : `Select a key (${availableForLoan.length} available)`} --</option>
                                {availableForLoan.map(key => (
                                    <option key={key.id} value={key.id}>{key.name} ({key.id})</option>
                                ))}
                            </Select>
                        </div>

                        <div>
                            <Label htmlFor="user-select">Select Borrower</Label>
                            <Select id="user-select" value={selectedUserId} onChange={(e) => setSelectedUserId(e.target.value)} required>
                                <option value="">-- {loading ? "Loading..." : "Select a user"} --</option>
                                {allUsers.map(user => (
                                    <option key={user.uid} value={user.uid}>{user.fullName} ({user.borrowerId})</option>
                                ))}
                            </Select>
                        </div>
                        
                        {/* --- DURATION SELECT/MANUAL INPUT --- */}
                        <div>
                            <Label htmlFor="duration-mode">Set Duration</Label>
                            <Select id="duration-mode" value={durationMode} onChange={(e) => { setDurationMode(e.target.value); setDurationInput(e.target.value === 'preset' ? '2' : ''); }}>
                                <option value="preset">Preset Hours</option>
                                <option value="manual">Manual Hours Input</option>
                            </Select>

                            {durationMode === 'preset' ? (
                                <Select id="duration-select" value={durationInput} onChange={(e) => setDurationInput(e.target.value)} required className="mt-2">
                                    <option value="1">1 Hour</option>
                                    <option value="2">2 Hours (Default)</option>
                                    <option value="4">4 Hours</option>
                                    <option value="8">8 Hours (Full Day)</option>
                                </Select>
                            ) : (
                                <Input 
                                    type="number" 
                                    id="manual-duration" 
                                    value={durationInput} 
                                    onChange={(e) => setDurationInput(e.target.value)} 
                                    placeholder="Enter hours (e.g., 1.5, 3)"
                                    step="0.1"
                                    min="0.1"
                                    required 
                                    className="mt-2"
                                />
                            )}
                            <p className="text-xs text-gray-500 mt-1">Due time will be calculated from now.</p>
                        </div>
                        
                        <Button type="submit" className="w-full bg-brand-maroon-700 hover:bg-brand-maroon-800" disabled={isProcessing || loading}>
                            {isProcessing ? 'Processing...' : 'Confirm Checkout'}
                        </Button>
                    </form>
                </Card>

                {/* --- SECTION 2: RESERVATION (UNCHANGED) --- */}
                <Card className="p-6 bg-brand-maroon-50 border-4 border-brand-maroon-300">
                    <h2 className="text-2xl font-bold text-brand-maroon-700 flex items-center gap-2">
                        2. Key Reservation
                        <CalendarIcon className="w-6 h-6"/>
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">Reserve a key for a future time slot.</p>

                    <form onSubmit={handleManualReserve} className="space-y-4">
                        {/* Key Select and User Select inputs remain unchanged */}
                        <div>
                            <Label htmlFor="reserve-key-select">Select Available Key</Label>
                            <Select id="reserve-key-select" value={reserveKeyId} onChange={(e) => setReserveKeyId(e.target.value)} required>
                                <option value="">-- {loading ? "Loading..." : `Select a key (${availableForReserve.length} free)`} --</option>
                                {availableForReserve.map(key => (
                                    <option key={key.id} value={key.id}>{key.name} ({key.id})</option>
                                ))}
                            </Select>
                        </div>
                        
                        <div>
                            <Label htmlFor="reserve-user-select">Select Borrower</Label>
                            <Select id="reserve-user-select" value={reserveUserId} onChange={(e) => setReserveUserId(e.target.value)} required>
                                <option value="">-- {loading ? "Loading..." : "Select a user"} --</option>
                                {allUsers.map(user => (
                                    <option key={user.uid} value={user.uid}>{user.fullName} ({user.borrowerId})</option>
                                ))}
                            </Select>
                        </div>

                        {/* Date/Time Inputs FIX (unchanged) */}
                        <div className="bg-white p-4 rounded-lg space-y-4 shadow-inner border border-gray-200">
                            <h3 className="font-semibold text-gray-700">Time Slot</h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                    <Label htmlFor="reserve-date">Date</Label>
                                    <Input type="date" id="reserve-date" value={reservationDate} onChange={(e) => setReservationDate(e.target.value)} min={today} required />
                                </div>
                                <div>
                                    <Label htmlFor="start-time">Start Time</Label>
                                    <Input type="time" id="start-time" value={startTime} onChange={(e) => setStartTime(e.target.value)} required />
                                </div>
                                <div>
                                    <Label htmlFor="end-time">End Time</Label>
                                    <Input type="time" id="end-time" value={endTime} onChange={(e) => setEndTime(e.target.value)} required />
                                </div>
                            </div>
                        </div>

                        <Button type="submit" className="w-full bg-brand-maroon-700 hover:bg-brand-maroon-800" disabled={isProcessing || loading}>
                            {isProcessing ? 'Processing...' : 'Confirm Reservation'}
                        </Button>
                    </form>
                </Card>

                {/* --- SECTION 3: RETURN (UNCHANGED) --- */}
                <Card className="p-6 bg-brand-maroon-50 border-4 border-brand-maroon-300">
                    <h2 className="text-2xl font-bold text-brand-maroon-700 flex items-center gap-2">
                        3. Key Return
                        <ArrowUturnLeftIcon className="w-6 h-6"/>
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">Mark a key as available (clears holder status).</p>

                    <form onSubmit={handleManualReturn} className="space-y-6">
                        <div>
                            <Label htmlFor="return-select">Select Key to Return</Label>
                            <Select id="return-select" value={keyToReturn} onChange={(e) => setKeyToReturn(e.target.value)} required>
                                <option value="">-- {loading ? "Loading..." : `Select a key (${checkedOutKeys.length} checked out)`} --</option>
                                {checkedOutKeys.map(key => (
                                    <option key={key.id} value={key.id}>
                                        {key.name} (Held by: {key.holderName})
                                    </option>
                                ))}
                            </Select>
                        </div>
                        
                        <Button type="submit" className="w-full bg-red-600 hover:bg-red-700" disabled={isProcessing || loading}>
                            {isProcessing ? 'Processing...' : 'Confirm Return'}
                        </Button>
                    </form>
                </Card>
                
                {/* --- SECTION 4: CANCEL RESERVATION (NOW DEFINED) --- */}
                <Card className="p-6 bg-brand-maroon-50 border-4 border-brand-maroon-300"> 
                    <h2 className="text-2xl font-bold text-brand-maroon-700 flex items-center gap-2">
                        4. Cancel Reservation
                        <XCircleIcon className="w-6 h-6"/>
                    </h2>
                    <p className="text-sm text-gray-600 mb-4">Clear an existing reservation on a key.</p>

                    <form onSubmit={handleCancelReservation} className="space-y-6">
                        <div>
                            <Label htmlFor="cancel-select">Select Reservation to Cancel</Label>
                            <Select id="cancel-select" value={keyToCancel} onChange={(e) => setKeyToCancel(e.target.value)} required>
                                <option value="">-- {loading ? "Loading..." : `Select a key (${reservedKeys.length} reserved)`} --</option>
                                {reservedKeys.map(key => (
                                    <option key={key.id} value={key.id}>
                                        {key.name} (For: {key.reservedByName || key.reservedBy})
                                    </option>
                                ))}
                            </Select>
                        </div>
                        
                        {/* Use a clear cancellation button style (e.g., secondary red button) */}
                        <Button 
                            type="submit" 
                            className="w-full bg-red-400 hover:bg-red-500 text-white" // Lighter red for cancellation vs Return's deep red
                            disabled={isProcessing || loading}
                        >
                            {isProcessing ? 'Processing...' : 'Confirm Cancellation'}
                        </Button>
                    </form>
                </Card>

            </div>
            
        </div>
    );
}