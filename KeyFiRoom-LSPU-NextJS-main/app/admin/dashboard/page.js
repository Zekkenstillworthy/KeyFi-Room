// /home/makima/Projects/keyfiroom-app/app/admin/dashboard/page.js

"use client";

import { database } from '@/lib/firebase';
import { onValue, ref } from 'firebase/database';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';

import Button from '@/components/Button';
import Card from '@/components/Card';
import Input from '@/components/Input';
import KeyCountdownEntry from '@/components/KeyCountdownEntry';
import MetricCard from '@/components/MetricCard';
import { getKeyStatusInfo } from '@/lib/keyStatusUtils';
import {
    ArrowPathIcon,
    ArrowRightIcon,
    ClipboardDocumentListIcon,
    ClockIcon,
    KeyIcon,
    KeyIcon as KeySolidIcon,
    ListBulletIcon,
    MagnifyingGlassIcon,
    UserGroupIcon
} from '@heroicons/react/24/solid';

export default function AdminDashboardPage() {
    const [allKeys, setAllKeys] = useState({});
    const [allUsers, setAllUsers] = useState({});
    const [allRequests, setAllRequests] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        const keysRef = ref(database, 'Keys');
        const usersRef = ref(database, 'Borrowers');
        const requestsRef = ref(database, 'Requests');

        const unsubscribeKeys = onValue(keysRef, (snapshot) => {
            setAllKeys(snapshot.val() || {});
        });

        const unsubscribeUsers = onValue(usersRef, (snapshot) => {
            setAllUsers(snapshot.val() || {});
        });

        const unsubscribeRequests = onValue(requestsRef, (snapshot) => {
            setAllRequests(snapshot.val() || {});
            setLoading(false);
        });

        return () => { 
            unsubscribeKeys(); 
            unsubscribeUsers(); 
            unsubscribeRequests();
        };
    }, []);

    const metrics = useMemo(() => {
        const keysArray = Object.values(allKeys);
        const totalKeys = keysArray.length;
        const totalUsers = Object.keys(allUsers).length;
        const keysOut = keysArray.filter(key => key.holderId).length;
        const requestsCount = Object.keys(allRequests).length;
        
        const now = new Date().getTime();
        const overdueCount = keysArray.filter(key => 
            key.returnTime && new Date(key.returnTime).getTime() < now
        ).length;

        return { totalKeys, totalUsers, keysOut, overdueCount, requestsCount };
    }, [allKeys, allUsers, allRequests]);

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-4xl font-bold bg-gradient-to-r from-brand-maroon-700 to-brand-maroon-900 bg-clip-text text-transparent">
                        System Overview
                    </h1>
                    <p className="text-gray-600 mt-2">Real-time key management dashboard</p>
                </div>
            </div>
            
            {loading && (
                <div className="flex items-center space-x-2 text-gray-600">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Loading system metrics...</span>
                </div>
            )}

