import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { logoutUser } from '../store/actions/authActions';
import QRDisplayModal from '../components/QRDisplayModal';
import Sidebar from '../components/organizer/Sidebar';
import EventGroupsList from '../components/organizer/EventGroupsList';
import CreateGroupForm from '../components/organizer/CreateGroupForm';
import EventMonitoring from '../components/organizer/EventMonitoring';
import AttendanceView from '../components/organizer/AttendanceView';
import EventHistoryView from '../components/organizer/EventHistoryView';
import ProfileView from '../components/organizer/ProfileView';
import AddEventModal from '../components/organizer/AddEventModal';
import AddRecurringEventModal from '../components/organizer/AddRecurringEventModal';

function OrganizerDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { token } = useSelector((state) => state.auth);
  const [activeView, setActiveView] = useState('groups'); // 'groups', 'create', 'events', 'attendance', 'history', 'profile'
  const [eventGroups, setEventGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [events, setEvents] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [selectedQrEvent, setSelectedQrEvent] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  // Create group form state
  const [groupForm, setGroupForm] = useState({
    name: '',
    description: '',
    occurrences: [],
    recurringEvents: []
  });

  // Modal states for adding events
  const [showEventModal, setShowEventModal] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);

  // Temporary event form
  const [tempEvent, setTempEvent] = useState({
    specificName: '',
    scheduledStart: '',
    duration: 100
  });

  // Temporary recurring event form
  const [tempRecurring, setTempRecurring] = useState({
    frequency: 'weekly',
    startDate: '',
    endDate: '',
    duration: 100,
    specificName: ''
  });

  // Fetch all event groups created by this organizer
  const fetchEventGroups = async () => {
    setLoading(true);
    setError('');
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

  // Fetch events for a specific group
  const fetchGroupEvents = async (groupId) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/events/event-groups/${groupId}/events`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch events');
      setEvents(data);
      setActiveView('events');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch attendance for a specific event
  const fetchEventAttendance = async (eventId) => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/attendance/event/${eventId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to fetch attendance');
      setAttendance(data);
      setActiveView('attendance');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Toggle event status (OPEN/CLOSED)
  const toggleEventStatus = async (eventId, currentStatus) => {
    const newStatus = currentStatus === 'OPEN' ? 'CLOSED' : 'OPEN';
    try {
      const res = await fetch(`/api/events/${eventId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      
      // Refresh events list
      if (selectedGroup) fetchGroupEvents(selectedGroup.id);
    } catch (err) {
      setError(err.message);
    }
  };

  // Export attendance report
  const handleExport = async (type, scope, id) => {
    try {
      const response = await fetch(`/api/export/${type}/${scope}/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) throw new Error('Export failed');

      // Get filename from headers if provided
      const disposition = response.headers.get('content-disposition');
      let filename = `attendance.${type}`;
      if (disposition && disposition.includes('filename=')) {
        const match = disposition.match(/filename\*=UTF-8''([^;]+)|filename="?([^";]+)"?/i);
        const extracted = match?.[1] || match?.[2];
        if (extracted) filename = extracted;
      }

      // Get the blob from response
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Export failed: ' + err.message);
    }
  };

  // Add individual event
  const addEvent = async () => {
    if (!tempEvent.specificName || !tempEvent.scheduledStart) {
      alert('Please fill in event name and scheduled start');
      return;
    }

    // If we're in event monitoring view (group is selected), create event directly
    if (selectedGroup && activeView === 'events') {
      try {
        setLoading(true);
        
        const payload = {
          eventGroupId: selectedGroup.id,
          name: tempEvent.specificName,
          scheduledStart: tempEvent.scheduledStart,
          duration: tempEvent.duration,
          isRecurring: false
        };

        const res = await fetch('http://localhost:8080/api/events', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to create event');

        // Refresh events list
        await fetchGroupEvents(selectedGroup.id);
        
        // Reset form
        setTempEvent({ specificName: '', scheduledStart: '', duration: 100 });
        setShowEventModal(false);
        
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      // Old flow: add to form state for batch creation with group
      setGroupForm((prev) => ({
        ...prev,
        occurrences: [...prev.occurrences, { ...tempEvent }]
      }));
      setTempEvent({ specificName: '', scheduledStart: '', duration: 100 });
      setShowEventModal(false);
    }
  };

  // Remove individual event
  const removeEvent = (index) => {
    setGroupForm((prev) => ({
      ...prev,
      occurrences: prev.occurrences.filter((_, i) => i !== index)
    }));
  };

  // Add recurring event configuration
  const addRecurringEvent = async () => {
    if (!tempRecurring.specificName || !tempRecurring.startDate || !tempRecurring.endDate) {
      alert('Please fill in all recurring event fields');
      return;
    }

    // If we're in event monitoring view (group is selected), create event directly
    if (selectedGroup && activeView === 'events') {
      try {
        setLoading(true);
        
        // Calculate frequencyDays from frequency
        const frequencyDays = tempRecurring.frequency === 'weekly' ? 7 : 14;
        
        // For Just-in-Time logic: create only the FIRST instance with recurrence metadata
        const payload = {
          eventGroupId: selectedGroup.id,
          name: tempRecurring.specificName,
          scheduledStart: tempRecurring.startDate,
          duration: tempRecurring.duration,
          isRecurring: true,
          frequencyDays: frequencyDays,
          recurrenceEndDate: tempRecurring.endDate
        };

        const res = await fetch('http://localhost:8080/api/events', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify(payload)
        });

        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed to create recurring event');

        // Refresh events list
        await fetchGroupEvents(selectedGroup.id);
        
        // Reset form
        setTempRecurring({
          frequency: 'weekly',
          startDate: '',
          endDate: '',
          duration: 100,
          specificName: ''
        });
        setShowRecurringModal(false);
        
      } catch (err) {
        alert(err.message);
      } finally {
        setLoading(false);
      }
    } else {
      // Old flow: add to form state for batch creation with group
      setGroupForm((prev) => ({
        ...prev,
        recurringEvents: [...prev.recurringEvents, { ...tempRecurring }]
      }));
      setTempRecurring({
        frequency: 'weekly',
        startDate: '',
        endDate: '',
        duration: 100,
        specificName: ''
      });
      setShowRecurringModal(false);
    }
  };

  // Remove recurring event configuration
  const removeRecurringEvent = (index) => {
    setGroupForm((prev) => ({
      ...prev,
      recurringEvents: prev.recurringEvents.filter((_, i) => i !== index)
    }));
  };

  // Create a new event group
  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const payload = {
        name: groupForm.name,
        description: groupForm.description,
      };

      // Add individual occurrences if any
      if (groupForm.occurrences.length > 0) {
        payload.occurrences = groupForm.occurrences;
      }

      // Add recurring events if any
      if (groupForm.recurringEvents.length > 0) {
        // For now, send the first recurring config (can be extended to support multiple)
        payload.recurrenceConfig = {
          ...groupForm.recurringEvents[0],
          enabled: true
        };
      }

      const res = await fetch('/api/events/event-groups', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed to create group');
      
      // Reset form and refresh list
      setGroupForm({
        name: '',
        description: '',
        occurrences: [],
        recurringEvents: []
      });
      setActiveView('groups');
      fetchEventGroups();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle logout
  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      navigate('/');
    }
  };

  useEffect(() => {
    fetchEventGroups();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* Sidebar */}
      <Sidebar 
        activeView={activeView}
        setActiveView={setActiveView}
        onRefreshGroups={fetchEventGroups}
        onLogout={() => setShowLogoutModal(true)}
      />

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <div className="p-8">
          {error && (
            <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          {/* Event Groups List */}
          {activeView === 'groups' && (
            <EventGroupsList
              eventGroups={eventGroups}
              loading={loading}
              onCreateClick={() => setActiveView('create')}
              onViewEvents={(group) => {
                setSelectedGroup(group);
                fetchGroupEvents(group.id);
              }}
            />
          )}

          {/* Create Group Form */}
          {activeView === 'create' && (
            <CreateGroupForm
              groupForm={groupForm}
              setGroupForm={setGroupForm}
              loading={loading}
              onSubmit={handleCreateGroup}
              onCancel={() => setActiveView('groups')}
              onShowEventModal={() => setShowEventModal(true)}
              onShowRecurringModal={() => setShowRecurringModal(true)}
              onRemoveEvent={removeEvent}
              onRemoveRecurringEvent={removeRecurringEvent}
            />
          )}

          {/* Event Monitoring View */}
          {activeView === 'events' && selectedGroup && (
            <EventMonitoring
              selectedGroup={selectedGroup}
              events={events}
              loading={loading}
              onBack={() => setActiveView('groups')}
              onShowEventModal={() => setShowEventModal(true)}
              onShowRecurringModal={() => setShowRecurringModal(true)}
              onShowQr={async (event) => {
                try {
                  const response = await fetch(`http://localhost:8080/api/events/${event.id}/access-code`, {
                    headers: {
                      Authorization: `Bearer ${localStorage.getItem('token')}`,
                    },
                  });

                  if (!response.ok) {
                    const error = await response.json();
                    alert(error.message || 'Cannot access event code at this time');
                    return;
                  }

                  const data = await response.json();
                  setSelectedQrEvent({ ...event, ...data });
                  setQrModalOpen(true);
                } catch (error) {
                  console.error('Error fetching access code:', error);
                  alert('Failed to fetch access code');
                }
              }}
              onToggleStatus={toggleEventStatus}
              onViewAttendance={(event) => {
                setSelectedEvent(event);
                fetchEventAttendance(event.id);
              }}
            />
          )}

          {/* Attendance View */}
          {activeView === 'attendance' && selectedEvent && (
            <AttendanceView
              selectedEvent={selectedEvent}
              selectedGroup={selectedGroup}
              attendance={attendance}
              loading={loading}
              onBack={() => setActiveView('events')}
              onExport={handleExport}
            />
          )}

          {/* Event History View */}
          {activeView === 'history' && (
            <EventHistoryView
              token={token}
              onExport={handleExport}
            />
          )}

          {/* Profile View */}
          {activeView === 'profile' && (
            <ProfileView token={token} />
          )}
        </div>
      </main>

      {/* Add Event Modal */}
      <AddEventModal
        isOpen={showEventModal}
        tempEvent={tempEvent}
        setTempEvent={setTempEvent}
        onAdd={addEvent}
        onClose={() => setShowEventModal(false)}
      />

      {/* Add Recurring Event Modal */}
      <AddRecurringEventModal
        isOpen={showRecurringModal}
        tempRecurring={tempRecurring}
        setTempRecurring={setTempRecurring}
        onAdd={addRecurringEvent}
        onClose={() => setShowRecurringModal(false)}
      />

      {/* QR Display Modal */}
      <QRDisplayModal
        isOpen={qrModalOpen}
        onClose={() => setQrModalOpen(false)}
        eventData={selectedQrEvent}
      />

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 p-6 transform transition-all">
            <div className="text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-red-100 mb-4">
                <svg className="h-6 w-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">
                Confirm Logout
              </h3>
              <p className="text-sm text-slate-600 mb-6">
                Are you sure you want to logout? You will need to login again to access your dashboard.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowLogoutModal(false)}
                  className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleLogout}
                  className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OrganizerDashboard;
