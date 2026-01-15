import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../store/actions/authActions';

const emailRegex = /[^@\s]+@[^@\s]+\.[^@\s]+/;

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isLoading } = useSelector((state) => state.auth);
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Emailul este obligatoriu';
    } else if (!emailRegex.test(form.email.trim())) {
      nextErrors.email = 'Email invalid';
    }

    if (!form.password) {
      nextErrors.password = 'Parola este obligatorie';
    } else if (form.password.length < 6) {
      nextErrors.password = 'Parola trebuie să aibă minim 6 caractere';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');

    if (!validate()) return;

    setLoading(true);
    try {
      const payload = await dispatch(
        loginUser({ email: form.email.trim(), password: form.password })
      ).unwrap();

      if (payload.role === 'OE') {
        navigate('/dashboard/organizer', { replace: true });
      } else {
        navigate('/participant/dashboard', { replace: true });
      }
    } catch (err) {
      setServerError(err || 'A apărut o eroare');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-academic-gradient flex items-center justify-center px-4 py-12">
      <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6 text-midnight">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Platformă academică</p>
          <h1 className="text-4xl lg:text-5xl font-semibold leading-tight font-display">
            Conectează-te la
            <span className="text-indigo-700"> Attendance Tracker</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-xl">
            Gestionează prezența, evenimentele și exporturile într-o interfață simplă și clară, creată pentru echipe academice.
          </p>
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <span className="h-px flex-1 bg-slate-200" />
            <span>Acces securizat cu JWT</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur shadow-panel rounded-2xl border border-slate-100 p-8 lg:p-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-slate-500">Bine ai revenit</p>
              <h2 className="text-2xl font-semibold text-midnight">Autentificare</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 font-semibold">
              AT
            </div>
          </div>

          <form className="space-y-5" onSubmit={handleSubmit} noValidate>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="email">
                Email instituțional
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm bg-white ${errors.email ? 'border-red-400' : 'border-slate-200'}`}
                placeholder="nume.prenume@univ.ro"
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="password">
                Parolă
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition shadow-sm bg-white ${errors.password ? 'border-red-400' : 'border-slate-200'}`}
                placeholder="••••••••"
              />
              {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
            </div>

            {serverError && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {serverError}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-indigo-700 text-white font-semibold py-3 shadow-lg shadow-indigo-200 hover:bg-indigo-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading || isLoading ? 'Se autentifică...' : 'Intră în cont'}
            </button>
          </form>

          <div className="mt-6 text-sm text-slate-600 flex items-center justify-between">
            <span>Nu ai cont?</span>
            <Link to="/register" className="text-indigo-700 font-semibold hover:text-indigo-800">
              Înregistrează-te aici
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
