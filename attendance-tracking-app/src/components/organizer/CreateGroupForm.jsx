import React from 'react';
import { Plus, Calendar, X } from 'lucide-react';

function CreateGroupForm({ 
  groupForm, 
  setGroupForm, 
  loading, 
  onSubmit, 
  onCancel,
  onShowEventModal,
  onShowRecurringModal,
  onRemoveEvent,
  onRemoveRecurringEvent
}) {
  return (
    <div className="max-w-3xl mx-auto">
      <h2 className="text-2xl font-semibold text-slate-800 mb-6">Create New Event Group</h2>
      <form onSubmit={onSubmit} className="bg-white rounded-xl border border-slate-200 p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Group Name</label>
          <input
            type="text"
            value={groupForm.name}
            onChange={(e) => setGroupForm({ ...groupForm, name: e.target.value })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g., Web Technologies"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
          <textarea
            value={groupForm.description}
            onChange={(e) => setGroupForm({ ...groupForm, description: e.target.value })}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            rows={3}
            placeholder="Brief description of this event group..."
          />
        </div>

        {/* Add Event Buttons */}
        <div className="border-t pt-6">
          <div className="flex gap-3 mb-6">
            <button
              type="button"
              onClick={onShowEventModal}
              className="flex-1 bg-indigo-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-indigo-700 transition flex items-center justify-center gap-2"
            >
              <Plus size={20} />
              Add Event
            </button>
            <button
              type="button"
              onClick={onShowRecurringModal}
              className="flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-purple-700 transition flex items-center justify-center gap-2"
            >
              <Calendar size={20} />
              Add Recurring Event
            </button>
          </div>

          {/* Display added individual events */}
          {groupForm.occurrences.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-slate-700 mb-2">Individual Events ({groupForm.occurrences.length})</h3>
              <div className="space-y-2">
                {groupForm.occurrences.map((event, idx) => (
                  <div key={idx} className="bg-indigo-50 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{event.specificName}</p>
                      <p className="text-xs text-slate-600">{new Date(event.scheduledStart).toLocaleString()} • {event.duration} min</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveEvent(idx)}
                      className="text-red-600 hover:text-red-700 p-1"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Display added recurring events */}
          {groupForm.recurringEvents.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-medium text-slate-700 mb-2">Recurring Events ({groupForm.recurringEvents.length})</h3>
              <div className="space-y-2">
                {groupForm.recurringEvents.map((recurring, idx) => (
                  <div key={idx} className="bg-purple-50 rounded-lg p-3 flex items-center justify-between">
                    <div className="flex-1">
                      <p className="font-medium text-slate-800">{recurring.specificName}</p>
                      <p className="text-xs text-slate-600">
                        {recurring.frequency} • {new Date(recurring.startDate).toLocaleDateString()} to {new Date(recurring.endDate).toLocaleDateString()} • {recurring.duration} min
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveRecurringEvent(idx)}
                      className="text-red-600 hover:text-red-700 p-1"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-indigo-700 text-white py-3 rounded-lg font-medium hover:bg-indigo-800 transition disabled:opacity-60"
          >
            {loading ? 'Creating...' : 'Create Event Group'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-slate-300 rounded-lg text-slate-700 font-medium hover:bg-slate-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}

export default CreateGroupForm;
