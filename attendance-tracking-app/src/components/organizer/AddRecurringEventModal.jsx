import React from 'react';

function AddRecurringEventModal({ isOpen, tempRecurring, setTempRecurring, onAdd, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
      <div className="bg-white rounded-xl p-6 max-w-2xl w-full mx-4 my-8">
        <h3 className="text-xl font-semibold text-slate-800 mb-4">Add Recurring Event</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Event Name</label>
            <input
              type="text"
              value={tempRecurring.specificName}
              onChange={(e) => setTempRecurring({ ...tempRecurring, specificName: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              placeholder="e.g., Web Technologies Course"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Frequency</label>
              <select
                value={tempRecurring.frequency}
                onChange={(e) => setTempRecurring({ ...tempRecurring, frequency: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              >
                <option value="weekly">Weekly</option>
                <option value="bi-weekly">Bi-weekly</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Duration (minutes)</label>
              <input
                type="number"
                value={tempRecurring.duration}
                onChange={(e) => setTempRecurring({ ...tempRecurring, duration: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                min={10}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Start Date & Time</label>
              <input
                type="datetime-local"
                value={tempRecurring.startDate}
                onChange={(e) => setTempRecurring({ ...tempRecurring, startDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">End Date</label>
              <input
                type="date"
                value={tempRecurring.endDate}
                onChange={(e) => setTempRecurring({ ...tempRecurring, endDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg"
              />
              <p className="text-xs text-slate-500 mt-1">Last date of the series</p>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-800">
              <strong>Just-in-Time Recurrence:</strong> Only the first session will be created. 
              Subsequent sessions will be automatically generated after each session ends, 
              using the same day and time every {tempRecurring.frequency === 'weekly' ? '7' : '14'} days.
            </p>
          </div>
        </div>
        
        <div className="flex gap-3 mt-6">
          <button
            onClick={onAdd}
            className="flex-1 bg-purple-600 text-white py-2 rounded-lg font-medium hover:bg-purple-700"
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
export default AddRecurringEventModal;