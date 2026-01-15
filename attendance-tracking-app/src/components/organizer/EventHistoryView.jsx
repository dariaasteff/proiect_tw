import React, { useState, useEffect } from 'react';
import { Archive, Calendar, Clock, Users, Download } from 'lucide-react';

function EventHistoryView({ token, onExport }) {
  const [eventGroups, setEventGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [archivedEvents, setArchivedEvents] = useState([]);
  const [selectedArchive, setSelectedArchive] = useState(null);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch all event groups
  useEffect(() => {
    fetchEventGroups();
  }, []);

  const fetchEventGroups = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/events/event-groups', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch groups');
      setEventGroups(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch archived events for a group
  const fetchArchivedEvents = async (group) => {
    setSelectedGroup(group);
    setLoading(true);
    try {
      const res = await fetch(`/api/events/event-groups/${group.id}/archived-events`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch archived events');
      
      setArchivedEvents(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch attendance for an archived event
  const fetchArchivedAttendance = async (archiveId) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/events/archived-events/${archiveId}/attendance`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch attendance');
      setAttendance(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // View attendance for archived event
  const viewAttendance = async (archive) => {
    setSelectedArchive(archive);
    await fetchArchivedAttendance(archive.id);
  };

  // Back from attendance view
  const backToHistory = () => {
    setSelectedArchive(null);
    setAttendance([]);
  };

  // Back from archived events list to groups
  const backToGroups = () => {
    setSelectedGroup(null);
    setArchivedEvents([]);
  };

  if (selectedArchive) {
    // Attendance View for Archived Event
    return (
      <div>
        <button
          onClick={backToHistory}
          className="flex items-center gap-2 text-indigo-700 hover:text-indigo-800 mb-6 font-medium"
        >
          ← Back to Event History
        </button>

        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-semibold text-slate-800">{selectedArchive.name}</h2>
            <p className="text-slate-600">
              {new Date(selectedArchive.occurrenceDate).toLocaleDateString()} • {selectedArchive.totalParticipants} participants
            </p>
          </div>

          <button
            onClick={() => onExport('xlsx', 'archived-event', selectedArchive.id)}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
          >
            <Download size={16} />
            Export to Excel
          </button>
        </div>

        {loading ? (
          <p className="text-slate-500">Loading attendance...</p>
        ) : attendance.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
            <Users size={48} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-600">No attendance records found</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-700">#</th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-700">Student Name</th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-700">Email</th>
                  <th className="text-left px-6 py-3 text-sm font-semibold text-slate-700">Check-in Time</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record, idx) => (
                  <tr key={record.id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm text-slate-600">{idx + 1}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-800">{record.studentName}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">{record.studentEmail}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {new Date(record.confirmationTime).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    );
  }

  // Archived Events List View for selected group
  if (selectedGroup && !selectedArchive) {
    return (
      <div>
        <button
          onClick={backToGroups}
          className="flex items-center gap-2 text-indigo-700 hover:text-indigo-800 mb-6 font-medium"
        >
          ← Back to Groups
        </button>

        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-slate-800">{selectedGroup.name}</h2>
          <p className="text-slate-600 mt-1">Archived Events</p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {loading ? (
          <p className="text-slate-500">Loading archived events...</p>
        ) : archivedEvents.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
            <Archive size={48} className="mx-auto text-slate-300 mb-3" />
            <p className="text-slate-600">No archived events for this group yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {archivedEvents.map(archive => (
              <div
                key={archive.id}
                className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition"
              >
                <div className="flex items-start justify-between mb-3">
                  <Calendar size={24} className="text-indigo-600" />
                  <span className="text-xs bg-slate-100 text-slate-700 px-2 py-1 rounded">
                    {new Date(archive.occurrenceDate).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="text-lg font-semibold text-slate-800 mb-2">{archive.name}</h3>
                <div className="space-y-1 mb-4">
                  <p className="text-sm text-slate-600 flex items-center gap-2">
                    <Clock size={14} />
                    {new Date(archive.scheduledStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-sm text-slate-600 flex items-center gap-2">
                    <Users size={14} />
                    {archive.totalParticipants} participants
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => viewAttendance(archive)}
                    className="flex-1 bg-indigo-50 text-indigo-700 font-medium py-2 rounded-lg hover:bg-indigo-100 transition text-sm"
                  >
                    View Attendance
                  </button>
                  <button
                    onClick={() => onExport('xlsx', 'archived-event', archive.id)}
                    className="px-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition flex items-center justify-center"
                  >
                    <Download size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Main Event History View - Groups Grid
  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-slate-800">Event History</h2>
        <p className="text-slate-600 mt-1">View and export attendance for past events</p>
      </div>

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {loading && eventGroups.length === 0 ? (
        <p className="text-slate-500">Loading...</p>
      ) : eventGroups.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <Archive size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-600">No event groups found</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {eventGroups.map(group => (
            <div
              key={group.id}
              className="bg-white rounded-xl border border-slate-200 p-6 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between mb-3">
                <Archive size={24} className="text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-800 mb-2">{group.name}</h3>
              <p className="text-sm text-slate-600 mb-4 line-clamp-2">
                {group.description || 'No description'}
              </p>
              <button
                onClick={() => fetchArchivedEvents(group)}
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

export default EventHistoryView;

