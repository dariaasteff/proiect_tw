import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { User, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../store/actions/authActions';
import ManualInput from '../components/participant/ManualInput';
import ScanButton from '../components/participant/ScanButton';
import QRScannerModal from '../components/participant/QRScannerModal';
import RecentActivity from '../components/participant/RecentActivity';

function ParticipantDashboard() {
  const { token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const [code, setCode] = useState('');
  const [scannerOpen, setScannerOpen] = useState(false);
  const [history, setHistory] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    fetchProfile();
    fetchHistory();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/participant/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setProfile(data);
    } catch (err) {
      console.error('Error fetching profile:', err);
    }
  };

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/participant/history', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setHistory(data);
    } catch (err) {
      console.error('Error fetching history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (accessCode) => {
    const codeToUse = accessCode || code;
    
    if (!codeToUse) {
      showMessage('error', 'Te rog introduce un cod de acces.');
      return;
    }

    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/participant/mark-attendance', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accessCode: codeToUse }),
      });

      const data = await res.json();

      if (res.ok) {
        showMessage('success', data.message || 'Prezență confirmată!');
        setCode('');
        fetchHistory(); // Refresh history
        
        // Vibrație succes
        if (navigator.vibrate) {
          navigator.vibrate([100, 50, 100]);
        }
      } else {
        showMessage('error', data.message || 'Cod invalid.');
      }
    } catch (err) {
      showMessage('error', 'Eroare la confirmarea prezenței.');
      console.error('Error marking attendance:', err);
    } finally {
      setLoading(false);
    }
  };

  const showMessage = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage({ type: '', text: '' }), 5000);
  };

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap();
      navigate('/');
    } catch (error) {
      console.error('Logout failed:', error);
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 overflow-x-hidden">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl font-bold text-slate-800 truncate">
              Salut, {profile?.firstName || 'Student'}! 👋
            </h1>
            <p className="text-xs sm:text-sm text-slate-600">Confirmă-ți prezența rapid</p>
          </div>
          <div className="flex gap-2 flex-shrink-0">
            <button
              onClick={() => navigate('/participant/profile')}
              className="p-2 hover:bg-slate-100 rounded-lg transition"
            >
              <User size={20} className="text-slate-600" />
            </button>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="p-2 hover:bg-red-50 rounded-lg transition"
            >
              <LogOut size={20} className="text-red-600" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto px-4 py-6 pb-20">
        {/* Message Banner */}
        {message.text && (
          <div
            className={`mb-6 px-4 py-3 rounded-xl font-medium ${
              message.type === 'success'
                ? 'bg-green-50 text-green-700 border border-green-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Hero Section */}
        <div className="mb-8">
          <ManualInput
            code={code}
            setCode={setCode}
            onSubmit={() => handleSubmit()}
            loading={loading}
          />

          <div className="relative mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-gradient-to-br from-indigo-50 via-white to-purple-50 text-slate-600">
                sau
              </span>
            </div>
          </div>

          <ScanButton onClick={() => setScannerOpen(true)} />
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-2xl shadow-md p-6">
          <h3 className="font-semibold text-slate-800 mb-4">Activitate Recentă</h3>
          <RecentActivity history={history} loading={loading} />
        </div>
      </div>

      {/* QR Scanner Modal */}
      <QRScannerModal
        isOpen={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onScan={handleSubmit}
      />

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">
              Confirmare Logout
            </h3>
            <p className="text-sm text-slate-600 mb-6">
              Ești sigur că vrei să te deconectezi?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg font-medium hover:bg-slate-200 transition"
              >
                Anulează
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
      )}
    </div>
  );
}

export default ParticipantDashboard;
