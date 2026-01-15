import React from 'react';
import { Plus, FolderPlus, Calendar } from 'lucide-react';

function EventGroupsList({ eventGroups, loading, onCreateClick, onViewEvents }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-semibold text-slate-800">My Event Groups</h2>
        <button
          onClick={onCreateClick}
          className="flex items-center gap-2 bg-indigo-700 text-white px-4 py-2 rounded-lg hover:bg-indigo-800 transition"
        >
          <Plus size={18} />
          Create Group
        </button>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading...</p>
      ) : eventGroups.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <FolderPlus size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-600 mb-4">No event groups yet</p>
          <button
            onClick={onCreateClick}
            className="text-indigo-700 font-medium hover:underline"
          >
            Create your first group
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventGroups.map((group) => (
            <div
              key={group.id}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-3">
                <Calendar size={24} className="text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">{group.name}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                {group.description || 'No description'}
              </p>
              <button
                onClick={() => onViewEvents(group)}
                className="w-full bg-indigo-50 text-indigo-700 font-medium py-2 rounded-lg hover:bg-indigo-100 transition"
              >
                View Events
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EventGroupsList;
