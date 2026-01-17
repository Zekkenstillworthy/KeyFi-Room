// app/admin/dashboard/page.js

"use client";

import { useState, useEffect, useMemo } from 'react';
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild } from 'firebase/database';
import Link from 'next/link';

import Card from '@/components/Card';
import Button from '@/components/Button';
import { KeyIcon, UserGroupIcon, ClockIcon, ArrowRightIcon } from '@heroicons/react/24/solid';

export default function AdminDashboardPage() {
    const [allKeys, setAllKeys] = useState({});
    const [allUsers, setAllUsers] = useState({});
    const [allRequests, setAllRequests] = useState({});
    const [loading, setLoading] = useState(true);

    // 1. Fetch ALL data for the Overview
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

    // 2. Calculate Metrics
    const metrics = useMemo(() => {
        const keysArray = Object.values(allKeys);
        const totalKeys = keysArray.length;
        const totalUsers = Object.keys(allUsers).length;
        const keysOut = keysArray.filter(key => key.holderId).length;
        const requestsCount = Object.keys(allRequests).length;
        
        // Find overdue keys
        const now = new Date().getTime();
        const overdueCount = keysArray.filter(key => 
            key.returnTime && new Date(key.returnTime).getTime() < now
        ).length;

        return { totalKeys, totalUsers, keysOut, overdueCount, requestsCount };
    }, [allKeys, allUsers, allRequests]);


    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                System Overview
            </h1>
            
            {loading && <p className="text-gray-600">Loading system metrics...</p>}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">

                {/* --- METRIC 1: TOTAL KEYS --- */}
                <MetricCard 
                    title="Total Keys Registered"
                    value={metrics.totalKeys}
                    icon={KeyIcon}
                    color="text-brand-maroon-700"
                    bgColor="bg-brand-maroon-50"
                    loading={loading}
                />

                {/* --- METRIC 2: KEYS CURRENTLY OUT --- */}
                <MetricCard 
                    title="Keys Currently Out"
                    value={metrics.keysOut}
                    icon={KeyIcon}
                    color="text-red-600"
                    bgColor="bg-red-50"
                    loading={loading}
                />

                {/* --- METRIC 3: OVERDUE COUNT --- */}
                <MetricCard 
                    title="OVERDUE Keys"
                    value={metrics.overdueCount}
                    icon={ClockIcon}
                    color="text-orange-500"
                    bgColor="bg-orange-50"
                    loading={loading}
                />

                {/* --- METRIC 4: TOTAL USERS --- */}
                <MetricCard 
                    title="Registered Borrowers"
                    value={metrics.totalUsers}
                    icon={UserGroupIcon}
                    color="text-blue-600"
                    bgColor="bg-blue-50"
                    loading={loading}
                />
            </div>
            
            {/* --- ACTION SHORTCUTS --- */}
            <div className="mt-8 space-y-4">
                <h2 className="text-2xl font-bold text-gray-800 border-b pb-2">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    
                    <ShortcutCard
                        title="Start New Transaction"
                        description="Access manual forms for Checkout, Return, or Reserve."
                        href="/admin/transaction"
                        icon={ArrowRightIcon}
                        buttonText="Go to Center"
                    />

                    <ShortcutCard
                        title="View Incoming Requests"
                        description={`Fulfill ${metrics.requestsCount} pending borrower requests from the queue.`}
                        href="/admin/requests"
                        icon={ArrowRightIcon}
                        buttonText={`View Queue (${metrics.requestsCount})`}
                    />
                </div>
            </div>
        </div>
    );
}

// --- Helper Components ---

const MetricCard = ({ title, value, icon: Icon, color, bgColor, loading }) => (
    <Card className="p-5 flex items-start justify-between shadow-lg"> {/* Changed items-center to items-start for better alignment */}
        <div className="space-y-3">
            <p className="text-sm font-medium text-gray-500">{title}</p>
            <p className={`text-4xl font-extrabold ${color}`}>
                {loading ? '---' : value}
            </p>
        </div>
        
        {/* --- ICON ENHANCEMENT --- */}
        <div className={`p-3 rounded-full ${bgColor.replace('50', '200')}`}> {/* Use a darker background for the circle */}
            <Icon className={`w-8 h-8 ${color}`} />
        </div>
        {/* --- END ICON ENHANCEMENT --- */}
    </Card>
);

const ShortcutCard = ({ title, description, href, buttonText, icon: Icon }) => (
    <Card className="p-5 flex flex-col justify-between shadow-xl border border-gray-200"> {/* Added border for cleaner separation */}
        <h3 className="text-xl font-bold text-brand-maroon-700">{title}</h3>
        <p className="mt-2 text-gray-600 mb-4">{description}</p>
        <Link href={href} className="mt-auto">
            {/* --- BUTTON STYLING FIX --- */}
            <Button className="w-full bg-brand-maroon-700 hover:bg-brand-maroon-800">
                {buttonText}
                <Icon className="w-5 h-5 ml-2" />
            </Button>
        </Link>
    </Card>
);