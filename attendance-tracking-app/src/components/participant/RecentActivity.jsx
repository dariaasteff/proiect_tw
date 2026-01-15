import React from 'react';
import { CheckCircle, Clock, Calendar } from 'lucide-react';

function RecentActivity({ history, loading }) {
  if (loading) {
    return <p className="text-slate-500 text-center">Loading...</p>;
  }

  if (!history || history.length === 0) {
    return (
      <div className="text-center py-8">
        <CheckCircle size={48} className="mx-auto text-slate-300 mb-3" />
        <p className="text-slate-600">Nicio prezență confirmată încă</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {history.slice(0, 5).map((item) => (
        <div
          key={item.id}
          className="bg-white rounded-xl p-4 shadow-sm border border-slate-200"
        >
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h4 className="font-semibold text-slate-800 mb-1">
                {item.eventName}
              </h4>
              <p className="text-xs text-slate-500 mb-2">{item.groupName}</p>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span className="flex items-center gap-1">
                  <Calendar size={14} />
                  {new Date(item.date).toLocaleDateString()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock size={14} />
                  {new Date(item.confirmationTime).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                {item.status}
              </span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default RecentActivity;
