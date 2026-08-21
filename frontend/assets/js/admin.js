(function () {
  const root = window.RSApp || (window.RSApp = {});

  function normalizeCollection(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.data)) return data.data;
    return [];
  }

  async function renderAdminPage() {
    const [studentsResult, coursesResult] = await Promise.all([
      root.api.getStudents({ limit: 5 }),
      root.api.getCourses(),
    ]);

    const students = normalizeCollection(studentsResult).slice(0, 5);
    const courses = normalizeCollection(coursesResult).slice(0, 5);

    const contentRoot = document.getElementById('content-root');
    if (!contentRoot) return;

    contentRoot.innerHTML = `
      <section class="page-shell admin-shell">
        <div class="page-intro">
          <div>
            <h1>Administration centre</h1>
            <p>Review learners, course availability, and franchise readiness in one streamlined workspace.</p>
          </div>
          <div class="badge primary">RBAC ready</div>
        </div>

        <div class="admin-panel">
          <div class="admin-card">
            <div class="table-toolbar">
              <h3 style="margin:0;">Recent students</h3>
              <a class="btn btn-primary" href="#admission">Review admission queue</a>
            </div>
            ${students.length ? `<table class="table"><thead><tr><th>Name</th><th>Course</th><th>Status</th></tr></thead><tbody>${students.map((student) => `<tr><td>${student.firstName || student.name || 'Student'} ${student.lastName || ''}</td><td>${student.courseName || student.courseId || 'General'}</td><td><span class="badge success">${student.status || 'ACTIVE'}</span></td></tr>`).join('')}</tbody></table>` : `<div class="empty-state">Student data will appear here once the backend is reachable.</div>`}
          </div>

          <div class="admin-card">
            <div class="table-toolbar">
              <h3 style="margin:0;">Course portfolio</h3>
              <a class="btn btn-outline" href="#courses">Manage courses</a>
            </div>
            ${courses.length ? `<div class="card-list">${courses.map((course) => `<div class="card-item"><h4>${course.name || course.title || 'Course'}</h4><p>${course.duration || 'Flexible duration'} • ₹${course.fee || '0'}</p></div>`).join('')}</div>` : `<div class="empty-state">Course catalog will load from /public/courses.</div>`}
          </div>
        </div>

        <div class="admin-card">
          <div class="section-header">
            <h3>Franchise controls</h3>
            <span class="badge warning">Operations</span>
          </div>
          <div class="chip-list">
            <span class="chip">Branch onboarding</span>
            <span class="chip">Revenue snapshot</span>
            <span class="chip">Inventory status</span>
            <span class="chip">Compliance</span>
          </div>
        </div>
      </section>
    `;
  }

  root.admin = {
    renderAdminPage,
  };
})();
