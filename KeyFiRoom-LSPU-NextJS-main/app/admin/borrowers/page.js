// /home/makima/Projects/keyfiroom-app/app/admin/borrowers/page.js

"use client";

import { useState, useEffect, useMemo } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild } from 'firebase/database';
import Card from '@/components/Card';
import Input from '@/components/Input';
import Link from 'next/link'; 
import { UserCircleIcon, PhoneIcon, ArrowRightIcon } from '@heroicons/react/24/solid';

// Helper function to get badge styling based on role
const getRoleBadge = (role) => {
    switch (role) {
        case 'Admin':
            return <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 rounded-full text-xs font-medium">Admin</span>;
        case 'Faculty':
            // Use a dark maroon/purple gradient for Faculty
            return <span className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">Faculty</span>;
        case 'Student':
        default:
            // Use a soft gold/maroon for general Student/Borrower
            return <span className="ml-2 px-2 py-0.5 bg-brand-maroon-100/50 text-brand-maroon-700 rounded-full text-xs font-medium">Student</span>;
    }
};

export default function ManageBorrowersPage() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    // 1. Fetch all users from Firebase (UNCHANGED)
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

            {/* --- SECTION 2: USER LIST (UPDATED FOR ROLE BADGES) --- */}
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
                            <Link 
                                key={user.uid} 
                                href={`/admin/borrowers/${user.borrowerId}`} 
                                className="block hover:bg-brand-maroon-50/50 transition-colors duration-200 rounded-lg -mx-2 px-2"
                            >
                                <li className="py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                    <div className="flex items-start gap-3 sm:gap-4 min-w-0 flex-1">
                                        {/* Use user's role to determine icon color/style if desired, or keep generic */}
                                        <UserCircleIcon className="w-10 h-10 text-gray-400 flex-shrink-0" />
                                        <div className="min-w-0 flex-1">
                                            <p className="text-base sm:text-lg font-bold text-gray-900 break-words">
                                                {user.fullName}
                                                {/* DYNAMIC ROLE BADGE */}
                                                {getRoleBadge(user.role)}
                                            </p>
                                            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:gap-x-4 gap-y-1 text-xs sm:text-sm text-gray-600 mt-1">
                                                {/* Student ID / Email */}
                                                <p className="break-all">{user.borrowerId} | {user.email}</p>
                                                
                                                {/* Cellphone Number Display */}
                                                {user.cellphoneNumber && (
                                                    <p className="flex items-center gap-1 flex-shrink-0">
                                                        <PhoneIcon className="w-4 h-4 text-gray-500" />
                                                        <span className="whitespace-nowrap">{user.cellphoneNumber}</span>
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 flex items-center text-sm font-semibold text-brand-maroon-700">
                                        Details 
                                        <ArrowRightIcon className="w-4 h-4 ml-1" />
                                    </div>
                                </li>
                            </Link>
                        ))}
                    </ul>
                )}
            </Card>
        </div>
    );
}