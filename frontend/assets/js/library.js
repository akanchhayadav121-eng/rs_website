(function () {
  const root = window.RSApp || (window.RSApp = {});

  const resources = [
    { title: 'C Programming Essentials', type: 'Book', status: 'Available' },
    { title: 'Digital Marketing Lab', type: 'Workshop', status: 'Booked' },
    { title: 'Data Structures Notes', type: 'PDF', status: 'Available' },
    { title: 'AI Study Kit', type: 'Package', status: 'Reserved' },
  ];

  function renderLibraryPage() {
    const contentRoot = document.getElementById('content-root');
    if (!contentRoot) return;

    contentRoot.innerHTML = `
      <section class="page-shell library-shell">
        <div class="page-intro">
          <div>
            <h1>Library portal</h1>
            <p>Search resources and keep track of circulation activity for learners and staff.</p>
          </div>
          <div class="badge primary">Digital + physical</div>
        </div>

        <div class="library-grid">
          <div class="library-card">
            <div class="library-search">
              <input id="library-search" type="text" placeholder="Search resources" />
              <button class="btn btn-primary" type="button">Search</button>
            </div>
            <div class="resource-list" id="resource-list"></div>
          </div>

          <div class="library-card">
            <div class="section-header">
              <h3>Today at the desk</h3>
              <span class="badge success">Open</span>
            </div>
            <div class="card-list">
              <div class="card-item"><h4>Issue window</h4><p>09:00–18:00</p></div>
              <div class="card-item"><h4>Overdue reminders</h4><p>Auto-notifications enabled</p></div>
              <div class="card-item"><h4>Digital archive</h4><p>42 new chapters added this week</p></div>
            </div>
          </div>
        </div>
      </section>
    `;

    const list = document.getElementById('resource-list');
    const search = document.getElementById('library-search');

    function renderResources(items) {
      list.innerHTML = items.length ? items.map((resource) => `
        <div class="resource-item">
          <div>
            <strong>${resource.title}</strong>
            <div class="muted">${resource.type}</div>
          </div>
          <span class="badge ${resource.status === 'Available' ? 'success' : resource.status === 'Booked' ? 'warning' : 'primary'}">${resource.status}</span>
        </div>
      `).join('') : '<div class="empty-state">No matching resource found.</div>';
    }

    renderResources(resources);
    search.addEventListener('input', (event) => {
      const query = event.target.value.toLowerCase();
      renderResources(resources.filter((resource) => resource.title.toLowerCase().includes(query) || resource.type.toLowerCase().includes(query)));
    });
  }

  root.library = {
    renderLibraryPage,
  };
})();
