"use client";

import QRCode from "react-qr-code";
import Button from "./Button";
import { XMarkIcon } from '@heroicons/react/24/solid';
import { useRef } from 'react'; // <-- This line is now fixed

export default function QrCodeModal({ keyId, onClose }) {
  const qrCodeRef = useRef(null);

  // This function triggers the browser's print dialog
  const handlePrint = () => {
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write('<html><head><title>Print Key QR Code</title>');
    printWindow.document.write('<style>@media print { body { -webkit-print-color-adjust: exact; } .no-print { display: none; } } body { font-family: sans-serif; text-align: center; margin-top: 50px; }</style>');
    printWindow.document.write('</head><body>');
    printWindow.document.write(qrCodeRef.current.innerHTML); // Get the content to print
    printWindow.document.write('</body></html>');
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    printWindow.close();
  };

  return (
    // This is the modal "backdrop"
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      
      {/* This is the modal content */}
      <div className="bg-white rounded-lg shadow-xl p-8 max-w-sm w-full relative">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 no-print"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        {/* Content to be printed */}
        <div ref={qrCodeRef} className="printable-content">
          <h2 className="text-2xl font-bold text-center text-gray-900">
            {keyId}
          </h2>
          <p className="text-center text-gray-600 mb-6">
            Attach this QR code to the physical key.
          </p>

          {/* The QR Code itself */}
          <div className="w-full p-4 bg-white rounded-lg border border-gray-200">
            <QRCode
              value={keyId}
              style={{ height: "auto", maxWidth: "100%", width: "100%" }}
              viewBox={`0 0 256 256`}
            />
          </div>
        </div>

        {/* Print Button (won't be printed) */}
        <Button onClick={handlePrint} className="w-full mt-6 no-print">
          Print
        </Button>
      </div>
    </div>
  );
}