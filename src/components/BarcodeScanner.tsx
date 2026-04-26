import React, { useState, useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { X, Search, Loader2 } from 'lucide-react';

interface BarcodeScannerProps {
  onScan: (barcode: string, productData?: any) => void;
  onClose: () => void;
}

export default function BarcodeScanner({ onScan, onClose }: BarcodeScannerProps) {
  const [lookingUp, setLookingUp] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 }, rememberLastUsedCamera: true },
      /* verbose= */ false
    );

    const onScanSuccess = async (decodedText: string) => {
      scanner.clear();
      setLookingUp(true);
      setError(null);
      
      try {
        // Free Open Food Facts API
        const response = await fetch(`https://world.openfoodfacts.org/api/v2/product/${decodedText}.json`);
        const data = await response.json();
        
        if (data.status === 1) {
          onScan(decodedText, data.product);
        } else {
          onScan(decodedText); // Found barcode but no data
        }
      } catch (err) {
        console.error('OFF API Error:', err);
        onScan(decodedText); // Proceed with just barcode if API fails
      } finally {
        setLookingUp(false);
      }
    };

    scanner.render(onScanSuccess, (err) => {
      // Ignore routine scan errors
    });

    return () => {
      scanner.clear().catch(console.error);
    };
  }, [onScan]);

  return (
    <div className="fixed inset-0 bg-black/80 z-50 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden relative">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 bg-black/20 p-2 rounded-full text-white backdrop-blur-sm"
        >
          <X size={24} />
        </button>

        <div className="p-6 text-center border-b border-slate-50">
          <h2 className="text-xl font-serif italic font-bold text-slate-800">Scan Item</h2>
          <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Point at product barcode</p>
        </div>

        <div id="reader" className="w-full aspect-square border-y border-slate-100"></div>

        {lookingUp && (
          <div className="p-12 flex flex-col items-center gap-4">
            <Loader2 className="animate-spin text-brand-primary" size={32} />
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 animate-pulse">Consulting Library...</p>
          </div>
        )}

        {error && (
          <div className="p-4 text-red-500 text-center text-sm">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
