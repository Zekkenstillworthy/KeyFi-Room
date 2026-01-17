"use client";

import { QRCodeCanvas } from 'qrcode.react';
import { useRef } from 'react';

// This component just draws a QR code and adds a download button
export default function QrGenerator({ data, size = 200, name = 'Code' }) {
    const canvasRef = useRef(null);

    const handleDownload = () => {
        const canvas = canvasRef.current;
        if (canvas) {
            const dataURL = canvas.toDataURL('image/png');
            const a = document.createElement('a');
            a.href = dataURL;
            a.download = `${name}_QR_Code.png`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
        }
    };

    return (
        <div className="flex flex-col items-center p-4 bg-white rounded-xl shadow-inner border border-gray-200">
            <div className="p-1 mb-3 border border-gray-300 w-fit h-fit">
                <QRCodeCanvas
                    ref={canvasRef}
                    value={data || 'No Data'}
                    size={size}
                    bgColor={"#ffffff"}
                    fgColor={"#000000"}
                    level={"H"}
                />
            </div>
            <button
                onClick={handleDownload}
                className="w-full text-center p-2 rounded-lg font-semibold transition shadow-md bg-teal-600 text-white hover:bg-teal-700"
            >
                Download QR Code
            </button>
        </div>
    );
};