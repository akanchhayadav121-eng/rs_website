(function () {
  const root = window.RSApp || (window.RSApp = {});
  const routes = {
    home: { title: 'Home', file: 'pages/home.html' },
    about: { title: 'About', file: 'pages/about.html' },
    admission: { title: 'Admission', file: 'pages/admission.html' },
    blog: { title: 'Blog', file: 'pages/blog.html' },
    contact: { title: 'Contact', file: 'pages/contact.html' },
    courses: { title: 'Courses', file: 'pages/courses.html' },
    franchise: { title: 'Franchise', file: 'pages/franchise.html' },
    gallery: { title: 'Gallery', file: 'pages/gallery.html' },
    library: { title: 'Library', file: 'pages/library.html' },
    notice: { title: 'Notice', file: 'pages/notice.html' },
    'online-exam': { title: 'Online Exam', file: 'pages/online-exam.html' },
    register: { title: 'Register', file: 'pages/register.html' },
    result: { title: 'Result', file: 'pages/result.html' },
    'verify-certificate': { title: 'Verify Certificate', file: 'pages/verify-certificate.html' },
    'verify-student': { title: 'Verify Student', file: 'pages/verify-student.html' },
    login: { title: 'Login', file: 'pages/login.html' },
    dashboard: { title: 'Dashboard', file: null },
    admin: { title: 'Admin', file: null },
  };

  function currentRoute() {
    const hash = window.location.hash.replace('#', '').trim();
    return hash || 'home';
  }

  function setTitle(routeName) {
    const route = routes[routeName] || routes.home;
    document.title = `${route.title} | RS Digital ERP`;
  }

  async function loadPartial(selector, file, fallback) {
    const target = document.querySelector(selector);
    if (!target) return;
    try {
      const response = await fetch(file, { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to load component');
      target.innerHTML = await response.text();
    } catch (error) {
      target.innerHTML = fallback;
    }
  }

  async function renderLayout() {
    if (root._layoutRendered) return;
    await Promise.all([
      loadPartial('#header-root', 'components/header.html', `
        <header class="topbar">
          <div>
            <div class="site-title">RS DIGITAL ERP</div>
            <div class="site-tag">Secure admissions • library • exams</div>
          </div>
          <div class="row">
            <a class="btn btn-outline" href="#home">Home</a>
            <a class="btn btn-primary" href="#login">Login</a>
          </div>
        </header>
      `),
      loadPartial('#sidebar-root', 'components/sidebar.html', `
        <div class="logo-box">
          <div class="logo-mark">RS</div>
          <div>
            <div class="site-title">RS Digital</div>
            <div class="site-tag">ERP Portal</div>
          </div>
        </div>
        <nav class="nav-list">
          <a class="nav-link" href="#home">Home</a>
          <a class="nav-link" href="#courses">Courses</a>
          <a class="nav-link" href="#admission">Admission</a>
          <a class="nav-link" href="#library">Library</a>
          <a class="nav-link" href="#verify-student">Student Verify</a>
          <a class="nav-link" href="#verify-certificate">Certificate Verify</a>
          <a class="nav-link" href="#contact">Contact</a>
        </nav>
      `),
      loadPartial('#footer-root', 'components/footer.html', `
        <footer class="card p-4" style="margin: 0 28px 28px;">
          <div class="section-header">
            <div>
              <strong>RS Digital ERP</strong>
              <div class="muted">Built for modern institutes and franchise growth.</div>
            </div>
            <div class="badge primary">Secure • Responsive • Scalable</div>
          </div>
        </footer>
      `),
      loadPartial('#loader-root', 'components/loader.html', `<div class="hidden"></div>`),
    ]);

    root._layoutRendered = true;

    bindNavigation();
  }

  function bindNavigation() {
    const links = document.querySelectorAll('[href^="#"]');
    links.forEach((link) => {
      link.addEventListener('click', () => {
        setTimeout(() => routePage(), 0);
      });
    });
  }

  function setActiveNav(routeName) {
    document.querySelectorAll('.nav-link').forEach((link) => {
      const target = link.getAttribute('href') || '';
      const active = target === `#${routeName}`;
      link.classList.toggle('active', active);
    });
  }

  function renderHomePage() {
    const contentRoot = document.getElementById('content-root');
    if (!contentRoot) return;
    contentRoot.innerHTML = '<div class="page-shell">Loading…</div>';
  }

  async function renderPageContent(routeName) {
    const route = routes[routeName] || routes.home;
    setTitle(routeName);
    if (routeName === 'dashboard') {
      root.dashboard.renderDashboard();
      setActiveNav('dashboard');
      return;
    }
    if (routeName === 'admin') {
      await root.admin.renderAdminPage();
      setActiveNav('admin');
      return;
    }

    const contentRoot = document.getElementById('content-root');
    if (!contentRoot) return;
    if (route.file) {
      try {
        const response = await fetch(route.file, { cache: 'no-store' });
        if (!response.ok) throw new Error(route.file);
        contentRoot.innerHTML = await response.text();
      } catch (error) {
        contentRoot.innerHTML = '<section class="page-shell"><div class="empty-state">The requested page could not be loaded.</div></section>';
      }
    } else {
      contentRoot.innerHTML = '<section class="page-shell"><div class="empty-state">Page content is unavailable.</div></section>';
    }

    setActiveNav(routeName);
    bindPageActions(routeName);
  }

  function bindPageActions(routeName) {
    if (routeName === 'courses') {
      const target = document.getElementById('courses-grid');
      if (!target) return;
      root.api.getCourses().then((courses) => {
        const items = Array.isArray(courses) ? courses : [];
        target.innerHTML = items.length ? items.map((course) => `
          <div class="card-item">
            <h4>${course.name || course.title || 'Course'}</h4>
            <p>${course.description || 'A modern learning path tailored for today’s professionals.'}</p>
            <div class="row mt-1">
              <span class="pill">${course.duration || 'Flexible'}</span>
              <span class="pill">₹${course.fee || '0'}</span>
            </div>
          </div>
        `).join('') : '<div class="empty-state">No public course data available yet.</div>';
      });
    }

    if (routeName === 'blog') {
      const target = document.getElementById('blog-list');
      if (!target) return;
      root.api.getBlogPosts().then((posts) => {
        const items = Array.isArray(posts) ? posts : [];
        target.innerHTML = items.length ? items.map((post) => `
          <div class="card-item">
            <h4>${post.title || 'Blog post'}</h4>
            <p>${post.excerpt || 'Fresh ideas for institutes and learners.'}</p>
            <div class="muted small">${post.author || 'RS Digital'}</div>
          </div>
        `).join('') : '<div class="empty-state">No public articles are available right now.</div>';
      });
    }

    if (routeName === 'gallery') {
      const target = document.getElementById('gallery-grid');
      if (!target) return;
      root.api.getGallery().then((items) => {
        const data = Array.isArray(items) ? items : [];
        target.innerHTML = data.length ? data.map((item) => `
          <div class="card-item">
            <h4>${item.title || 'Gallery item'}</h4>
            <p>${item.description || 'A snapshot of institute activity.'}</p>
          </div>
        `).join('') : '<div class="empty-state">Gallery items will appear once the public content endpoint returns data.</div>';
      });
    }

    if (routeName === 'home') {
      const target = document.getElementById('home-notices');
      if (!target) return;
      root.api.getPage('notice').then((page) => {
        if (page && page.content) {
          target.innerHTML = `<div class="card-item"><h4>${page.title || 'Notice'}</h4><p>${page.content?.body || 'Notice content available.'}</p></div>`;
        } else {
          target.innerHTML = '<div class="empty-state">No public notice is currently available.</div>';
        }
      });
    }

    if (routeName === 'notice') {
      const target = document.getElementById('notice-list');
      if (!target) return;
      root.api.getPage('notice').then((page) => {
        if (page && page.content) {
          target.innerHTML = `<div class="card-item"><h4>${page.title || 'Notice'}</h4><p>${page.content?.body || 'Notice content available.'}</p></div>`;
        } else {
          target.innerHTML = '<div class="empty-state">No public notice is currently available.</div>';
        }
      });
    }

    if (routeName === 'verify-certificate') {
      const form = document.getElementById('certificate-form');
      const output = document.getElementById('certificate-output');
      if (!form || !output) return;
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const code = form.querySelector('[name="code"]').value.trim();
        output.innerHTML = '<div class="alert info">Verifying…</div>';
        try {
          const result = await root.api.verifyCertificate(code);
          output.innerHTML = `<div class="alert success">Certificate verified for ${result.studentName || 'student'}.</div>`;
        } catch (error) {
          output.innerHTML = `<div class="alert error">${error.message}</div>`;
        }
      });
    }

    if (routeName === 'verify-student') {
      const form = document.getElementById('student-form');
      const output = document.getElementById('student-output');
      if (!form || !output) return;
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const code = form.querySelector('[name="code"]').value.trim();
        output.innerHTML = '<div class="alert info">Checking student verification…</div>';
        try {
          const result = await root.api.verifyStudent(code);
          output.innerHTML = `<div class="alert success">Student verified successfully.</div>`;
        } catch (error) {
          output.innerHTML = `<div class="alert error">${error.message}</div>`;
        }
      });
    }

    if (routeName === 'admission' || routeName === 'register') {
      const form = document.getElementById('admission-form');
      if (!form) return;
      const courseSelect = form.querySelector('#courseId');
      if (courseSelect) {
        root.api.getCourses().then((courses) => {
          const items = Array.isArray(courses) ? courses : [];
          if (items.length) {
            courseSelect.innerHTML = '<option value="">Select a course</option>' + items.map((c) => `<option value="${c._id || c.id || ''}">${c.name || c.title || 'Course'}</option>`).join('');
          } else {
            courseSelect.innerHTML = '<option value="">No courses available</option>';
          }
        });
      }
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        const valid = root.validation.validateAdmissionForm(form);
        if (!valid) return;
        const status = document.getElementById('admission-status');
        status.textContent = 'Submitting admission request…';
        status.className = 'alert info';
        const payload = Object.fromEntries(new FormData(form).entries());
        try {
          await root.api.submitAdmission(payload);
          status.textContent = 'Admission request received. Our counsellor will contact you soon.';
          status.className = 'alert success';
          form.reset();
        } catch (error) {
          status.textContent = error.message;
          status.className = 'alert error';
        }
      });
    }

    if (routeName === 'contact') {
      const form = document.getElementById('contact-form');
      if (!form) return;
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const valid = root.validation.validateContactForm(form);
        if (!valid) return;
        const status = document.getElementById('contact-status');
        status.textContent = 'Contact request captured. We will get back soon.';
        status.className = 'alert success';
        form.reset();
      });
    }

    if (routeName === 'library') {
      const searchInput = document.getElementById('library-search');
      const resourceList = document.getElementById('resource-list');
      if (!searchInput || !resourceList) return;
      const resources = [
        { title: 'C Programming Essentials', type: 'Book', status: 'Available' },
        { title: 'Digital Marketing Lab', type: 'Workshop', status: 'Booked' },
        { title: 'Data Structures Notes', type: 'PDF', status: 'Available' },
        { title: 'AI Study Kit', type: 'Package', status: 'Reserved' },
      ];
      function render(items) {
        resourceList.innerHTML = items.length ? items.map((item) => `
          <div class="card-item">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
              <div><strong>${item.title}</strong><div class="muted small">${item.type}</div></div>
              <span class="badge ${item.status === 'Available' ? 'success' : item.status === 'Booked' ? 'warning' : 'primary'}">${item.status}</span>
            </div>
          </div>
        `).join('') : '<div class="empty-state">No matching resource found.</div>';
      }
      render(resources);
      searchInput.addEventListener('input', (event) => {
        const q = event.target.value.toLowerCase();
        render(resources.filter((r) => r.title.toLowerCase().includes(q) || r.type.toLowerCase().includes(q)));
      });
    }

    if (routeName === 'register') {
      const form = document.getElementById('register-form');
      if (!form) return;
      form.addEventListener('submit', async (event) => {
        event.preventDefault();
        root.validation.clearErrors(form);
        const values = Object.fromEntries(new FormData(form).entries());
        const errors = {};
        if (!values.firstName) errors.firstName = 'First name is required.';
        if (!values.lastName) errors.lastName = 'Last name is required.';
        if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) errors.email = 'Valid email is required.';
        if (!values.phone || values.phone.length < 10) errors.phone = 'Phone number should be at least 10 digits.';
        if (!values.password || values.password.length < 6) errors.password = 'Password must be at least 6 characters.';
        if (!values.role) errors.role = 'Role is required.';
        Object.entries(errors).forEach(([name, message]) => {
          const field = form.querySelector(`[name="${name}"]`);
          const error = form.querySelector(`[data-error-for="${name}"]`);
          if (field) field.classList.toggle('invalid', Boolean(message));
          if (error) error.textContent = message || '';
        });
        if (Object.keys(errors).length) return;
        const status = document.getElementById('register-status');
        status.textContent = 'Account creation request received. Please check your email to continue.';
        status.className = 'alert success';
        form.reset();
      });
    }
  }

  async function routePage() {
    const routeName = currentRoute();
    if (!root._layoutRendered) await renderLayout();
    await renderPageContent(routeName);
    root.auth.applyAuthState();
    const auth = root.auth.getStoredAuth && root.auth.getStoredAuth();
    if (routeName === 'login' && auth) {
      window.location.hash = '#dashboard';
      return;
    }
    if (routeName === 'dashboard' && !auth) {
      window.location.hash = '#login';
      return;
    }
    if (['dashboard', 'admin'].includes(routeName) && !auth) {
      window.location.hash = '#login';
      return;
    }
  }

  function init() {
    window.addEventListener('hashchange', () => routePage());
    routePage();
  }

  root.router = {
    routePage,
    currentRoute,
  };

  document.addEventListener('DOMContentLoaded', init);
})();
