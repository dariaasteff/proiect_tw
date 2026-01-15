import React from 'react';
import { LayoutDashboard, FolderPlus, Archive, User, LogOut } from 'lucide-react';

function Sidebar({ activeView, setActiveView, onRefreshGroups, onLogout }) {
  return (
    <aside className="w-64 bg-white border-r border-slate-200 flex flex-col">
      <div className="p-6 border-b border-slate-200">
        <h1 className="text-xl font-bold text-indigo-700">Organizer Panel</h1>
        <p className="text-xs text-slate-500 mt-1">Attendance Tracker</p>
      </div>

      <nav className="flex-1 p-4 space-y-1">
        <button
          onClick={() => { setActiveView('groups'); onRefreshGroups(); }}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
            activeView === 'groups'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <LayoutDashboard size={18} />
          My Event Groups
        </button>

        <button
          onClick={() => setActiveView('create')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
            activeView === 'create'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <FolderPlus size={18} />
          Create New Group
        </button>

        <button
          onClick={() => setActiveView('history')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
            activeView === 'history'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Archive size={18} />
          Event History
        </button>

        <button
          onClick={() => setActiveView('profile')}
          className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition ${
            activeView === 'profile'
              ? 'bg-indigo-50 text-indigo-700'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <User size={18} />
          Profile
        </button>
      </nav>

      <div className="p-4 border-t border-slate-200">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-red-600 hover:bg-red-50 transition"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
