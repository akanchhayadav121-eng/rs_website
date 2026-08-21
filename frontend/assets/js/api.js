(function () {
  const root = window.RSApp || (window.RSApp = {});
  const API_BASE = window.API_BASE || 'http://localhost:4000/api/v1';
  const AUTH_KEY = 'rs-erp-auth';

  function getStoredAuth() {
    try {
      return JSON.parse(sessionStorage.getItem(AUTH_KEY) || 'null');
    } catch (error) {
      return null;
    }
  }

  function persistAuth(value) {
    if (value) {
      sessionStorage.setItem(AUTH_KEY, JSON.stringify(value));
    } else {
      sessionStorage.removeItem(AUTH_KEY);
    }
  }

  function getToken() {
    const auth = getStoredAuth();
    return auth && auth.accessToken ? auth.accessToken : null;
  }

  function clearAuth() {
    persistAuth(null);
    root.authState = null;
  }

  async function request(path, options = {}) {
    const url = path.startsWith('http') ? path : `${API_BASE}${path.startsWith('/') ? path : '/' + path}`;
    const headers = new Headers(options.headers || {});
    headers.set('Accept', 'application/json');

    const hasBody = options.body !== undefined && options.body !== null;
    const requestInit = {
      method: options.method || 'GET',
      credentials: 'include',
      headers,
    };

    if (hasBody) {
      if (typeof options.body === 'string') {
        headers.set('Content-Type', 'application/json');
        requestInit.body = options.body;
      } else {
        headers.set('Content-Type', 'application/json');
        requestInit.body = JSON.stringify(options.body);
      }
    }

    if (options.auth !== false) {
      const token = getToken();
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
    }

    const response = await fetch(url, requestInit);
    let payload = null;
    try {
      payload = await response.json();
    } catch (error) {
      payload = null;
    }

    if (!response.ok) {
      const message = payload?.error?.message || payload?.message || 'Request failed';
      throw new Error(message);
    }

    if (payload && payload.success === false) {
      throw new Error(payload.error?.message || 'Request failed');
    }

    if (payload && payload.success !== undefined) {
      return payload.data !== undefined ? payload.data : payload;
    }
    return payload;
  }

  async function login(email, password) {
    try {
      const data = await request('/auth/login', {
        method: 'POST',
        body: { email, password },
        auth: false,
      });
      persistAuth({ accessToken: data.accessToken, user: data.user });
      root.authState = { accessToken: data.accessToken, user: data.user };
      return { ok: true, data };
    } catch (error) {
      return { ok: false, error: error.message };
    }
  }

  async function refreshSession() {
    try {
      const data = await request('/auth/refresh', { method: 'POST', auth: false });
      if (data && data.accessToken) {
        const auth = getStoredAuth() || {};
        auth.accessToken = data.accessToken;
        persistAuth(auth);
        return true;
      }
    } catch (error) {
      clearAuth();
    }
    return false;
  }

  async function logout() {
    try {
      await request('/auth/logout', { method: 'POST' });
    } catch (error) {
      // Swallow
    }
    clearAuth();
  }

  async function getMe() {
    try {
      const data = await request('/auth/me');
      const auth = getStoredAuth() || {};
      auth.user = data;
      persistAuth(auth);
      root.authState = auth;
      return data;
    } catch (error) {
      return null;
    }
  }

  async function getPublicSettings() {
    try {
      return await request('/public/settings', { auth: false });
    } catch (error) {
      return { branding: { siteName: 'RS Digital ERP', tagline: 'Learning that scales' } };
    }
  }

  async function getPage(slug) {
    try {
      return await request(`/public/pages/${slug}`, { auth: false });
    } catch (error) {
      return null;
    }
  }

  async function getCourses() {
    try {
      return await request('/public/courses', { auth: false });
    } catch (error) {
      return [];
    }
  }

  async function getBlogPosts() {
    try {
      return await request('/public/blog', { auth: false });
    } catch (error) {
      return [];
    }
  }

  async function getGallery() {
    try {
      return await request('/public/gallery', { auth: false });
    } catch (error) {
      return [];
    }
  }

  async function getEvents() {
    try {
      return await request('/public/events', { auth: false });
    } catch (error) {
      return [];
    }
  }

  async function verifyCertificate(code) {
    try {
      return await request('/public/verify/certificate', { method: 'POST', body: { code }, auth: false });
    } catch (error) {
      throw error;
    }
  }

  async function verifyStudent(code) {
    try {
      return await request('/public/verify/student', { method: 'POST', body: { code }, auth: false });
    } catch (error) {
      throw error;
    }
  }

  async function submitAdmission(payload) {
    try {
      return await request('/public/admissions', { method: 'POST', body: payload, auth: false });
    } catch (error) {
      throw error;
    }
  }

  async function getStudents(query = {}) {
    try {
      const params = new URLSearchParams({ page: '1', limit: '10', ...(query || {}) });
      return await request(`/students?${params.toString()}`);
    } catch (error) {
      return [];
    }
  }

  root.api = {
    API_BASE,
    getToken,
    clearAuth,
    request,
    login,
    refreshSession,
    logout,
    getMe,
    getPublicSettings,
    getPage,
    getCourses,
    getBlogPosts,
    getGallery,
    getEvents,
    verifyCertificate,
    verifyStudent,
    submitAdmission,
    getStudents,
  };
})();

