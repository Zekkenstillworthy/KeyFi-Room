"use client";

import { useState, useEffect } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, set, remove } from 'firebase/database'; // ADDED 'remove'
import Card from '@/components/Card';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Label from '@/components/Label';
import { KeyIcon, TrashIcon } from '@heroicons/react/24/outline'; // ADDED 'TrashIcon'
import QrCodeModal from '@/components/QrCodeModal';

export default function ManageKeysPage() {
    // --- State for our data ---
    const [newKeyId, setNewKeyId] = useState('');
    const [newKeyName, setNewKeyName] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [error, setError] = useState('');
    const [keys, setKeys] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedKeyId, setSelectedKeyId] = useState(null);


    // Fetch all keys from Firebase (Unchanged)
    useEffect(() => {
        const keysRef = ref(database, 'Keys');
        const unsubscribe = onValue(keysRef, (snapshot) => {
            setKeys(snapshot.val() || {});
            setLoading(false);
        });
        return () => unsubscribe();
    }, []);

    // Handle the "Add New Key" form submission (Unchanged)
    const handleAddKey = async (e) => {
        e.preventDefault();
        setError('');
        
        const formattedKeyId = newKeyId.toUpperCase().replace(/\s+/g, '_');

        if (!formattedKeyId || !newKeyName) {
            setError('Please fill out both Key ID and Key Name.');
            return;
        }

        setIsProcessing(true);
        
        try {
            if (keys && keys[formattedKeyId]) {
                setError('A key with this ID already exists. Please choose a unique ID.');
                setIsProcessing(false);
                return;
            }

            const newKeyRef = ref(database, `Keys/${formattedKeyId}`);
            
            await set(newKeyRef, {
                name: newKeyName,
                holderId: null,
                holderName: null,
                reservedBy: null,
                reservationEnd: null,
                returnTime: null
            });
            
            setNewKeyId('');
            setNewKeyName('');

        } catch (err) {
            console.error("Failed to add key:", err);
            setError('Failed to add key. Please try again.');
        } finally {
            setIsProcessing(false);
        }
    };
    
    // --- NEW HANDLER: DELETE KEY ---
    const handleDeleteKey = async (keyId, keyName) => {
        if (!confirm(`Are you sure you want to permanently DELETE the key: ${keyName} (${keyId})? This action cannot be undone.`)) {
            return;
        }
        
        setIsProcessing(true);
        setError('');
        
        try {
            const keyRef = ref(database, `Keys/${keyId}`);
            await remove(keyRef); // Remove the entire key node
            
            alert(`Key ${keyId} has been successfully deleted.`);
        } catch (err) {
            console.error("Failed to delete key:", err);
            setError(`Failed to delete key ${keyId}. Please check permissions.`);
        } finally {
            setIsProcessing(false);
        }
    };
    // --- END NEW HANDLER ---

    // Convert keys object to an array for mapping (Unchanged)
    const keysArray = keys ? Object.entries(keys).map(([id, data]) => ({ id, ...data })) : [];

    return (
        <>
            {selectedKeyId && (
                <QrCodeModal 
                    keyId={selectedKeyId} 
                    onClose={() => setSelectedKeyId(null)} 
                />
            )}

            <div className="space-y-8">
                <h1 className="text-3xl font-bold text-brand-maroon">
                    Manage Keys
                </h1>

                {/* --- SECTION 1: ADD NEW KEY (Unchanged) --- */}
                <Card>
                    <h2 className="text-2xl font-bold text-gray-800">Add a New Key</h2>
                    <form onSubmit={handleAddKey} className="mt-4 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <Label htmlFor="keyId">Key ID (e.g., "LAB 1" or "CS 101")</Label>
                                <Input
                                    id="keyId"
                                    type="text"
                                    value={newKeyId}
                                    onChange={(e) => setNewKeyId(e.target.value)}
                                    placeholder="LAB_1_KEY"
                                    required
                                />
                                <p className="text-xs text-gray-500 mt-1">This will be converted to uppercase with underscores. This ID is permanent and used for the QR code.</p>
                            </div>
                            <div>
                                <Label htmlFor="keyName">Key Name (e.g., "Classroom 201 Key")</Label>
                                <Input
                                    id="keyName"
                                    type="text"
                                    value={newKeyName}
                                    onChange={(e) => setNewKeyName(e.target.value)}
                                    placeholder="Classroom 201 Key"
                                    required
                                />
                            </div>
                        </div>

                        {error && <p className="text-red-600 text-sm text-center">{error}</p>}

                        <div className="text-right">
                            <Button type="submit" disabled={isProcessing}>
                                {isProcessing ? 'Adding...' : 'Add Key to System'}
                            </Button>
                        </div>
                    </form>
                </Card>

                {/* --- SECTION 2: EXISTING KEYS (UPDATED BUTTONS) --- */}
                <Card>
                    <h2 className="text-2xl font-bold text-gray-800">Existing Keys</h2>
                    
                    {loading && <p>Loading keys...</p>}

                    {!loading && keysArray.length === 0 && (
                        <p className="text-gray-600 mt-4">No keys found in the system. Add one using the form above.</p>
                    )}

                    {!loading && keysArray.length > 0 && (
                    <ul className="mt-4 divide-y divide-gray-200">
                        {keysArray.map((key) => (
                            <li key={key.id} className="py-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <KeyIcon className="w-6 h-6 text-gray-500" />
                                    <div>
                                        <p className="text-lg font-bold text-gray-900">{key.id}</p>
                                        <p className="text-sm text-gray-600">{key.name}</p>
                                    </div>
                                </div>
                                
                                {/* --- UPDATED ACTION BUTTONS --- */}
                                <div className="flex space-x-2 items-center"> 
                                    <Button 
                                        // 1. Changed to primary maroon color
                                        onClick={() => setSelectedKeyId(key.id)}
                                        className="bg-brand-maroon-700 hover:bg-brand-maroon-800 py-2 px-3 text-sm" // Compact size
                                        disabled={isProcessing}
                                    >
                                        Print QR Code
                                    </Button>
                                    <Button 
                                        // 2. Kept red, ensured same height/padding as the Print button
                                        onClick={() => handleDeleteKey(key.id, key.name)}
                                        className="bg-red-600 hover:bg-red-700 p-2 h-10 w-10 flex items-center justify-center" // Fixed height/width
                                        disabled={isProcessing}
                                    >
                                        <TrashIcon className="w-5 h-5" />
                                    </Button>
                                </div>
                                {/* --- END UPDATED ACTION BUTTONS --- */}
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
        </>
    );
}