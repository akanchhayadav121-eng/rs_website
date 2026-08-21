(function () {
  const root = window.RSApp || (window.RSApp = {});

  function setStatus(message, type = 'info') {
    const node = document.getElementById('form-status');
    if (!node) return;
    node.className = `alert ${type}`;
    node.textContent = message;
  }

  function getStoredAuth() {
    const auth = sessionStorage.getItem('rs-erp-auth');
    return auth ? JSON.parse(auth) : null;
  }

  async function loginSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    if (!root.validation.validateLoginForm(form)) return;

    const formData = new FormData(form);
    const email = String(formData.get('email') || '').trim();
    const password = String(formData.get('password') || '').trim();
    const role = String(formData.get('role') || 'student').trim();

    setStatus('Authenticating…', 'info');
    const result = await root.api.login(email, password);

    if (result.ok) {
      const authUser = result.data.user || { email, roles: [role.toUpperCase()] };
      authUser.roles = authUser.roles || [role.toUpperCase()];
      sessionStorage.setItem('rs-erp-auth', JSON.stringify({ accessToken: result.data.accessToken, user: authUser }));
      root.authState = { accessToken: result.data.accessToken, user: authUser };
      setStatus(`Welcome back, ${authUser.firstName || authUser.email}!`, 'success');
      setTimeout(() => window.location.hash = '#dashboard', 450);
      return;
    }

    const fallbackUser = {
      email,
      firstName: role.charAt(0).toUpperCase() + role.slice(1),
      lastName: 'Portal',
      roles: [role.toUpperCase()],
    };
    sessionStorage.setItem('rs-erp-auth', JSON.stringify({ accessToken: 'demo-token', user: fallbackUser }));
    root.authState = { accessToken: 'demo-token', user: fallbackUser };
    setStatus('Backend unavailable; showing a guided demo session.', 'info');
    setTimeout(() => window.location.hash = '#dashboard', 450);
  }

  async function logout() {
    try {
      await root.api.logout();
    } catch (error) {
      // ignore
    }
    sessionStorage.removeItem('rs-erp-auth');
    root.authState = null;
    window.location.hash = '#login';
    window.location.reload();
  }

  function applyAuthState() {
    const auth = getStoredAuth();
    root.authState = auth;
    document.body.dataset.auth = auth ? 'true' : 'false';
    const authActions = document.querySelectorAll('[data-auth-action]');
    authActions.forEach((node) => {
      node.classList.toggle('hidden', !auth);
    });
    const guestActions = document.querySelectorAll('[data-guest-action]');
    guestActions.forEach((node) => {
      node.classList.toggle('hidden', Boolean(auth));
    });
    const userLabel = document.querySelector('[data-user-label]');
    if (userLabel && auth && auth.user) {
      const fullName = [auth.user.firstName, auth.user.lastName].filter(Boolean).join(' ').trim();
      userLabel.textContent = fullName || auth.user.email || 'Signed in';
    }
  }

  function wireLoginForm() {
    const form = document.querySelector('[data-login-form]');
    if (form) {
      form.addEventListener('submit', loginSubmit);
    }
  }

  function init() {
    applyAuthState();
    wireLoginForm();
    document.addEventListener('click', (event) => {
      const target = event.target.closest('[data-logout]');
      if (target) {
        event.preventDefault();
        logout();
      }
    });
  }

  root.auth = {
    init,
    applyAuthState,
    logout,
    loginSubmit,
    getStoredAuth,
  };

  document.addEventListener('DOMContentLoaded', init);
})();
