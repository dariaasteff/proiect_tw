import React from 'react';
import { Download, Users } from 'lucide-react';

function AttendanceView({ 
  selectedEvent, 
  selectedGroup,
  attendance, 
  loading, 
  onBack, 
  onExport 
}) {
  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-indigo-700 hover:text-indigo-800 mb-6 font-medium"
      >
        ← Back to Events
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">{selectedEvent.name}</h2>
          <p className="text-slate-600">Attendance List</p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onExport('xlsx', 'event', selectedEvent.id)}
            className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition text-sm font-medium"
          >
            <Download size={16} />
            Export Event XLSX
          </button>
          {selectedGroup && (
            <button
              onClick={() => onExport('xlsx', 'group', selectedGroup.id)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition text-sm font-medium"
            >
              <Download size={16} />
              Export Group XLSX
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading attendance...</p>
      ) : attendance.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-slate-200">
          <Users size={48} className="mx-auto text-slate-300 mb-3" />
          <p className="text-slate-600">No participants yet</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <table className="w-full">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  University ID
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                  Confirmation Time
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {attendance.map((record, index) => (
                <tr key={index} className="hover:bg-slate-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-800">
                    {record.Participant?.firstName} {record.Participant?.lastName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
                    {record.Participant?.universityId || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-600">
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

export default AttendanceView;
