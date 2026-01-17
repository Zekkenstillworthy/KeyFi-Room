// /home/makima/Projects/keyfiroom-app/app/admin/logs/page.js

"use client";

import Button from '@/components/Button'; // ADDED Button import
import Card from '@/components/Card';
import Input from '@/components/Input';
import { database } from '@/lib/firebase';
import { limitToLast, onValue, orderByChild, query, ref } from 'firebase/database';
import { useEffect, useMemo, useRef, useState } from 'react';

// Helper imports for icons (Need to ensure these are imported for consistency)


export default function LogsPage() {
    const [allLogs, setAllLogs] = useState([]);
    // FIX: Corrected useState declaration
    const [loading, setLoading] = useState(true); 
    const [searchTerm, setSearchTerm] = useState('');
    const [activeStatus, setActiveStatus] = useState('ALL');
    
    const logsListRef = useRef(null);
    
    // 1. Fetch all logs (Unchanged)
    useEffect(() => {
        setLoading(true);
        const logsRef = query(
            ref(database, 'Logs'),
            orderByChild('timestamp'),
            limitToLast(200)
        );
        
        const unsubscribe = onValue(logsRef, (snapshot) => {
            const logsData = [];
            snapshot.forEach(child => {
                logsData.push({ id: child.key, ...child.val() });
            });
            setAllLogs(logsData.reverse());
            setLoading(false);
        });

        return () => unsubscribe();
    }, []);

    // 2. Filter logs based on active status + search term
    const filteredLogs = useMemo(() => {
        let logs = allLogs; // Use let for modification

        if (activeStatus !== 'ALL') {
            logs = logs.filter(log => log.action === activeStatus);
        }

        if (!searchTerm) {
            return logs;
        }

        const lowerCaseSearch = searchTerm.toLowerCase();

        return logs.filter(log => {
            return (
                log.keyId?.toLowerCase().includes(lowerCaseSearch) ||
                log.borrowerId?.toLowerCase().includes(lowerCaseSearch) ||
                log.borrowerName?.toLowerCase().includes(lowerCaseSearch)
            );
        });
    }, [allLogs, searchTerm, activeStatus]);

    // Helper to determine badge color (Reused from other files)
    const getActionTagColor = (action) => {
        if (action === 'CHECKOUT') return 'border-red-600 text-red-600';
        if (action === 'RETURN') return 'border-green-600 text-green-600';
        if (action === 'RESERVE') return 'border-purple-600 text-purple-600';
        return 'border-gray-600 text-gray-600';
    };


    // --- 3. PRINT HANDLER FUNCTION (UNCHANGED) ---
    const handlePrint = () => {
        if (!logsListRef.current) return;

        const content = logsListRef.current;
        const printWindow = window.open('', '', 'height=600,width=800');
        
        // Write the necessary structure and styling to the new window
        printWindow.document.write('<html><head><title>Transaction Audit Log</title>');
        printWindow.document.write('<style>');
        // Use a simple print-friendly layout
        printWindow.document.write(`
            body { font-family: Arial, sans-serif; margin: 20px; }
            h1 { color: #8A202A; border-bottom: 2px solid #8A202A; padding-bottom: 10px; margin-bottom: 20px; }
            ul { list-style: none; padding: 0; }
            li { border-bottom: 1px solid #ccc; padding: 10px 0; display: flex; justify-content: space-between; }
            .action { font-weight: bold; margin-right: 15px; }
            .info { font-size: 14px; color: #555; }
        `);
        printWindow.document.write('</style></head><body>');
        printWindow.document.write('<h1>KeyFiRoom Transaction Log</h1>');
        
        // Loop through filtered logs and create print-friendly <li> elements
        printWindow.document.write('<ul>');
        filteredLogs.forEach(log => {
            printWindow.document.write(`
                <li>
                    <div style="flex-grow: 1;">
                        <span class="action">${log.action}</span>
                        <span>Key: ${log.keyId}</span>
                        <span class="info"> | By: ${log.borrowerName || "Unknown"} (${log.borrowerId || "N/A"})</span>
                    </div>
                    <span class="info">${new Date(log.timestamp).toLocaleString()}</span>
                </li>
            `);
        });
        printWindow.document.write('</ul>');
        
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
        printWindow.close();
    };
    // --- END PRINT HANDLER ---

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                Full Transaction Log
            </h1>

            {/* --- SECTION 1: SEARCH AND FILTERS --- */}
            <Card>
                <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-end">
                    <div className="flex-1">
                        <h2 className="text-xl sm:text-2xl font-bold text-gray-800">Search Logs</h2>
                        <p className="text-xs sm:text-sm text-gray-600 mt-1">
                            Search by Key ID, Student ID, or Borrower Name. Showing the last 200 transactions.
                        </p>
                    </div>
                    <Button 
                        onClick={handlePrint}
                        className="bg-brand-maroon-700 hover:bg-brand-maroon-800 w-full sm:w-auto whitespace-nowrap"
                        fullWidth={false}
                        disabled={loading || filteredLogs.length === 0}
                    >
                        Print Current View
                    </Button>
                </div>
                
                <Input
                    type="text"
                    placeholder="Search logs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="mt-4"
                />
            </Card>

            {/* --- SECTION 2: LOG LIST --- */}
            <Card>
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-800">History</h2>

                    {/* Status Tabs */}
                    <div className="flex flex-wrap gap-2 sm:inline-flex sm:rounded-full sm:bg-gray-100 sm:p-1 text-xs font-medium sm:text-sm">
                        {['ALL', 'CHECKOUT', 'RETURN', 'RESERVE'].map(status => (
                            <button
                                key={status}
                                type="button"
                                onClick={() => setActiveStatus(status)}
                                className={`px-2.5 sm:px-3 py-1.5 rounded-full transition-colors duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-brand-maroon-600 whitespace-nowrap text-[10px] sm:text-xs md:text-sm
                                    ${activeStatus === status
                                        ? 'bg-brand-maroon-700 text-white shadow-sm'
                                        : 'text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-white'}`}
                            >
                                {status === 'ALL' ? 'All' : status === 'CHECKOUT' ? 'Checked Out' : status === 'RETURN' ? 'Returned' : 'Reserved'}
                            </button>
                        ))}
                    </div>
                </div>
                
                {loading && <p className="mt-4">Loading logs...</p>}

                {!loading && filteredLogs.length === 0 && (
                    <p className="mt-4 text-gray-600">
                        {searchTerm
                            ? 'No logs match your search in this tab.'
                            : 'No transaction history found for this status.'}
                    </p>
                )}

                {!loading && filteredLogs.length > 0 && (
                    <div ref={logsListRef}>
                        <ul className="mt-4 divide-y divide-gray-200">
                            {filteredLogs.map(log => (
                                <li key={log.id} className="py-3">
                                    <div className="flex flex-col md:flex-row md:justify-between md:items-center">
                                        {/* Log Action */}
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                <span className={`font-bold text-sm px-2 py-0.5 rounded border ${getActionTagColor(log.action)}`}>
                                                    {log.action}
                                                </span>
                                                {' - Key: '}
                                                <span className="text-gray-900">{log.keyId}</span>
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                By: <span className="text-brand-maroon-700 font-semibold">{log.borrowerName || "Unknown"}</span>
                                                {' ('}{log.borrowerId || "N/A"}{')'}
                                            </p>
                                        </div>
                                        {/* Timestamp */}
                                        <p className="text-sm text-gray-500 md:text-right mt-1 md:mt-0">
                                            {new Date(log.timestamp).toLocaleString()}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </Card>
        </div>
    );
}