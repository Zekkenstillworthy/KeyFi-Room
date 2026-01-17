// /home/makima/Projects/keyfiroom-app/app/admin/scanner/page.js

"use client";

import Button from '@/components/Button';
import Card from '@/components/Card';
import Label from '@/components/Label';
import Select from '@/components/Select';
import { ArrowUpOnSquareIcon, CameraIcon, PlayIcon, QrCodeIcon, StopIcon } from '@heroicons/react/24/solid';
import { Html5Qrcode, Html5QrcodeSupportedFormats } from 'html5-qrcode';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

// Helper function to guess the content type and return the destination route (UNCHANGED)
const getScanDestination = (scannedId) => {
    if (!scannedId) return null;

    const borrowerIdPattern = /^\d{4}-\d{4}$/;
    if (borrowerIdPattern.test(scannedId)) {
        return `/admin/borrowers/${scannedId}`;
    } 
    
    if (scannedId.includes('_') || scannedId.length < 10) {
        return `/admin/key/${scannedId}`;
    }
    
    if (scannedId.length >= 7 && scannedId.includes('-')) {
         return `/admin/borrowers/${scannedId}`;
    }

    return null; 
};


export default function ScannerPage() {
    const [scannedId, setScannedId] = useState(null);
    const [error, setError] = useState(null);
    const [isScanning, setIsScanning] = useState(false);
    const [isStarting, setIsStarting] = useState(false);
    
    const [availableCameras, setAvailableCameras] = useState([]);
    const [selectedCameraId, setSelectedCameraId] = useState(null);
    const [scanFailedAttempt, setScanFailedAttempt] = useState(false);
    
    const router = useRouter();
    // Ref will now hold the SINGLE Html5Qrcode instance
    const html5QrcodeRef = useRef(null); 
    const qrboxSize = 250;
    const captureCanvasRef = useRef(null); // used to grab a still frame for manual capture


    // --- Core Scanner Functions ---

    const onScanSuccess = (decodedText, decodedResult) => {
        const id = decodedText.trim();
        setScannedId(id);
        
        const destination = getScanDestination(id);

        if (!destination) {
            setError(`Scanned ID "${id}" format is unrecognized. Please check the QR code data.`);
            return;
        }
        
        stopScanner(false); 
        router.push(destination);
    };
    
    const onScanFailure = (errorMessage) => {
        if (errorMessage && errorMessage.includes("No QR code found")) {
            return;
        }
    };

    const stopScanner = (cleanupError = true) => {
        if (html5QrcodeRef.current && isScanning) { // Ensure scanner is actually running before stopping
            setIsStarting(true); 
            
            html5QrcodeRef.current.stop()
                .then(() => {
                    // Do NOT set ref to null, as we want to reuse the instance
                    setIsScanning(false);
                    setIsStarting(false); 
                })
                .catch(err => {
                    // This often fails silently (or loudly with the DOM error)
                    if (cleanupError) console.warn("Scanner stop warning:", err); 
                    setIsScanning(false);
                    setIsStarting(false); 
                });
        }
    };

    const startScanner = (cameraIdOverride = null) => {
        if (isStarting || isScanning) { // Block if already starting or scanning
             if (isScanning) stopScanner();
             return;
        }

        setIsStarting(true);
        setError(null);
        setScannedId(null);
        setScanFailedAttempt(false);
        
        // Ensure the instance exists (it should due to the useEffect below)
        if (!html5QrcodeRef.current) {
            setError("Scanner not initialized. Try reloading the page.");
            setIsStarting(false);
            return;
        }

           // 1. Determine the camera constraint:
           // Html5Qrcode start() works best with a raw deviceId string. Use it directly when available;
           // otherwise fall back to environment-facing selection.
           const targetId = cameraIdOverride || selectedCameraId;
           const cameraConstraint = targetId || { facingMode: "environment" };
        
        // 2. Start scanning with the robust constraint
        html5QrcodeRef.current.start(
            cameraConstraint,
            {
                fps: 12,
                qrbox: { width: qrboxSize + 40, height: qrboxSize + 40 }, // slightly larger box improves decode reliability
                aspectRatio: 1.0, 
                disableFlip: false 
            },
            onScanSuccess,
            onScanFailure 
        )
        .then(() => {
            setIsScanning(true);
            setIsStarting(false);
        })
        .catch(err => {
            setError(`Camera failed to initialize. Please try selecting a different camera or check permissions.`);
            console.error("Camera start failed:", err);
            setScanFailedAttempt(true); 
            setIsStarting(false);
            // Crucially, DO NOT nullify the ref here, as we reuse the instance.
            // The library itself will handle the video cleanup inside its failure path.
        });
    };
    
    const handleFileUpload = async (e) => {
        setError(null);
        const file = e.target.files[0];
        if (!file) return;

        stopScanner();
        // Short delay to allow stream to close completely
        await new Promise(resolve => setTimeout(resolve, 500)); 

        try {
            // Note: File scanning always uses a new temporary instance, which is fine
            const html5QrCode = new Html5Qrcode("qr-file-reader");
            const decodedText = await html5QrCode.scanFile(file, false);
            onScanSuccess(decodedText, null);
            html5QrCode.stop().catch(err => console.warn("File scanner stop warning:", err));
        } catch (err) {
            setError("Could not read QR code from the uploaded file. Try ensuring the QR is clear and centered.");
        }
    };

    // Capture current video frame and decode like the fallback upload
    const handleCaptureAndScan = async () => {
        setError(null);

        const videoEl = document.querySelector('#qr-camera-reader video');
        if (!videoEl || videoEl.readyState < 2) {
            setError("Camera is not ready. Start the scanner and try again.");
            return;
        }

        if (!captureCanvasRef.current) {
            captureCanvasRef.current = document.createElement('canvas');
        }

        // Prepare canvas and attempt two-pass decode: crop first, then full frame fallback
        const canvas = captureCanvasRef.current;
        const ctx = canvas.getContext('2d');

        const safeStop = (scanner) => {
            try {
                // 2 = SCANNING, 3 = PAUSED; only stop when active
                const state = typeof scanner.getState === 'function' ? scanner.getState() : null;
                if (state === 2 || state === 3) {
                    return scanner.stop();
                }
            } catch (_) {
                /* ignore */
            }
            return Promise.resolve();
        };

        const attemptDecode = async (drawFn, label) => {
            drawFn();
            const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            if (!blob) throw new Error('capture-blob-null');
            const file = new File([blob], `capture-${label}.png`, { type: 'image/png' });
            const tempScanner = new Html5Qrcode("qr-capture-reader", {
                formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE]
            });
            try {
                const decodedText = await tempScanner.scanFile(file, false);
                onScanSuccess(decodedText, null);
                return true;
            } finally {
                await safeStop(tempScanner).catch(() => {});
            }
        };

        // Single pass: mimic upload fallback by using the full frame
        canvas.width = videoEl.videoWidth;
        canvas.height = videoEl.videoHeight;
        try {
            await attemptDecode(() => {
                ctx.drawImage(videoEl, 0, 0, videoEl.videoWidth, videoEl.videoHeight, 0, 0, canvas.width, canvas.height);
            }, 'full');
        } catch (err) {
            console.error("Capture scan failed:", err);
            setError("Could not read QR from the captured frame. Hold steady, ensure good lighting, and retry.");
        }
    };
    
    // --- LIFECYCLE HOOKS (CRITICAL CHANGE) ---
    useEffect(() => {
        // --- 1. INITIALIZE THE INSTANCE ONCE ---
        if (!html5QrcodeRef.current) {
            html5QrcodeRef.current = new Html5Qrcode("qr-camera-reader");
        }
        
        // --- 2. FETCH AVAILABLE CAMERAS ---
        Html5Qrcode.getCameras().then(devices => {
            if (devices && devices.length) {
                setAvailableCameras(devices);
                const backCamera = devices.find(d => d.label.toLowerCase().includes('back') || d.label.toLowerCase().includes('environment'));
                setSelectedCameraId(backCamera ? backCamera.id : devices[0].id);
            }
        }).catch(err => {
            console.error("Failed to list cameras:", err);
        });

        // Cleanup effect on unmount: stop the stream gracefully
        return () => {
            // Check if the current instance is active before attempting to stop
            if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
                html5QrcodeRef.current.stop().catch(err => console.warn("Cleanup stop warning:", err));
            }
            html5QrcodeRef.current = null; // Finally clear the ref
        };
    }, []); 
    // ------------------------------------------

    // --- Action handler for switching cameras via dropdown
    const handleCameraSwitch = (e) => {
        const newId = e.target.value;
        setSelectedCameraId(newId);
        if (isScanning) {
            stopScanner();
            // Wait for the stop process to be completed by the promise before restarting
            // Note: The stop promise handles setting isStarting=true/false
            setTimeout(() => startScanner(newId), 600); 
        }
    };

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-brand-maroon flex items-center gap-2">
                <QrCodeIcon className="w-8 h-8"/> Real-Time QR Scanner
            </h1>
            <p className="text-gray-600">Scan a key or borrower ID to access details or logs.</p>

            {error && (
                <div className="max-w-xl mx-auto p-4 bg-red-100 border-l-4 border-red-500 text-red-700">
                    <p><span className="font-bold">Error:</span> {error}</p>
                </div>
            )}
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* --- COLUMN 1: LIVE CAMERA SCANNER --- */}
                <Card className="p-6 shadow-xl border-4 border-brand-maroon-300">
                    <h2 className="text-xl font-semibold text-brand-maroon-700 mb-4 flex items-center gap-2">
                        <CameraIcon className="w-6 h-6" /> Live Scan
                    </h2>
                    
                    {/* Camera Area - keep container empty so html5-qrcode controls DOM safely */}
                    <div className="relative">
                        <div 
                            id="qr-camera-reader" 
                            style={{ minHeight: isScanning ? '350px' : '200px' }} 
                            className={`w-full overflow-hidden border border-gray-300 bg-gray-100 rounded-lg ${
                                isScanning ? '' : 'border-dashed'
                            }`}
                        />

                        {!isScanning && (
                            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-4 gap-3 pointer-events-none">
                                <CameraIcon className="w-12 h-12 text-gray-400"/>
                                <p className="text-gray-600">
                                    Click the button below to request camera access and begin scanning.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* --- CAMERA SELECTOR & CONTROLS --- */}
                    <div className="mt-4 space-y-3">
                        {(availableCameras.length > 1 || scanFailedAttempt) && (
                            <div>
                                <Label htmlFor="camera-select">Select Camera</Label>
                                <Select id="camera-select" value={selectedCameraId || ''} onChange={handleCameraSwitch} disabled={isScanning || isStarting}>
                                    {availableCameras.map(device => (
                                        <option key={device.id} value={device.id}>
                                            {device.label || device.id}
                                        </option>
                                    ))}
                                </Select>
                            </div>
                        )}

                        <div className="flex flex-col items-center gap-3">
                            {!isScanning ? (
                                <Button 
                                    onClick={() => startScanner()} 
                                    className="bg-green-600 hover:bg-green-700 w-48 font-semibold flex items-center justify-center"
                                    disabled={isStarting} 
                                >
                                    {isStarting ? (
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                    ) : (
                                        <PlayIcon className="w-5 h-5 mr-2"/>
                                    )}
                                    {isStarting ? 'Starting...' : 'Start Scanner'}
                                </Button>
                            ) : (
                                <Button 
                                    onClick={stopScanner} 
                                    className="bg-red-600 hover:bg-red-700 w-48 font-semibold flex items-center justify-center"
                                    disabled={isStarting} 
                                >
                                    {isStarting ? 'Stopping...' : <StopIcon className="w-5 h-5 mr-2"/>}
                                    {!isStarting && 'Stop Camera'}
                                </Button>
                            )}

                            <Button
                                onClick={handleCaptureAndScan}
                                className="bg-blue-600 hover:bg-blue-700 w-48 font-semibold flex items-center justify-center"
                                disabled={!isScanning || isStarting}
                            >
                                <CameraIcon className="w-5 h-5 mr-2" />
                                Capture & Scan
                            </Button>
                        </div>
                    </div>
                    {/* --- END CAMERA SELECTOR & CONTROLS --- */}

                    {scannedId && (
                        <div className="p-4 bg-green-50 text-center mt-4 rounded-lg border border-green-200">
                            <p className="text-sm text-green-700 font-semibold">Scan Successful!</p>
                            <p className="text-2xl font-bold text-green-700">{scannedId}</p>
                        </div>
                    )}
                </Card>
                
                {/* --- COLUMN 2: FALLBACK FILE UPLOAD (UNCHANGED) --- */}
                <Card className="p-6 shadow-xl border-4 border-brand-maroon-300">
                    <h2 className="text-xl font-semibold text-brand-maroon-700 mb-4 flex items-center gap-2">
                        <ArrowUpOnSquareIcon className="w-6 h-6" /> Fallback Upload
                    </h2>
                    <p className="text-sm text-gray-600 mb-6">
                        Upload a photo of a key or ID QR code if the live camera is unavailable.
                    </p>
                    
                    <label htmlFor="file-upload" className="mb-2 block text-sm font-medium text-gray-700">Select Image File</label>
                    
                    <input
                        id="file-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="w-full text-sm text-gray-500
                                  file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0
                                  file:text-sm file:font-semibold
                                  file:bg-brand-maroon-100 file:text-brand-maroon-700
                                  hover:file:bg-brand-maroon-200"
                    />
                    {/* Hidden elements for the file/capture scanner library to bind to */}
                    <div id="qr-file-reader" className="hidden"></div>
                    <div id="qr-capture-reader" className="hidden"></div>
                </Card>
            </div>
        </div>
    );
}