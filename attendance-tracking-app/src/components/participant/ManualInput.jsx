import React from 'react';
import { Hash, Send } from 'lucide-react';

function ManualInput({ code, setCode, onSubmit, loading }) {
  return (
    <div className="bg-white rounded-2xl shadow-md p-4 sm:p-6 mb-6 w-full overflow-hidden">
      <div className="flex items-center gap-2 mb-4">
        <Hash className="text-indigo-600 flex-shrink-0" size={20} />
        <h3 className="font-semibold text-slate-800 text-sm sm:text-base">Introducere Manuală</h3>
      </div>
      
      <div className="flex gap-2 sm:gap-3 w-full">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          placeholder="COD ACCES"
          className="flex-1 min-w-0 px-3 sm:px-4 py-3 sm:py-4 text-center text-lg sm:text-2xl font-bold tracking-wider sm:tracking-widest border-2 border-slate-300 rounded-xl focus:outline-none focus:border-indigo-500 uppercase"
          maxLength={12}
        />
        <button
          onClick={onSubmit}
          disabled={loading || !code}
          className="px-4 sm:px-6 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center flex-shrink-0"
        >
          <Send size={20} />
        </button>
      </div>
    </div>
  );
}

export default ManualInput;
