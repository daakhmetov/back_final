(function () {
  const API_BASE = window.API_BASE || (location.origin); // same-origin when served by Express
  const TOKEN_KEY = 'eventgo_token';

  function setStatus(msg, type = 'info') {
    const el = document.getElementById('authStatus');
    if (!el) return;
    el.className = `alert alert-${type} mt-4`;
    el.textContent = msg;
    el.style.display = 'block';
  }

  function saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  function clearToken() {
    localStorage.removeItem(TOKEN_KEY);
  }

  // Optional: decode role from JWT payload (no verification, just UI)
  function decodeJwtPayload(token) {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  async function api(path, opts = {}) {
    const headers = { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, { ...opts, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data?.message || `Request failed (${res.status})`);
    return data;
  }

  // Wire forms if present
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const logoutBtn = document.getElementById('logoutBtn');

  function refreshAuthUi() {
    const token = getToken();
    if (logoutBtn) logoutBtn.style.display = token ? 'inline-block' : 'none';
    if (token) {
      const payload = decodeJwtPayload(token);
      const role = payload?.role ? ` (${payload.role})` : '';
      setStatus(`You are logged in${role}.`, 'success');
    } else {
      setStatus('You are not logged in.', 'secondary');
    }
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      try {
        const data = await api('/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            email: fd.get('email'),
            password: fd.get('password'),
          }),
        });
        saveToken(data.token);
        refreshAuthUi();
      } catch (err) {
        setStatus(err.message, 'danger');
      }
    });
  }

  if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fd = new FormData(registerForm);
      try {
        const data = await api('/auth/register', {
          method: 'POST',
          body: JSON.stringify({
            email: fd.get('email'),
            password: fd.get('password'),
          }),
        });
        // If backend returns token on register, save it; otherwise just show success
        if (data?.token) saveToken(data.token);
        setStatus('Registered successfully. Now you can login.', 'success');
      } catch (err) {
        setStatus(err.message, 'danger');
      }
    });
  }

  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      clearToken();
      refreshAuthUi();
    });
  }

  // Expose small helpers for other pages
  window.EventGoAuth = {
    api,
    getToken,
    decodeJwtPayload,
  };

  refreshAuthUi();
})();
