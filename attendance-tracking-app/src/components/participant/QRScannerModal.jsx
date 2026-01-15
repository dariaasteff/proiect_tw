import React, { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { X, AlertCircle, Camera } from 'lucide-react';

function QRScannerModal({ isOpen, onClose, onScan }) {
  const [error, setError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const html5QrCodeRef = useRef(null);
  const hasScannedRef = useRef(false);
  const scannerContainerId = 'qr-reader-container';

  const stopScanner = async () => {
    const scanner = html5QrCodeRef.current;
    if (!scanner) return;
    html5QrCodeRef.current = null;

    try {
      if (scanner.isScanning) {
        await scanner.stop();
      }
    } catch (err) {
      console.debug('Stop error:', err);
    }

    // Oprește manual toate track-urile media
    try {
      const videoElem = document.querySelector(`#${scannerContainerId} video`);
      if (videoElem && videoElem.srcObject) {
        const tracks = videoElem.srcObject.getTracks();
        tracks.forEach(track => track.stop());
        videoElem.srcObject = null;
      }
    } catch (err) {
      console.debug('Video tracks stop error:', err);
    }

    try {
      await scanner.clear();
    } catch (err) {
      console.debug('Clear error:', err);
    }

    // Curăță containerul
    const container = document.getElementById(scannerContainerId);
    if (container) {
      container.innerHTML = '';
    }
  };

  useEffect(() => {
    if (!isOpen) {
      stopScanner();
      setCameraReady(false);
      return;
    }

    hasScannedRef.current = false;
    setError(null);
    setCameraReady(false);

    let cancelled = false;

    const startScanner = async () => {
      // Așteaptă ca DOM-ul să fie gata
      await new Promise((r) => setTimeout(r, 200));

      if (cancelled) return;

      const container = document.getElementById(scannerContainerId);
      if (!container) {
        setError('Container indisponibil');
        return;
      }

      // Curăță containerul
      container.innerHTML = '';

      try {
        const html5QrCode = new Html5Qrcode(scannerContainerId);
        html5QrCodeRef.current = html5QrCode;

        await html5QrCode.start(
          { facingMode: 'environment' },
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            if (!hasScannedRef.current) {
              hasScannedRef.current = true;

              if (navigator.vibrate) {
                navigator.vibrate([100, 50, 100]);
              }

              onScan(decodedText);
              stopScanner();
              onClose();
            }
          },
          () => {}
        );

        if (!cancelled) {
          setCameraReady(true);
        }
      } catch (err) {
        console.error('Scanner start error:', err);
        if (!cancelled) {
          setError('Nu pot accesa camera. Verifică permisiunile.');
        }
      }
    };

    startScanner();

    return () => {
      cancelled = true;
      stopScanner();
    };
  }, [isOpen, onScan, onClose]);

  const handleClose = () => {
    stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden">
        <div className="flex items-center justify-between p-4 border-b border-slate-200">
          <h3 className="text-lg font-semibold text-slate-800">
            Scanează QR Code
          </h3>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-4">
          {error && (
            <div className="mb-4 p-3 bg-red-50 text-red-700 rounded-lg flex items-center gap-2">
              <AlertCircle size={18} />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <div className="relative mb-4">
            {/* Loading overlay */}
            {!cameraReady && !error && (
              <div className="absolute inset-0 rounded-xl bg-slate-100 flex flex-col items-center justify-center z-10">
                <Camera size={48} className="text-slate-400 mb-2 animate-pulse" />
                <p className="text-slate-600 text-sm">Se pornește camera...</p>
              </div>
            )}

            {/* Scanner container - always in DOM */}
            <div
              id={scannerContainerId}
              className="rounded-xl overflow-hidden"
              style={{ minHeight: '300px' }}
            ></div>
          </div>

          <button
            onClick={handleClose}
            className="w-full py-3 bg-slate-200 text-slate-800 rounded-xl font-medium hover:bg-slate-300 transition"
          >
            Introdu manual codul
          </button>

          <p className="text-center text-sm text-slate-600 mt-3">
            Poziționează QR code-ul în centrul camerei
          </p>
        </div>
      </div>
    </div>
  );
}

export default QRScannerModal;
