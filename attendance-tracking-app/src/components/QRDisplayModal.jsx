import React, { useRef, useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Printer, CheckCircle2, XCircle, Clock } from 'lucide-react';

/**
 * QRDisplayModal - Modal pentru afișarea codului QR și a detaliilor evenimentului
 * 
 * @param {boolean} isOpen - Controlează vizibilitatea modalului
 * @param {function} onClose - Callback pentru închiderea modalului
 * @param {object} eventData - Datele evenimentului (id, name, accessCode, status, scheduledStart, duration, timeRemainingMs)
 */
function QRDisplayModal({ isOpen, onClose, eventData }) {
  const qrRef = useRef(null);
  const [timeRemaining, setTimeRemaining] = useState(null);

  // Update countdown timer
  useEffect(() => {
    if (!isOpen || !eventData?.timeRemainingMs) return;

    // Initialize countdown
    setTimeRemaining(eventData.timeRemainingMs);

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1000) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1000;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, eventData?.timeRemainingMs]);

  // Format time remaining as MM:SS
  const formatTimeRemaining = (ms) => {
    if (!ms) return '00:00';
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  // Nu renderează nimic dacă modalul este închis sau datele lipsesc
  if (!isOpen || !eventData) return null;

  /**
   * Descarcă codul QR ca imagine PNG
   */
  const handleDownload = () => {
    const svg = qrRef.current.querySelector('svg');
    if (!svg) return;

    // Convertește SVG în canvas pentru export PNG
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    const svgData = new XMLSerializer().serializeToString(svg);
    const img = new Image();

    img.onload = () => {
      canvas.width = img.width;
      canvas.height = img.height;
      ctx.drawImage(img, 0, 0);
      
      // Trigger download
      const pngFile = canvas.toDataURL('image/png');
      const downloadLink = document.createElement('a');
      downloadLink.download = `QR_${eventData.accessCode}.png`;
      downloadLink.href = pngFile;
      downloadLink.click();
    };

    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  /**
   * Printează modalul cu codul QR
   */
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay semi-transparent */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto print:shadow-none">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between print:border-0">
          <div className="flex-1">
            <h2 className="text-xl font-semibold text-slate-800">{eventData.name}</h2>
            <p className="text-sm text-slate-600 mt-1">
              {new Date(eventData.scheduledStart).toLocaleString()} • {eventData.duration} minute
            </p>
          </div>

          {/* Status Badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium mr-3 ${
            eventData.status === 'OPEN' 
              ? 'bg-green-100 text-green-700' 
              : 'bg-gray-100 text-gray-700'
          }`}>
            {eventData.status === 'OPEN' ? (
              <>
                <CheckCircle2 size={16} />
                DESCHIS
              </>
            ) : (
              <>
                <XCircle size={16} />
                ÎNCHIS
              </>
            )}
          </div>

          {/* Close Button */}
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-100 rounded-lg transition print:hidden"
            aria-label="Închide"
          >
            <X size={20} className="text-slate-600" />
          </button>
        </div>

        {/* QR Code Section */}
        <div className="p-8 flex flex-col items-center">
          <div 
            ref={qrRef}
            className="bg-white p-6 rounded-xl border-4 border-slate-100 shadow-lg mb-6"
          >
            <QRCodeSVG
              value={eventData.accessCode}
              size={280}
              level="H"
              includeMargin={true}
              fgColor="#312e81"
              bgColor="#ffffff"
            />
          </div>

          {/* Access Code Text */}
          <div className="text-center mb-6">
            <p className="text-sm text-slate-600 mb-2">Cod de acces pentru introducere manuală:</p>
            
            {/* Countdown Timer */}
            {timeRemaining !== null && eventData.status === 'OPEN' && (
              <div className={`mb-4 p-3 rounded-lg ${
                timeRemaining < 300000 ? 'bg-red-50 border border-red-200' : 'bg-blue-50 border border-blue-200'
              }`}>
                <div className="flex items-center justify-center gap-2">
                  <Clock size={18} className={timeRemaining < 300000 ? 'text-red-600' : 'text-blue-600'} />
                  <span className={`text-lg font-semibold ${
                    timeRemaining < 300000 ? 'text-red-700' : 'text-blue-700'
                  }`}>
                    {formatTimeRemaining(timeRemaining)}
                  </span>
                </div>
                <p className={`text-xs mt-1 ${
                  timeRemaining < 300000 ? 'text-red-600' : 'text-blue-600'
                }`}>
                  {timeRemaining < 300000 ? '⚠️ Codul expiră în curând!' : 'Timp rămas până la expirare'}
                </p>
              </div>
            )}
            <div className="inline-flex items-center gap-3 bg-indigo-50 border-2 border-indigo-200 rounded-xl px-6 py-3">
              <span className="text-3xl font-bold tracking-wider text-indigo-700 font-mono">
                {eventData.accessCode}
              </span>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-slate-50 rounded-lg p-4 mb-6 max-w-md w-full">
            <h3 className="text-sm font-semibold text-slate-700 mb-2">Instrucțiuni pentru participanți:</h3>
            <ol className="text-sm text-slate-600 space-y-1 list-decimal list-inside">
              <li>Scanați codul QR cu smartphone-ul</li>
              <li>SAU introduceți manual codul de acces</li>
              <li>Confirmați prezența în aplicație</li>
            </ol>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 print:hidden">
            <button
              onClick={handleDownload}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium"
            >
              <Download size={18} />
              Descarcă QR
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            >
              <Printer size={18} />
              Printează
            </button>
          </div>
        </div>

        {/* Footer Info */}
        <div className="border-t border-slate-200 px-6 py-4 bg-slate-50 text-center print:bg-white">
          <p className="text-xs text-slate-500">
            Afișați acest cod pe proiector pentru ca participanții să confirme prezența
          </p>
        </div>
      </div>

      {/* Print Styles */}
      <style jsx>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .fixed, .fixed * {
            visibility: visible;
          }
          .fixed {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            background: white;
          }
        }
      `}</style>
    </div>
  );
}

export default QRDisplayModal;
