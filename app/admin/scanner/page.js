"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Html5QrcodeScanner, Html5Qrcode } from 'html5-qrcode';
import Card from '@/components/Card';
import { CameraIcon, ArrowUpOnSquareIcon } from '@heroicons/react/24/solid';

// --- THIS IS THE FIX ---
import Input from '@/components/Input'; // <-- Add this import

export default function ScannerPage() {
    const [scannedKeyId, setScannedKeyId] = useState(null);
    const [error, setError] = useState(null);
    const router = useRouter();

    // This function is called when a QR code is successfully scanned
    const onScanSuccess = (decodedText, decodedResult) => {
        setScannedKeyId(decodedText);
        // Stop the scanner
        if (window.html5QrCodeScanner) {
            try {
                window.html5QrCodeScanner.clear().catch(err => console.error("Failed to clear scanner:", err));
                window.html5QrCodeScanner = null;
            } catch (err) {
                console.error("Failed to clear scanner:", err);
            }
        }
        // Redirect to the key's specific history page
        router.push(`/admin/key/${decodedText}`);
    };

    // This function is called if the camera fails
    const onScanFailure = (errorMessage) => {
        // We can ignore "QR code not found" errors
        if (errorMessage.includes("No QR code found")) {
            return;
        }
        console.warn(`QR Code scan error: ${errorMessage}`);
        setError("Scanner error. Please try again.");
    };

    // --- NEW: File Upload Handler ---
    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) {
            return;
        }

        try {
            // We need to create a *new* instance for file scanning
            const html5QrCode = new Html5Qrcode("qr-file-reader");
            const decodedText = await html5QrCode.scanFile(file, false);
            onScanSuccess(decodedText, null);
        } catch (err) {
            console.error(err);
            setError("Could not read QR code from the uploaded file. Please try again.");
        }
    };

    // --- MODIFIED: useEffect with correct async pattern ---
    useEffect(() => {
        // Define an async function inside the effect
        const startScanner = () => {
            // Check if one is already running or if we've scanned
            if (!scannedKeyId && !window.html5QrCodeScanner) {
                window.html5QrCodeScanner = new Html5QrcodeScanner(
                    "qr-camera-reader", // ID of the div to render the scanner
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 250 },
                    },
                    false // verbose
                );
                window.html5QrCodeScanner.render(onScanSuccess, onScanFailure);
            }
        };

        // Call the function
        startScanner();

        // Cleanup function to clear the scanner on unmount
        return () => {
            if (window.html5QrCodeScanner) {
                try {
                    window.html5QrCodeScanner.clear().catch(err => console.error("Failed to clear scanner:", err));
                    window.html5QrCodeScanner = null;
                } catch (err) {
                    console.error("Failed to clear scanner:", err);
                }
            }
        };
    }, [scannedKeyId]); // Dependency array is correct

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon">
                QR Code Scanner
            </h1>

            {/* --- SECTION 1: LIVE CAMERA SCANNER --- */}
            <Card className="max-w-xl mx-auto p-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <CameraIcon className="w-6 h-6" /> Live Camera Scan
                </h2>
                
                {/* This is where the camera scanner will be rendered */}
                <div id="qr-camera-reader" className="w-full"></div>

                {scannedKeyId && (
                    <div className="p-4 text-center">
                        <p className="text-lg text-gray-700">Scanned Key:</p>
                        <p className="text-2xl font-bold text-green-600">{scannedKeyId}</p>
                        <p className="mt-2 text-gray-600">Redirecting...</p>
                    </div>
                )}
            </Card>
            
            {/* --- SECTION 2: FALLBACK FILE UPLOAD --- */}
            <Card className="max-w-xl mx-auto p-4">
                <h2 className="text-xl font-semibold text-gray-800 mb-2 flex items-center gap-2">
                    <ArrowUpOnSquareIcon className="w-6 h-6" /> Fallback Upload
                </h2>
                <p className="text-sm text-gray-600 mb-4">
                    If the camera isn't working, you can upload a photo of a QR code.
                </p>
                <Input
                    type="file"
                    accept="image/*"
                    onChange={handleFileUpload}
                    className="file:mr-4 file:py-2 file:px-4
                              file:rounded-full file:border-0
                              file:text-sm file:font-semibold
                              file:bg-brand-maroon-100 file:text-brand-maroon-700
                              hover:file:bg-brand-maroon-200"
                />
                {/* This is a hidden element for the file scanner to bind to */}
                <div id="qr-file-reader" className="hidden"></div>
            </Card>

            {error && (
                <div className="max-w-xl mx-auto p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
                    <p><span className="font-bold">Error:</span> {error}</p>
                </div>
            )}
        </div>
    );
}