import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

const emailRegex = /[^@\s]+@[^@\s]+\.[^@\s]+/;

function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirm: '',
    role: 'OE',
    extraInfo: '', // department or universityId based on role
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.firstName.trim()) next.firstName = 'Prenumele este obligatoriu';
    if (!form.lastName.trim()) next.lastName = 'Numele de familie este obligatoriu';

    if (!form.email.trim()) next.email = 'Emailul este obligatoriu';
    else if (!emailRegex.test(form.email.trim())) next.email = 'Email invalid';

    if (!form.password) next.password = 'Parola este obligatorie';
    else if (form.password.length < 6) next.password = 'Minim 6 caractere';

    if (!form.confirm) next.confirm = 'Confirmarea parolei este obligatorie';
    else if (form.confirm !== form.password) next.confirm = 'Parolele nu coincid';

    if (!form.extraInfo.trim()) {
      next.extraInfo = form.role === 'OE' ? 'Departamentul este obligatoriu' : 'ID-ul de student este obligatoriu';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccess('');
    if (!validate()) return;

    setLoading(true);
    try {
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          password: form.password,
          role: form.role,
          extraInfo: form.extraInfo.trim(),
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || data.error || 'Înregistrare eșuată');
      }

      setSuccess('Cont creat cu succes. Te redirecționăm către login...');
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setServerError(err.message || 'A apărut o eroare');
    } finally {
      setLoading(false);
    }
  };

  const roleLabel = form.role === 'OE' ? 'Departament (organizator)' : 'ID Student (participant)';
  const rolePlaceholder = form.role === 'OE' ? 'ex: AC / ETTI' : 'ex: 123456';

  return (
    <div className="min-h-screen bg-academic-gradient flex items-center justify-center px-4 py-12">
      <div className="max-w-5xl w-full grid lg:grid-cols-2 gap-10 items-center">
        <div className="space-y-6 text-midnight">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">Platformă academică</p>
          <h1 className="text-4xl lg:text-5xl font-semibold leading-tight font-display">
            Creează-ți cont pe
            <span className="text-indigo-700"> Attendance Tracker</span>
          </h1>
          <p className="text-lg text-slate-600 max-w-xl">
            Înregistrează organizatori și participanți, cu acces securizat și gestionare completă a prezenței.
          </p>
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <span className="h-px flex-1 bg-slate-200" />
            <span>Roluri: Organizator / Participant</span>
            <span className="h-px flex-1 bg-slate-200" />
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur shadow-panel rounded-2xl border border-slate-100 p-8 lg:p-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-sm text-slate-500">Bine ai venit</p>
              <h2 className="text-2xl font-semibold text-midnight">Înregistrare</h2>
            </div>
            <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-700 font-semibold">
              AT
            </div>
          </div>

          <form className="space-y-4" onSubmit={handleSubmit} noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="firstName">Prenume</label>
                <input
                  id="firstName"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.firstName ? 'border-red-400' : 'border-slate-200'}`}
                  placeholder="Ana"
                />
                {errors.firstName && <p className="text-xs text-red-600">{errors.firstName}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="lastName">Nume</label>
                <input
                  id="lastName"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.lastName ? 'border-red-400' : 'border-slate-200'}`}
                  placeholder="Ionescu"
                />
                {errors.lastName && <p className="text-xs text-red-600">{errors.lastName}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="email">Email instituțional</label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.email ? 'border-red-400' : 'border-slate-200'}`}
                placeholder="nume.prenume@univ.ro"
              />
              {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="password">Parolă</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={form.password}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.password ? 'border-red-400' : 'border-slate-200'}`}
                  placeholder="••••••••"
                />
                {errors.password && <p className="text-xs text-red-600">{errors.password}</p>}
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700" htmlFor="confirm">Confirmă parola</label>
                <input
                  id="confirm"
                  name="confirm"
                  type="password"
                  value={form.confirm}
                  onChange={handleChange}
                  className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.confirm ? 'border-red-400' : 'border-slate-200'}`}
                  placeholder="••••••••"
                />
                {errors.confirm && <p className="text-xs text-red-600">{errors.confirm}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700">Rol</label>
              <div className="flex gap-3">
                <label className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer ${form.role === 'OE' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}>
                  <input
                    type="radio"
                    name="role"
                    value="OE"
                    checked={form.role === 'OE'}
                    onChange={handleChange}
                  />
                  <span className="text-sm">Organizator</span>
                </label>
                <label className={`flex items-center gap-2 px-3 py-2 rounded-xl border cursor-pointer ${form.role === 'PARTICIPANT' ? 'border-indigo-500 bg-indigo-50' : 'border-slate-200'}`}>
                  <input
                    type="radio"
                    name="role"
                    value="PARTICIPANT"
                    checked={form.role === 'PARTICIPANT'}
                    onChange={handleChange}
                  />
                  <span className="text-sm">Participant</span>
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700" htmlFor="extraInfo">{roleLabel}</label>
              <input
                id="extraInfo"
                name="extraInfo"
                value={form.extraInfo}
                onChange={handleChange}
                className={`w-full rounded-xl border px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${errors.extraInfo ? 'border-red-400' : 'border-slate-200'}`}
                placeholder={rolePlaceholder}
              />
              {errors.extraInfo && <p className="text-xs text-red-600">{errors.extraInfo}</p>}
            </div>

            {serverError && (
              <div className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                {serverError}
              </div>
            )}
            {success && (
              <div className="text-sm text-green-700 bg-green-50 border border-green-100 rounded-lg px-3 py-2">
                {success}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex justify-center items-center gap-2 rounded-xl bg-indigo-700 text-white font-semibold py-3 shadow-lg shadow-indigo-200 hover:bg-indigo-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Se înregistrează...' : 'Creează cont'}
            </button>
          </form>

          <div className="mt-6 text-sm text-slate-600 flex items-center justify-between">
            <span>Ai deja cont?</span>
            <Link to="/login" className="text-indigo-700 font-semibold hover:text-indigo-800">
              Autentifică-te aici
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegisterPage;
