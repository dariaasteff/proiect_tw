import React from 'react';

function AddEventModal({ isOpen, tempEvent, setTempEvent, onAdd, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 max-w-md w-full mx-4">
        <h3 className="text-xl font-semibold text-slate-800 mb-4">Add Individual Event</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Event Name</label>
            <input
              type="text"
              value={tempEvent.specificName}
              onChange={(e) => setTempEvent({ ...tempEvent, specificName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              placeholder="e.g., Tuesday Lecture"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Scheduled Start</label>
            <input
              type="datetime-local"
              value={tempEvent.scheduledStart}
              onChange={(e) => setTempEvent({ ...tempEvent, scheduledStart: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Duration (minutes)</label>
            <input
              type="number"
              value={tempEvent.duration}
              onChange={(e) => setTempEvent({ ...tempEvent, duration: parseInt(e.target.value) })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              min={10}
            />
          </div>
        </div>
        <div className="flex gap-3 mt-6">
          <button
            onClick={onAdd}
            className="flex-1 bg-indigo-600 text-white py-2 rounded-lg font-medium hover:bg-indigo-700"
          >
            Add
          </button>
          <button
            onClick={onClose}
            className="px-6 py-2 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

export default AddEventModal;