{/* Metrics Grid (REORDERED FOR PAIRED LAYOUT) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                
                {/* 1. Total Keys (Position 1) */}
                <MetricCard 
                    title="Total Keys"
                    value={metrics.totalKeys}
                    icon={KeyIcon}
                    color="text-brand-maroon-700"
                    bgColor="bg-brand-maroon-50"
                    loading={loading}
                    valueClass="text-4xl font-extrabold" 
                />
                
                {/* 2. Borrowers (Moved to Position 2) */}
                <MetricCard 
                    title="Borrowers"
                    value={metrics.totalUsers}
                    icon={UserGroupIcon}
                    color="text-brand-maroon-700" 
                    bgColor="bg-brand-maroon-50" 
                    loading={loading}
                    valueClass="text-4xl font-extrabold" 
                />

                {/* 3. Keys Out (Moved to Position 3) */}
                <MetricCard 
                    title="Keys Out"
                    value={metrics.keysOut}
                    icon={KeyIcon}
                    color="text-amber-600"
                    bgColor="bg-amber-50"
                    loading={loading}
                    className={metrics.keysOut > 0 ? "border-2 border-amber-400" : ""} 
                    valueClass="text-4xl font-extrabold text-amber-600"
                />

                {/* 4. Overdue Keys (Moved to Position 4) */}
                <MetricCard 
                    title="Overdue Keys"
                    value={metrics.overdueCount}
                    icon={ClockIcon}
                    color="text-red-600"
                    bgColor="bg-red-50"
                    loading={loading}
                    className={metrics.overdueCount > 0 ? "border-2 border-red-400" : ""} 
                    valueClass="text-4xl font-extrabold text-red-600"
                />
            </div>
            
            {/* Quick Actions (6 Cards - Consistent Color Theme) */}
            <div className="space-y-6">
                <h2 className="text-2xl font-bold text-gray-900">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    
                    {/* 1. New Transaction (MAROON) */}
                    <Card hover={true} className="group">
                        <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-brand-maroon-100 to-brand-maroon-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <ArrowPathIcon className="w-6 h-6 text-brand-maroon-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">New Transaction</h3>
                                <p className="text-gray-600 mb-4 text-sm">Process checkout, return, or reserve a key</p>
                                <Link href="/admin/transaction">
                                    <Button size="sm" fullWidth={false} className="w-auto bg-brand-maroon-700 hover:bg-brand-maroon-800">
                                        <span className="flex items-center">Go to Center<ArrowRightIcon className="w-4 h-4 ml-2" /></span>
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>

                    {/* 2. Pending Requests (AMBER/GOLD) */}
                    <Card hover={true} className="group">
                        <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <ClipboardDocumentListIcon className="w-6 h-6 text-amber-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                    Pending Requests
                                    {metrics.requestsCount > 0 && (
                                        <span className="ml-2 inline-flex items-center justify-center px-2 py-1 text-xs font-bold leading-none text-white bg-red-600 rounded-full">
                                            {metrics.requestsCount}
                                        </span>
                                    )}
                                </h3>
                                <p className="text-gray-600 mb-4 text-sm">Review and fulfill borrower requests</p>
                                <Link href="/admin/requests">
                                    <Button size="sm" fullWidth={false} className="w-auto bg-amber-600 hover:bg-amber-700">
                                        <span className="flex items-center">View Queue<ArrowRightIcon className="w-4 h-4 ml-2" /></span>
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>
                    
                    {/* 3. QR Code Lookup (MAROON) */}
                    <Card hover={true} className="group">
                        <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-brand-maroon-100 to-brand-maroon-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <MagnifyingGlassIcon className="w-6 h-6 text-brand-maroon-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">QR Code Lookup</h3>
                                <p className="text-gray-600 mb-4 text-sm">Scan Key or Borrower QR code for detail lookup</p>
                                <Link href="/admin/scanner">
                                    <Button size="sm" fullWidth={false} className="w-auto bg-brand-maroon-700 hover:bg-brand-maroon-800">
                                        <span className="flex items-center">Go to Scanner<ArrowRightIcon className="w-4 h-4 ml-2" /></span>
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>

                    {/* 4. Manage Borrowers (AMBER/GOLD) */}
                    <Card hover={true} className="group">
                        <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <UserGroupIcon className="w-6 h-6 text-amber-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Borrowers</h3>
                                <p className="text-gray-600 mb-4 text-sm">View, search, and audit all user accounts</p>
                                <Link href="/admin/borrowers">
                                    <Button size="sm" fullWidth={false} className="w-auto bg-amber-600 hover:bg-amber-700">
                                        <span className="flex items-center">View List<ArrowRightIcon className="w-4 h-4 ml-2" /></span>
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>
                    
                    {/* 5. Manage Keys (MAROON) */}
                    <Card hover={true} className="group">
                        <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-brand-maroon-100 to-brand-maroon-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <KeySolidIcon className="w-6 h-6 text-brand-maroon-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Manage Keys</h3>
                                <p className="text-gray-600 mb-4 text-sm">Add, update, or delete physical keys</p>
                                <Link href="/admin/keys">
                                    <Button size="sm" fullWidth={false} className="w-auto bg-brand-maroon-700 hover:bg-brand-maroon-800">
                                        <span className="flex items-center">View List<ArrowRightIcon className="w-4 h-4 ml-2" /></span>
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>
                    
                    {/* 6. View Logs (AMBER/GOLD) */}
                    <Card hover={true} className="group">
                        <div className="flex items-start space-x-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-amber-100 to-amber-200 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                                <ListBulletIcon className="w-6 h-6 text-amber-700" />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-gray-900 mb-2">Transaction Logs</h3>
                                <p className="text-gray-600 mb-4 text-sm">View and print full audit history</p>
                                <Link href="/admin/logs">
                                    <Button size="sm" fullWidth={false} className="w-auto bg-amber-600 hover:bg-amber-700">
                                        <span className="flex items-center">View Logs<ArrowRightIcon className="w-4 h-4 ml-2" /></span>
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* --- NEW SECTION: ACTIVE KEYS COUNTDOWN (with Search/Sort) --- */}
            <div className="space-y-6">
                <ActiveKeysSection allKeys={allKeys} loading={loading} />
            </div>
        </div>
    );
}

