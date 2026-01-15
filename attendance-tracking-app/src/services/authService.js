const handleResponse = async (response) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.message || data?.error || 'Request failed';
    throw new Error(message);
  }
  return data;
};

const login = async (email, password) => {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await handleResponse(res);

  if (data.token) localStorage.setItem('token', data.token);
  if (data.role) localStorage.setItem('role', data.role);
  if (data.userId) localStorage.setItem('userId', data.userId);

  return {
    token: data.token,
    role: data.role,
    userId: data.userId,
  };
};

const logout = async () => {
  localStorage.removeItem('token');
  localStorage.removeItem('role');
  localStorage.removeItem('userId');
};

const authService = { login, logout };
export default authService;
