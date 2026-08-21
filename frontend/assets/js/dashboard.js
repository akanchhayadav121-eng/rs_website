(function () {
  const root = window.RSApp || (window.RSApp = {});

  function roleLabel(role) {
    const normalized = (role || 'student').toUpperCase();
    if (normalized.includes('SUPER')) return 'Super Admin';
    if (normalized.includes('ADMIN')) return 'Admin';
    if (normalized.includes('MANAGEMENT')) return 'Management';
    if (normalized.includes('FRANCHISE')) return 'Franchise';
    if (normalized.includes('LIBRARY')) return 'Library';
    return 'Student';
  }

  function currentRole() {
    const authUser = root.authState && root.authState.user ? root.authState.user : null;
    const roles = (authUser && authUser.roles) || [];
    if (!roles.length) return 'STUDENT';
    return roles[0].toUpperCase();
  }

  function renderDashboard() {
    const role = currentRole();
    const isAdmin = role.includes('SUPER') || role.includes('ADMIN');
    const isLibrary = role.includes('LIBRARY');
    const isStudent = role.includes('STUDENT') || role.includes('FRANCHISE') || role.includes('MANAGEMENT');

    const metrics = isLibrary
      ? [
          { label: 'Books issued today', value: '124' },
          { label: 'Overdue returns', value: '18' },
          { label: 'New members', value: '31' },
          { label: 'Catalog health', value: '97%' },
        ]
      : [
          { label: 'Active learners', value: '1,284' },
          { label: 'Pending admissions', value: '26' },
          { label: 'Course fill rate', value: '91%' },
          { label: 'Average attendance', value: '94%' },
        ];

    const quickLinks = isAdmin
      ? [
          { title: 'Manage students', route: '#admission' },
          { title: 'CMS and course pages', route: '#courses' },
          { title: 'Franchise operations', route: '#franchise' },
          { title: 'Reports centre', route: '#result' },
        ]
      : isLibrary
        ? [
            { title: 'Issue books', route: '#library' },
            { title: 'Verify student ID', route: '#verify-student' },
            { title: 'Library notices', route: '#notice' },
            { title: 'Read blog', route: '#blog' },
          ]
        : [
            { title: 'My courses', route: '#courses' },
            { title: 'Exam schedule', route: '#online-exam' },
            { title: 'Results', route: '#result' },
            { title: 'Library', route: '#library' },
          ];

    const markup = `
      <section class="page-shell">
        <div class="page-intro">
          <div>
            <h1>${roleLabel(role)} dashboard</h1>
            <p>Monitor operations, admissions, library activity, and student success from one streamlined workspace.</p>
          </div>
          <div class="badge success">Live portal • ${roleLabel(role)}</div>
        </div>

        <div class="dashboard-grid">
          <div class="dashboard-hero card">
            <div class="badge badge-outline">RS Digital ERP</div>
            <h2 style="margin: 12px 0 8px; font-size: 1.6rem;">${isAdmin ? 'Keep every department aligned with one control center.' : isLibrary ? 'Library operations are on track for today.' : 'Stay ahead of every learning milestone.'}</h2>
            <p style="margin: 0; color: rgba(255,255,255,0.84); max-width: 620px;">The role-aware dashboard scales from executive reporting to everyday operations without breaking a single workflow.</p>
            <div class="dashboard-actions">
              <a class="btn btn-secondary" href="#courses">Explore courses</a>
              <a class="btn btn-primary" href="#admission">Start admission</a>
              <button class="btn btn-outline" data-logout>Sign out</button>
            </div>
          </div>

          <div class="card content-block">
            <div class="section-header">
              <h3>Quick actions</h3>
              <span class="badge primary">Fast access</span>
            </div>
            <div class="quick-links">
              ${quickLinks.map((item) => `<a class="quick-link" href="${item.route}"><strong>${item.title}</strong><span class="pill">Open</span></a>`).join('')}
            </div>
          </div>
        </div>

        <div class="metric-row">
          ${metrics.map((metric) => `<div class="metric-card"><div class="value">${metric.value}</div><div class="label">${metric.label}</div></div>`).join('')}
        </div>

        <div class="grid two">
          <div class="card content-block">
            <div class="section-header">
              <h3>Recent updates</h3>
              <span class="badge warning">Today</span>
            </div>
            <div class="card-list">
              <div class="timeline-item"><strong>Admissions</strong><div class="muted">New online applications are waiting for review.</div></div>
              <div class="timeline-item"><strong>Library</strong><div class="muted">A new batch of digital resources is now available.</div></div>
              <div class="timeline-item"><strong>Academics</strong><div class="muted">Exam schedules for the next week have been published.</div></div>
            </div>
          </div>
          <div class="card content-block">
            <div class="section-header">
              <h3>Support channels</h3>
              <span class="badge success">Available</span>
            </div>
            <div class="card-list">
              <div class="card-item"><h4>Admissions desk</h4><p>Phone • +91 98765 43210</p></div>
              <div class="card-item"><h4>Tech support</h4><p>Email • support@rsdigitalinstitute.com</p></div>
              <div class="card-item"><h4>Library desk</h4><p>Live assistance available during working hours.</p></div>
            </div>
          </div>
        </div>
      </section>
    `;

    const contentRoot = document.getElementById('content-root');
    if (contentRoot) {
      contentRoot.innerHTML = markup;
    }
  }

  root.dashboard = {
    renderDashboard,
    roleLabel,
    currentRole,
  };
})();
