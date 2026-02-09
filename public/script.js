/* EventGo shared script
 * - Theme toggle
 * - Auth (register/login/logout) + JWT storage
 * - API helper + navbar auth UI
 */

(() => {
  const STORAGE = {
    THEME: 'theme',
    TOKEN: 'eventgo_token',
    CART: 'eventgo_cart',
  };

  // Single-service setup: frontend is served by the same Express app.
  // So the API base is always the same origin.
  function getApiBase() {
    return window.location.origin.replace(/\/+$/, '');
  }

  function getToken() {
    return localStorage.getItem(STORAGE.TOKEN);
  }

  function setToken(token) {
    if (token) localStorage.setItem(STORAGE.TOKEN, token);
    else localStorage.removeItem(STORAGE.TOKEN);
  }

  function decodeJwtPayload(token) {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      return JSON.parse(json);
    } catch {
      return null;
    }
  }

  function getUserFromToken() {
    const token = getToken();
    if (!token) return null;
    const p = decodeJwtPayload(token);
    if (!p) return null;
    // Optional: check exp
    if (p.exp && Date.now() / 1000 > p.exp) {
      setToken(null);
      return null;
    }
    return { id: p.id, role: p.role };
  }

  async function apiFetch(path, options = {}) {
    const base = getApiBase();
    const url = path.startsWith('http') ? path : `${base}${path.startsWith('/') ? '' : '/'}${path}`;

    const headers = new Headers(options.headers || {});
    headers.set('Content-Type', 'application/json');

    const token = getToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const res = await fetch(url, { ...options, headers });
    let data = null;
    try {
      data = await res.json();
    } catch {
      // ignore non-JSON
    }

    if (!res.ok) {
      const msg = data?.message || data?.error || data?.status || `Request failed: ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  // Expose small helper for inline scripts in pages
  window.EventGo = {
    getApiBase,
    apiFetch,
    getToken,
    setToken,
    getUserFromToken,
    STORAGE,
  };

  // -------------------------
  // Theme toggle (your original)
  // -------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const navbar = document.querySelector('.navbar');
    const footer = document.querySelector('footer');
    const toggle = document.getElementById('theme-toggle');

    const savedTheme = localStorage.getItem(STORAGE.THEME);
    if (savedTheme === 'dark') enableDarkMode();

    if (toggle) {
      toggle.addEventListener('click', () => {
        if (body.classList.contains('dark-mode')) disableDarkMode();
        else enableDarkMode();
      });
    }

    function enableDarkMode() {
      body.classList.add('dark-mode');
      navbar?.classList.add('dark-mode');
      footer?.classList.add('dark-mode');
      if (toggle) toggle.textContent = 'Light Mode';
      localStorage.setItem(STORAGE.THEME, 'dark');
    }

    function disableDarkMode() {
      body.classList.remove('dark-mode');
      navbar?.classList.remove('dark-mode');
      footer?.classList.remove('dark-mode');
      if (toggle) toggle.textContent = 'Dark Mode';
      localStorage.setItem(STORAGE.THEME, 'light');
    }
  });

  // -------------------------
  // Auth UI (inject into navbar)
  // -------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const collapse = document.querySelector('#navbarNav');
    if (!collapse) return;

    // add auth area if not exists
    let authArea = document.getElementById('auth-area');
    if (!authArea) {
      authArea = document.createElement('div');
      authArea.id = 'auth-area';
      authArea.className = 'd-flex gap-2 align-items-center ms-3';
      collapse.appendChild(authArea);
    }

    // modal injected once
    if (!document.getElementById('authModal')) {
      document.body.insertAdjacentHTML(
        'beforeend',
        `
<div class="modal fade" id="authModal" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog">
    <div class="modal-content">
      <div class="modal-header">
        <h5 class="modal-title" id="authModalTitle">Login</h5>
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>
      <div class="modal-body">
        <div class="alert alert-danger d-none" id="authError"></div>

        <div class="mb-3">
          <label class="form-label">Email</label>
          <input class="form-control" type="email" id="authEmail" placeholder="you@example.com" />
        </div>
        <div class="mb-3">
          <label class="form-label">Password</label>
          <input class="form-control" type="password" id="authPassword" placeholder="••••••••" />
        </div>

        <div class="d-flex justify-content-start align-items-center gap-2">
          <button class="btn btn-primary" id="authSubmitBtn">Login</button>
          <button class="btn btn-outline-secondary" id="authSwitchBtn" type="button">Switch to Register</button>
        </div>
      </div>
    </div>
  </div>
</div>
        `.trim()
      );
    }

    const state = { mode: 'login' };

    function renderAuthArea() {
      const user = getUserFromToken();
      if (!user) {
        authArea.innerHTML = `
          <button class="btn btn-light btn-sm" data-bs-toggle="modal" data-bs-target="#authModal">Login / Register</button>
        `;
        return;
      }

      authArea.innerHTML = `
        <span class="text-white small">Role: <strong>${user.role}</strong></span>
        <button class="btn btn-light btn-sm" id="logoutBtn">Logout</button>
      `;

      const logoutBtn = document.getElementById('logoutBtn');
      logoutBtn?.addEventListener('click', () => {
        setToken(null);
        renderAuthArea();
        // optional: refresh current page to re-hide admin-only UI
        window.location.reload();
      });
    }

    function setAuthMode(mode) {
      state.mode = mode;
      const title = document.getElementById('authModalTitle');
      const submit = document.getElementById('authSubmitBtn');
      const switchBtn = document.getElementById('authSwitchBtn');
      const err = document.getElementById('authError');
      if (err) {
        err.classList.add('d-none');
        err.textContent = '';
      }

      if (mode === 'login') {
        if (title) title.textContent = 'Login';
        if (submit) submit.textContent = 'Login';
        if (switchBtn) switchBtn.textContent = 'Switch to Register';
      } else {
        if (title) title.textContent = 'Register';
        if (submit) submit.textContent = 'Register';
        if (switchBtn) switchBtn.textContent = 'Switch to Login';
      }
    }

    async function submitAuth() {
      const email = (document.getElementById('authEmail')?.value || '').trim();
      const password = (document.getElementById('authPassword')?.value || '').trim();
      const err = document.getElementById('authError');

      try {
        if (!email || !password) throw new Error('Email and password are required');

        const path = state.mode === 'login' ? '/auth/login' : '/auth/register';
        const data = await apiFetch(path, {
          method: 'POST',
          body: JSON.stringify({ email, password }),
        });

        if (!data?.token) throw new Error('No token received');
        setToken(data.token);

        // Close modal
        const modalEl = document.getElementById('authModal');
        const bsModal = modalEl ? window.bootstrap?.Modal.getInstance(modalEl) : null;
        bsModal?.hide();

        renderAuthArea();
        window.location.reload();
      } catch (e) {
        if (err) {
          err.textContent = e?.message || 'Auth failed';
          err.classList.remove('d-none');
        } else {
          alert(e?.message || 'Auth failed');
        }
      }
    }


    document.getElementById('authSwitchBtn')?.addEventListener('click', () => {
      setAuthMode(state.mode === 'login' ? 'register' : 'login');
    });

    document.getElementById('authSubmitBtn')?.addEventListener('click', submitAuth);

    // allow Enter to submit
    ['authEmail', 'authPassword'].forEach((id) => {
      document.getElementById(id)?.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') submitAuth();
      });
    });

    // Initialize
    renderAuthArea();
    setAuthMode('login');
  });

  // -------------------------
  // Small fun feature you had (random song)
  // Keep it working only if the button exists on the page.
  // -------------------------
  document.addEventListener('DOMContentLoaded', () => {
    const btn = document.getElementById('rapRandomSong');
    if (!btn) return;

    const rapArtist = 'Kanye West';
    btn.addEventListener('click', () => {
      fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(rapArtist)}&entity=song&limit=50`)
        .then((res) => res.json())
        .then((data) => {
          const results = data?.results || [];
          if (!results.length) return;
          const randomSong = results[Math.floor(Math.random() * results.length)];

          const el = document.getElementById('rapSongResult');
          if (!el) return;
          el.innerHTML = `
            <h6>${randomSong.trackName}</h6>
            <p class="small text-muted">${randomSong.artistName}</p>
            <img src="${randomSong.artworkUrl100}" class="img-fluid rounded mb-2" alt="art" />
          `;
        });
    });
  });

  // Navbar auth links (optional): if a page has #navLogin and #navLogout
  function wireNavAuthLinks() {
    const loginEl = document.getElementById('navLogin');
    const logoutEl = document.getElementById('navLogout');
    if (!loginEl && !logoutEl) return;

    const token = getToken();
    if (loginEl) loginEl.style.display = token ? 'none' : '';
    if (logoutEl) logoutEl.style.display = token ? '' : 'none';

    if (logoutEl) {
      logoutEl.addEventListener('click', (e) => {
        e.preventDefault();
        setToken(null);
        // Go to home after logout
        window.location.href = 'index.html';
      });
    }
  }

  // Run after DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireNavAuthLinks);
  } else {
    wireNavAuthLinks();
  }

})();
