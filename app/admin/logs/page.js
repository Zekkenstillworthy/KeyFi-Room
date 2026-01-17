"use client";

import { useState, useEffect, useMemo, useRef } from 'react'; // ADDED useRef
import { database } from '@/lib/firebase';
import { ref, onValue, query, orderByChild, limitToLast } from 'firebase/database';
import Card from '@/components/Card';
import Input from '@/components/Input';
import Button from '@/components/Button'; // ADDED Button import

export default function LogsPage() {
    const [allLogs, setAllLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    
    // --- 1. ADD REF TO TARGET PRINT AREA ---
    const logsListRef = useRef(null);
    // ------------------------------------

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

    // 2. Filter logs based on search term (Unchanged)
    const filteredLogs = useMemo(() => {
        if (!searchTerm) {
            return allLogs;
        }
        
        const lowerCaseSearch = searchTerm.toLowerCase();
        
        return allLogs.filter(log => {
            return (
                log.keyId?.toLowerCase().includes(lowerCaseSearch) ||
                log.borrowerId?.toLowerCase().includes(lowerCaseSearch) ||
                log.borrowerName?.toLowerCase().includes(lowerCaseSearch)
            );
        });
    }, [allLogs, searchTerm]);

    // --- 3. PRINT HANDLER FUNCTION ---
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
                <div className="flex justify-between items-end">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">Search Logs</h2>
                        <p className="text-sm text-gray-600 mt-1">
                            Search by Key ID, Student ID, or Borrower Name. Showing the last 200 transactions.
                        </p>
                    </div>
                    <Button 
                        onClick={handlePrint}
                        className="bg-brand-maroon-700 hover:bg-brand-maroon-800"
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
                <h2 className="text-2xl font-bold text-gray-800">History</h2>
                
                {loading && <p className="mt-4">Loading logs...</p>}

                {!loading && filteredLogs.length === 0 && (
                    <p className="mt-4 text-gray-600">
                        {searchTerm ? 'No logs match your search.' : 'No transaction history found.'}
                    </p>
                )}

                {!loading && filteredLogs.length > 0 && (
                    // --- 2. Attach the ref here (Logs are duplicated for print output) ---
                    <div ref={logsListRef}>
                        <ul className="mt-4 divide-y divide-gray-200">
                            {filteredLogs.map(log => (
                                <li key={log.id} className="py-3">
                                    <div className="flex flex-col md:flex-row md:justify-between md:items-center">
                                        {/* Log Action */}
                                        <div>
                                            <p className="font-semibold text-gray-900">
                                                <span className={`font-bold ${
                                                    log.action === 'CHECKOUT' ? 'text-red-600' :
                                                    log.action === 'RESERVE' ? 'text-purple-600' : 'text-green-600'
                                                }`}>
                                                    {log.action}
                                                </span>
                                                {' - Key: '}
                                                <span className="text-gray-900">{log.keyId}</span>
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                By: <span className="text-blue-600">{log.borrowerName || "Unknown"}</span>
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