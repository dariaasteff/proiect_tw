import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle2, XCircle, QrCode, Users, Plus, Calendar } from 'lucide-react';

function EventMonitoring({ 
  selectedGroup, 
  events, 
  loading, 
  onBack, 
  onShowQr,
  onToggleStatus,
  onViewAttendance,
  onShowEventModal,
  onShowRecurringModal
}) {
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update current time every second for accurate button state
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const getEventTimeStatus = (event) => {
    const now = currentTime;
    const scheduledStart = new Date(event.scheduledStart);
    const scheduledEnd = new Date(scheduledStart.getTime() + event.duration * 60 * 1000);

    if (now < scheduledStart) {
      const minutesUntilStart = Math.ceil((scheduledStart - now) / 60000);
      return {
        canActivate: false,
        timeInfo: `Starts in ${minutesUntilStart} min`,
        inProgress: false
      };
    } else if (now >= scheduledStart && now <= scheduledEnd) {
      const minutesRemaining = Math.ceil((scheduledEnd - now) / 60000);
      return {
        canActivate: true,
        timeInfo: `${minutesRemaining} min remaining`,
        inProgress: true,
        minutesRemaining
      };
    } else {
      return {
        canActivate: false,
        timeInfo: 'Ended',
        inProgress: false
      };
    }
  };
  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-indigo-700 hover:text-indigo-800 mb-6 font-medium"
      >
        ← Back to Groups
      </button>

      <div className="mb-6 flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-slate-800">{selectedGroup.name}</h2>
          <p className="text-slate-600">{selectedGroup.description}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onShowEventModal}
            className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition text-sm font-medium"
          >
            <Plus size={16} />
            Add Event
          </button>
          <button
            onClick={onShowRecurringModal}
            className="flex items-center gap-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition text-sm font-medium"
          >
            <Calendar size={16} />
            Add Recurring
          </button>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading events...</p>
      ) : events.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-slate-500 mb-4">No events in this group yet.</p>
          <p className="text-sm text-slate-400">Click "Add Event" or "Add Recurring" to get started</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {events.map((event) => {
            const timeStatus = getEventTimeStatus(event);
            
            return (
            <div
              key={event.id}
              className="bg-white rounded-xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-lg font-semibold text-slate-800">{event.name}</h3>
                  {event.isRecurring && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-700">
                      <Calendar size={12} />
                      Recurring
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${
                      event.status === 'OPEN'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {event.status === 'OPEN' ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <XCircle size={14} />
                    )}
                    {event.status}
                  </span>
                  {timeStatus.inProgress && (
                    <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      <Clock size={14} />
                      {timeStatus.timeInfo}
                    </span>
                  )}
                </div>

                <p className="text-sm text-slate-600 mb-1">
                  <Clock size={14} className="inline mr-1" />
                  {new Date(event.scheduledStart).toLocaleString()} • {event.duration} min
                </p>

                {!timeStatus.canActivate && (
                  <p className="text-xs text-amber-600 mb-1">
                    {timeStatus.timeInfo}
                  </p>
                )}

                {event.status === 'OPEN' && (
                  <p className="text-sm font-mono bg-green-50 text-green-700 px-2 py-1 rounded inline-block">
                    Code: {event.accessCode}
                  </p>
                )}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onShowQr(event)}
                  disabled={!timeStatus.canActivate}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg transition text-sm font-medium ${
                    timeStatus.canActivate
                      ? 'bg-purple-600 text-white hover:bg-purple-700'
                      : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  }`}
                  title={!timeStatus.canActivate ? timeStatus.timeInfo : 'View QR Code'}
                >
                  <QrCode size={16} />
                  View Code
                </button>

                {(() => {
                  const isClosed = (event.status || '').toLowerCase() === 'closed' || (event.status || '').toLowerCase() === 'close';
                  const disabled = isClosed;
                  return (
                    <button
                      onClick={() => onViewAttendance(event)}
                      disabled={disabled}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg transition text-sm font-medium ${
                        disabled
                          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          : 'bg-indigo-700 text-white hover:bg-indigo-800'
                      }`}
                      title={disabled ? 'Event closed - attendance disabled' : 'View attendance'}
                    >
                      <Users size={16} />
                      Attendance
                    </button>
                  );
                })()}
              </div>
            </div>
          )})}
        </div>
      )}
    </div>
  );
}

export default EventMonitoring;
