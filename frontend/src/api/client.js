const BASE = 'http://localhost:3001/api';

function getToken() {
  return localStorage.getItem('algorank_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || 'Request failed');
    err.code = data.code;
    throw err;
  }
  return data;
}

// Auth
export const register = (full_name, username, email, password) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify({ full_name, username, email, password }) });

export const login = (email, password) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });

// Users
export const getProfile = () => request('/users/profile');

export const getLeaderboard = () => request('/users/leaderboard');

export const completeTask = (payload) =>
  request('/users/complete-task', { method: 'POST', body: JSON.stringify(payload) });

// Gemini
export const generateTask = (topic, difficulty, language) =>
  request('/gemini/task', { method: 'POST', body: JSON.stringify({ topic, difficulty, language }) });

export const evaluateCode = (task, code, language) =>
  request('/gemini/evaluate', { method: 'POST', body: JSON.stringify({ task, code, language }) });

export const getHint = (task, code) =>
  request('/gemini/hint', { method: 'POST', body: JSON.stringify({ task, code }) });
