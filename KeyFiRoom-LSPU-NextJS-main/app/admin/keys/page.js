// /home/makima/Projects/keyfiroom-app/app/admin/keys/page.js

"use client";

import Button from '@/components/Button';
import Card from '@/components/Card';
import Input from '@/components/Input';
import Label from '@/components/Label';
import QrCodeModal from '@/components/QrCodeModal';
import { database } from '@/lib/firebase';
import { InformationCircleIcon, KeyIcon, QrCodeIcon, TrashIcon } from '@heroicons/react/24/outline'; // ADDED 'InformationCircleIcon'
import { onValue, ref, remove, set } from 'firebase/database'; // ADDED 'remove'
import Link from 'next/link'; // Ensure Link is imported
import { useEffect, useState } from 'react';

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
    
    // --- NEW HANDLER: DELETE KEY (UNCHANGED) ---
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
                            <li 
                                key={key.id} 
                                className="py-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex items-start gap-3 sm:items-center">
                                    <KeyIcon className="w-6 h-6 text-gray-500 flex-shrink-0" />
                                    <div className="min-w-0">
                                        <p className="text-lg font-bold text-gray-900 break-words">{key.id}</p>
                                        <p className="text-sm text-gray-600 break-words">{key.name}</p>
                                    </div>
                                </div>
                                
                                {/* --- UPDATED ACTION BUTTONS --- */}
                                <div className="flex flex-wrap gap-2 sm:justify-end">
                                    {/* NEW BUTTON: View Details */}
                                    <Link 
                                        href={`/admin/key/${key.id}`}
                                        className="bg-gray-400 hover:bg-gray-500 p-2 h-10 w-10 flex items-center justify-center rounded-xl text-white transition-colors"
                                    >
                                        <InformationCircleIcon className="w-5 h-5" />
                                    </Link>
                                    
                                    <Button 
                                        onClick={() => setSelectedKeyId(key.id)}
                                        className="bg-brand-maroon-700 hover:bg-brand-maroon-800 p-2 h-10 w-10 flex items-center justify-center"
                                        fullWidth={false}
                                        aria-label={`Print QR code for ${key.id}`}
                                        disabled={isProcessing}
                                    >
                                        <QrCodeIcon className="w-5 h-5" />
                                    </Button>
                                    <Button 
                                        onClick={() => handleDeleteKey(key.id, key.name)}
                                        className="bg-red-600 hover:bg-red-700 p-2 h-10 w-10 flex items-center justify-center"
                                        fullWidth={false}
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