// app/admin/borrowers/page.js

"use client";

import { useState, useEffect, useMemo } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild } from 'firebase/database';
import Card from '@/components/Card';
import Input from '@/components/Input';
import { UserCircleIcon, PhoneIcon } from '@heroicons/react/24/solid'; // ADDED PhoneIcon

export default function ManageBorrowersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // 1. Fetch all users from Firebase (UNCHANGED FIX)
    useEffect(() => {
        setLoading(true);
        const usersRef = query(
            ref(database, 'Borrowers'),
            orderByChild('fullName')
        );
        
        const unsubscribe = onValue(usersRef, (snapshot) => {
            const usersData = [];
            snapshot.forEach(child => {
                usersData.push({ uid: child.key, ...child.val() });
            });
            setUsers(usersData);
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // 2. Filter users based on search term (UNCHANGED)
    const filteredUsers = useMemo(() => {
        if (!searchTerm) {
            return users;
        }
        
        const lowerCaseSearch = searchTerm.toLowerCase();
        
        return users.filter(user => {
            return (
                user.fullName?.toLowerCase().includes(lowerCaseSearch) ||
                user.borrowerId?.toLowerCase().includes(lowerCaseSearch) ||
                user.email?.toLowerCase().includes(lowerCaseSearch)
            );
        });
    }, [users, searchTerm]);

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Manage Borrowers
            </h1>

            {/* --- SECTION 1: SEARCH BAR (UNCHANGED) --- */}
            <Card>
                <h2 className="text-2xl font-bold text-gray-800">Search Borrowers</h2>
                <p className="text-sm text-gray-600 mt-1">
                    Search by Name, Student ID, or Email.
                </p>
                <Input
                    type="text"
                    placeholder="Search..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mt-4"
                />
            </Card>

            {/* --- SECTION 2: USER LIST (UPDATED) --- */}
            <Card>
                <h2 className="text-2xl font-bold text-gray-800">All Registered Users</h2>
                
                {loading && <p className="mt-4">Loading users...</p>}

                {!loading && filteredUsers.length === 0 && (
                    <p className="mt-4 text-gray-600">
                        {searchTerm ? 'No users match your search.' : 'No users found in the system.'}
                    </p>
                )}

                {!loading && filteredUsers.length > 0 && (
                    <ul className="mt-4 divide-y divide-gray-200">
                        {filteredUsers.map(user => (
                            <li key={user.uid} className="py-4 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <UserCircleIcon className="w-10 h-10 text-gray-400" />
                                    <div>
                                        <p className="text-lg font-bold text-gray-900">
                                            {user.fullName}
                                            {user.role === 'Admin' && (
                                                <span className="ml-2 px-2 py-0.5 bg-brand-maroon-100 text-brand-maroon-700 rounded-full text-xs font-medium">
                                                    Admin
                                                </span>
                                            )}
                                        </p>
                                        <div className="flex space-x-4 text-sm text-gray-600 mt-1">
                                            {/* Student ID / Email */}
                                            <p>{user.borrowerId} | {user.email}</p>
                                            
                                            {/* --- NEW: Cellphone Number Display --- */}
                                            {user.cellphoneNumber && (
                                                <p className="flex items-center gap-1">
                                                    <PhoneIcon className="w-4 h-4 text-gray-500" />
                                                    {user.cellphoneNumber}
                                                </p>
                                            )}
                                            {/* --- END NEW FIELD --- */}
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    {/* Actions */}
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}