import React from 'react';
import { Camera } from 'lucide-react';

function ScanButton({ onClick }) {
  return (
    <button
      onClick={onClick}
      className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 sm:py-4 rounded-xl flex items-center justify-center gap-2 sm:gap-3 hover:from-indigo-700 hover:to-purple-700 transition shadow-lg"
    >
      <Camera size={22} className="flex-shrink-0" />
      <span className="text-base sm:text-lg font-semibold">Scanează QR Code</span>
    </button>
  );
}

export default ScanButton;
