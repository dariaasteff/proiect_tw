const defaultHeaders = () => {
  const token = localStorage.getItem('token');
  return token
    ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }
    : { 'Content-Type': 'application/json' };
};

export const apiPost = async (url, body) => {
  const res = await fetch(url, {
    method: 'POST',
    headers: defaultHeaders(),
    body: JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || 'Request failed');
  }
  return data;
};

export const apiGet = async (url) => {
  const res = await fetch(url, {
    method: 'GET',
    headers: defaultHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || 'Request failed');
  }
  return data;
};