// --- ActiveKeysSection (CORRECTED with LET and Search functionality) ---
function ActiveKeysSection({ allKeys, loading }) {
    const [searchTerm, setSearchTerm] = useState('');
    
    const keysArray = useMemo(() => {
        if (!allKeys) return [];
        
        // FIX: Use 'let' for list
        let list = Object.entries(allKeys) 
            .map(([id, data]) => ({ id, ...data }))
            .filter(key => {
                const statusInfo = getKeyStatusInfo(key);
                return statusInfo.isHeld || statusInfo.isReserved; 
            });
            
        // Apply search filter
        if (searchTerm) {
            const lowerCaseSearch = searchTerm.toLowerCase();
            // FIX: This reassignment is now valid
            list = list.filter(key => 
                key.id.toLowerCase().includes(lowerCaseSearch) ||
                key.holderName?.toLowerCase().includes(lowerCaseSearch) ||
                key.reservedByName?.toLowerCase().includes(lowerCaseSearch)
            );
        }

        // Sorts overdue keys to the top, then by due time
        list.sort((a, b) => {
            const timeA = new Date(a.returnTime || a.reservationEnd).getTime();
            const timeB = new Date(b.returnTime || b.reservationEnd).getTime();
            const now = new Date().getTime();

            const isOverdueA = timeA < now && a.holderId;
            const isOverdueB = timeB < now && b.holderId;

            // Overdue comes first
            if (isOverdueA && !isOverdueB) return -1;
            if (!isOverdueA && isOverdueB) return 1;

            // Otherwise, sort by the soonest due time
            return timeA - timeB; 
        });
        
        return list;
    }, [allKeys, searchTerm]);

    const hasActiveKeys = keysArray.length > 0;

    return (
        <Card className="shadow-xl">
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2 mb-4 border-b pb-2">
                <ClockIcon className="w-6 h-6 text-brand-maroon-700" /> Active Key Status & Countdown
            </h2>
            
            {/* Search Input */}
            <Input
                type="text"
                placeholder="Search by Key ID or Holder Name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="mb-4"
            />

            {loading && <p className="text-center py-6 text-gray-500">Loading active key list...</p>}

            {!loading && !hasActiveKeys && (
                <p className="text-center py-6 text-gray-600">
                    No keys are currently checked out or reserved.
                </p>
            )}

            {!loading && hasActiveKeys && (
                <ul className="divide-y divide-gray-200">
                    {keysArray.map((key) => (
                        <KeyCountdownEntry 
                            key={key.id} 
                            keyId={key.id} 
                            keyData={key} 
                        />
                    ))}
                </ul>
            )}
        </Card>
    );
}

// --- Helper Components (UNCHANGED) ---

const ShortcutCard = ({ title, description, href, buttonText, icon: Icon }) => (
    <Card className="p-5 flex flex-col justify-between shadow-xl border border-gray-200">
        <h3 className="text-xl font-bold text-brand-maroon-700">{title}</h3>
        <p className="mt-2 text-gray-600 mb-4">{description}</p>
        <Link href={href} className="mt-auto">
            <Button className="w-full bg-brand-maroon-700 hover:bg-brand-maroon-800">
                {buttonText}
                <Icon className="w-5 h-5 ml-2" />
            </Button>
        </Link>
    </Card>
);