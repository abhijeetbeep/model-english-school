/**
 * ============================================================
 *  Admin Panel Logic — Model English Higher Secondary School
 * ============================================================
 */

/* ── API Client ─────────────────────────────────────────── */
const api = {
  async request(url, options = {}) {
    try {
      const res = await fetch(url, {
        headers: { 'Content-Type': 'application/json', ...options.headers },
        ...options
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) { window.location.href = '/admin/login.html'; return; }
        throw new Error(data.error || 'Request failed');
      }
      return data;
    } catch (err) {
      Toast.error(err.message);
      throw err;
    }
  },
  get: (url) => api.request(url),
  post: (url, body) => api.request(url, { method: 'POST', body: JSON.stringify(body) }),
  put: (url, body) => api.request(url, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (url) => api.request(url, { method: 'DELETE' })
};

/* ── Toast Notifications ────────────────────────────────── */
const Toast = {
  container: null,
  init() {
    this.container = document.createElement('div');
    this.container.className = 'toast-container';
    document.body.appendChild(this.container);
  },
  show(message, type = 'info') {
    const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
    this.container.appendChild(toast);
    setTimeout(() => { toast.classList.add('removing'); setTimeout(() => toast.remove(), 300); }, 3500);
  },
  success: (msg) => Toast.show(msg, 'success'),
  error: (msg) => Toast.show(msg, 'error'),
  warning: (msg) => Toast.show(msg, 'warning'),
  info: (msg) => Toast.show(msg, 'info')
};

/* ── Modal Manager ──────────────────────────────────────── */
const Modal = {
  show(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.add('show'); document.body.style.overflow = 'hidden'; }
  },
  hide(id) {
    const el = document.getElementById(id);
    if (el) { el.classList.remove('show'); document.body.style.overflow = ''; }
  },
  hideAll() {
    document.querySelectorAll('.modal-overlay.show').forEach(m => {
      m.classList.remove('show');
    });
    document.body.style.overflow = '';
  }
};

/* ── Router ─────────────────────────────────────────────── */
const Router = {
  currentPage: 'dashboard',
  init() {
    window.addEventListener('hashchange', () => this.navigate());
    this.navigate();
  },
  navigate() {
    const hash = window.location.hash.slice(1) || 'dashboard';
    this.currentPage = hash;

    // Update nav
    document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
    const activeNav = document.querySelector(`.nav-item[data-page="${hash}"]`);
    if (activeNav) activeNav.classList.add('active');

    // Update page title
    const titles = {
      dashboard: 'Dashboard', announcements: 'Announcements & Events',
      toppers: 'Board Toppers', faculty: 'Faculty Management',
      facilities: 'Facilities Management',
      statistics: 'Website Statistics',
      'campus-gallery': 'Campus Life', 'event-gallery': 'Events & Activities',
      inquiries: 'Admission Inquiries', contacts: 'Contact Messages', settings: 'Settings'
    };
    document.getElementById('pageTitle').textContent = titles[hash] || 'Dashboard';

    // Show page
    document.querySelectorAll('.page-section').forEach(p => p.classList.remove('active'));
    const page = document.getElementById(`page-${hash}`);
    if (page) page.classList.add('active');

    // Load data
    Pages[hash]?.load?.();

    // Close mobile sidebar
    document.querySelector('.sidebar')?.classList.remove('open');
    document.querySelector('.sidebar-overlay')?.classList.remove('show');
  }
};

/* ── Confirm Dialog ─────────────────────────────────────── */
function confirmAction(message, onConfirm) {
  const overlay = document.getElementById('confirmModal');
  document.getElementById('confirmMessage').textContent = message;
  const confirmBtn = document.getElementById('confirmYes');
  const newBtn = confirmBtn.cloneNode(true);
  confirmBtn.parentNode.replaceChild(newBtn, confirmBtn);
  newBtn.id = 'confirmYes';
  newBtn.addEventListener('click', () => { Modal.hide('confirmModal'); onConfirm(); });
  Modal.show('confirmModal');
}

/* ── Date Formatter ─────────────────────────────────────── */
function formatDate(dateStr) {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d)) return dateStr;
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return dateStr; }
}

/* ── Escape HTML ────────────────────────────────────────── */
function esc(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/* ══════════════════════════════════════════════════════════
   PAGE MODULES
   ══════════════════════════════════════════════════════════ */

const Pages = {};

/* ── Dashboard ──────────────────────────────────────────── */
Pages.dashboard = {
  async load() {
    try {
      const [announcements, toppers10, toppers12, faculty, gallery, inquiries, contacts] = await Promise.all([
        api.get('/api/announcements'),
        api.get('/api/toppers/class10'),
        api.get('/api/toppers/class12'),
        api.get('/api/faculty'),
        api.get('/api/gallery'),
        api.get('/api/inquiries'),
        api.get('/api/contacts')
      ]);

      const newInquiries = inquiries.filter(i => i.status === 'new').length;
      const newContacts = contacts.filter(c => c.status === 'new').length;

      document.getElementById('stat-announcements').textContent = announcements.length;
      document.getElementById('stat-toppers').textContent = toppers10.length + toppers12.length;
      document.getElementById('stat-faculty').textContent = faculty.length;
      document.getElementById('stat-gallery').textContent = gallery.length;
      document.getElementById('stat-inquiries').textContent = inquiries.length;
      document.getElementById('stat-contacts').textContent = contacts.length;

      // Update badges
      const inqBadge = document.getElementById('badge-inquiries');
      if (inqBadge) inqBadge.textContent = newInquiries || '';
      if (inqBadge) inqBadge.style.display = newInquiries ? 'flex' : 'none';

      const conBadge = document.getElementById('badge-contacts');
      if (conBadge) conBadge.textContent = newContacts || '';
      if (conBadge) conBadge.style.display = newContacts ? 'flex' : 'none';

      // Recent inquiries
      const recentHtml = inquiries.slice(0, 5).map(i => `
        <tr>
          <td><strong style="color:var(--text-primary)">${esc(i.student_name)}</strong></td>
          <td>${esc(i.class_applying)}</td>
          <td><span class="badge-status badge-${i.status}">${i.status}</span></td>
          <td>${formatDate(i.created_at)}</td>
        </tr>
      `).join('');
      document.getElementById('recentInquiries').innerHTML = recentHtml || '<tr><td colspan="4" style="text-align:center;color:var(--text-muted);padding:30px">No inquiries yet</td></tr>';

    } catch (e) { console.error('Dashboard load error:', e); }
  }
};

/* ── Announcements ──────────────────────────────────────── */
Pages.announcements = {
  data: [],
  async load() {
    try {
      this.data = await api.get('/api/announcements');
      this.render();
    } catch (e) { console.error(e); }
  },
  render() {
    const html = this.data.map(n => `
      <tr>
        <td><i class="${esc(n.icon)} " style="color:var(--accent-cyan);margin-right:8px"></i><strong style="color:var(--text-primary)">${esc(n.title)}</strong></td>
        <td>${esc(n.date)}</td>
        <td><span class="badge-status ${n.important ? 'badge-important' : 'badge-new'}">${n.important ? 'Important' : n.type || 'Normal'}</span></td>
        <td>
          <div class="action-btns">
            <button class="btn btn-icon btn-secondary" onclick="Pages.announcements.edit(${n.id})" title="Edit"><i class="fas fa-pen"></i></button>
            <button class="btn btn-icon btn-danger" onclick="Pages.announcements.remove(${n.id})" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');
    document.getElementById('announcementsTable').innerHTML = html || '<tr><td colspan="4"><div class="empty-state"><i class="fas fa-bullhorn"></i><h3>No announcements</h3><p>Create your first announcement</p></div></td></tr>';
  },
  openAdd() {
    document.getElementById('annForm').reset();
    document.getElementById('annId').value = '';
    document.getElementById('annModalTitle').textContent = 'Add Announcement';
    Modal.show('annModal');
  },
  edit(id) {
    const item = this.data.find(n => n.id === id);
    if (!item) return;
    document.getElementById('annId').value = item.id;
    document.getElementById('annTitle').value = item.title;
    document.getElementById('annDate').value = item.date;
    document.getElementById('annDescription').value = item.description;
    document.getElementById('annType').value = item.type || 'announcement';
    document.getElementById('annIcon').value = item.icon || 'fas fa-bullhorn';
    document.getElementById('annImportant').checked = !!item.important;
    document.getElementById('annModalTitle').textContent = 'Edit Announcement';
    Modal.show('annModal');
  },
  async save() {
    const id = document.getElementById('annId').value;
    const body = {
      title: document.getElementById('annTitle').value,
      date: document.getElementById('annDate').value,
      description: document.getElementById('annDescription').value,
      type: document.getElementById('annType').value,
      icon: document.getElementById('annIcon').value,
      important: document.getElementById('annImportant').checked
    };
    if (!body.title || !body.date || !body.description) { Toast.warning('Please fill all required fields'); return; }

    if (id) {
      await api.put(`/api/announcements/${id}`, body);
      Toast.success('Announcement updated');
    } else {
      await api.post('/api/announcements', body);
      Toast.success('Announcement created');
    }
    Modal.hide('annModal');
    this.load();
  },
  remove(id) {
    confirmAction('Are you sure you want to delete this announcement?', async () => {
      await api.delete(`/api/announcements/${id}`);
      Toast.success('Announcement deleted');
      this.load();
    });
  }
};

/* ── Toppers ────────────────────────────────────────────── */
Pages.toppers = {
  data10: [], data12: [], activeTab: 'class10',
  async load() {
    try {
      [this.data10, this.data12] = await Promise.all([
        api.get('/api/toppers/class10'),
        api.get('/api/toppers/class12')
      ]);
      this.render();
    } catch (e) { console.error(e); }
  },
  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll('#page-toppers .tab').forEach(t => t.classList.remove('active'));
    document.querySelector(`#page-toppers .tab[data-tab="${tab}"]`)?.classList.add('active');
    this.render();
  },
  render() {
    if (this.activeTab === 'class10') {
      const html = this.data10.map(t => `
        <tr>
          <td><strong style="color:var(--text-primary)">${esc(t.name)}</strong></td>
          <td>${esc(t.year)}</td>
          <td><strong style="color:var(--accent-cyan)">${t.percentage}%</strong></td>
          <td>${esc(t.rank)}</td>
          <td>${esc(t.note)}</td>
          <td>
            <div class="action-btns">
              <button class="btn btn-icon btn-secondary" onclick="Pages.toppers.edit10(${t.id})"><i class="fas fa-pen"></i></button>
              <button class="btn btn-icon btn-danger" onclick="Pages.toppers.remove10(${t.id})"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `).join('');
      document.getElementById('toppersTable').innerHTML = html || '<tr><td colspan="6"><div class="empty-state"><i class="fas fa-trophy"></i><h3>No Class 10 toppers</h3></div></td></tr>';
    } else {
      const html = this.data12.map(t => `
        <tr>
          <td><strong style="color:var(--text-primary)">${esc(t.name)}</strong></td>
          <td>${esc(t.year)}</td>
          <td>${esc(t.stream)}</td>
          <td><strong style="color:var(--accent-cyan)">${t.percentage}%</strong></td>
          <td>${esc(t.achievement)}</td>
          <td>
            <div class="action-btns">
              <button class="btn btn-icon btn-secondary" onclick="Pages.toppers.edit12(${t.id})"><i class="fas fa-pen"></i></button>
              <button class="btn btn-icon btn-danger" onclick="Pages.toppers.remove12(${t.id})"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `).join('');
      document.getElementById('toppersTable').innerHTML = html || '<tr><td colspan="6"><div class="empty-state"><i class="fas fa-trophy"></i><h3>No Class 12 toppers</h3></div></td></tr>';
    }
  },
  openAdd() {
    document.getElementById('topperForm').reset();
    document.getElementById('topperId').value = '';
    document.getElementById('topperClass').value = this.activeTab;
    document.getElementById('topperModalTitle').textContent = `Add ${this.activeTab === 'class10' ? 'Class 10' : 'Class 12'} Topper`;
    const streamGroup = document.getElementById('topperStreamGroup');
    const achieveGroup = document.getElementById('topperAchievementGroup');
    const noteGroup = document.getElementById('topperNoteGroup');
    const rankGroup = document.getElementById('topperRankGroup');
    if (this.activeTab === 'class12') {
      streamGroup.style.display = ''; achieveGroup.style.display = '';
      noteGroup.style.display = 'none'; rankGroup.style.display = 'none';
    } else {
      streamGroup.style.display = 'none'; achieveGroup.style.display = 'none';
      noteGroup.style.display = ''; rankGroup.style.display = '';
    }
    Modal.show('topperModal');
  },
  edit10(id) {
    const t = this.data10.find(x => x.id === id);
    if (!t) return;
    document.getElementById('topperId').value = t.id;
    document.getElementById('topperClass').value = 'class10';
    document.getElementById('topperName').value = t.name;
    document.getElementById('topperYear').value = t.year;
    document.getElementById('topperPercentage').value = t.percentage;
    document.getElementById('topperRank').value = t.rank;
    document.getElementById('topperNote').value = t.note || '';
    document.getElementById('topperStreamGroup').style.display = 'none';
    document.getElementById('topperAchievementGroup').style.display = 'none';
    document.getElementById('topperNoteGroup').style.display = '';
    document.getElementById('topperRankGroup').style.display = '';
    document.getElementById('topperModalTitle').textContent = 'Edit Class 10 Topper';
    Modal.show('topperModal');
  },
  edit12(id) {
    const t = this.data12.find(x => x.id === id);
    if (!t) return;
    document.getElementById('topperId').value = t.id;
    document.getElementById('topperClass').value = 'class12';
    document.getElementById('topperName').value = t.name;
    document.getElementById('topperYear').value = t.year;
    document.getElementById('topperPercentage').value = t.percentage;
    document.getElementById('topperStream').value = t.stream || '';
    document.getElementById('topperAchievement').value = t.achievement || '';
    document.getElementById('topperStreamGroup').style.display = '';
    document.getElementById('topperAchievementGroup').style.display = '';
    document.getElementById('topperNoteGroup').style.display = 'none';
    document.getElementById('topperRankGroup').style.display = 'none';
    document.getElementById('topperModalTitle').textContent = 'Edit Class 12 Topper';
    Modal.show('topperModal');
  },
  async save() {
    const id = document.getElementById('topperId').value;
    const cls = document.getElementById('topperClass').value;
    const name = document.getElementById('topperName').value;
    const year = document.getElementById('topperYear').value;
    const percentage = parseFloat(document.getElementById('topperPercentage').value);

    if (!name || !year || isNaN(percentage)) { Toast.warning('Please fill all required fields'); return; }

    if (cls === 'class10') {
      const body = { name, year, percentage, rank: document.getElementById('topperRank').value, note: document.getElementById('topperNote').value };
      if (id) { await api.put(`/api/toppers/class10/${id}`, body); Toast.success('Topper updated'); }
      else { await api.post('/api/toppers/class10', body); Toast.success('Topper added'); }
    } else {
      const body = { name, year, percentage, stream: document.getElementById('topperStream').value, achievement: document.getElementById('topperAchievement').value };
      if (id) { await api.put(`/api/toppers/class12/${id}`, body); Toast.success('Topper updated'); }
      else { await api.post('/api/toppers/class12', body); Toast.success('Topper added'); }
    }
    Modal.hide('topperModal');
    this.load();
  },
  remove10(id) {
    confirmAction('Delete this topper?', async () => {
      await api.delete(`/api/toppers/class10/${id}`);
      Toast.success('Topper deleted');
      this.load();
    });
  },
  remove12(id) {
    confirmAction('Delete this topper?', async () => {
      await api.delete(`/api/toppers/class12/${id}`);
      Toast.success('Topper deleted');
      this.load();
    });
  }
};

/* ── Faculty ────────────────────────────────────────────── */
Pages.faculty = {
  data: [],
  async load() {
    try {
      this.data = await api.get('/api/faculty');
      this.render();
    } catch (e) { console.error(e); }
  },
  render() {
    const html = this.data.map(f => `
      <tr>
        <td>
          <div style="display:flex;align-items:center;gap:12px">
            <div style="width:36px;height:36px;border-radius:10px;background:linear-gradient(135deg,#6400ff,#00d4ff);display:flex;align-items:center;justify-content:center;color:white;font-weight:700;font-size:13px;flex-shrink:0">
              ${esc(f.name.charAt(0))}
            </div>
            <div>
              <strong style="color:var(--text-primary)">${esc(f.name)}</strong>
              <div style="font-size:11px;color:var(--text-muted)">${esc(f.designation)}</div>
            </div>
          </div>
        </td>
        <td>${esc(f.department)}</td>
        <td>${esc(f.qualification)}</td>
        <td>${f.featured ? '<span class="badge-status badge-enrolled">Featured</span>' : '<span style="color:var(--text-muted)">—</span>'}</td>
        <td>
          <div class="action-btns">
            <button class="btn btn-icon btn-secondary" onclick="Pages.faculty.edit(${f.id})"><i class="fas fa-pen"></i></button>
            <button class="btn btn-icon btn-danger" onclick="Pages.faculty.remove(${f.id})"><i class="fas fa-trash"></i></button>
          </div>
        </td>
      </tr>
    `).join('');
    document.getElementById('facultyTable').innerHTML = html || '<tr><td colspan="5"><div class="empty-state"><i class="fas fa-users"></i><h3>No faculty added</h3></div></td></tr>';
  },
  openAdd() {
    document.getElementById('facForm').reset();
    document.getElementById('facId').value = '';
    document.getElementById('facModalTitle').textContent = 'Add Faculty Member';
    Modal.show('facModal');
  },
  edit(id) {
    const f = this.data.find(x => x.id === id);
    if (!f) return;
    document.getElementById('facId').value = f.id;
    document.getElementById('facName').value = f.name;
    document.getElementById('facDesignation').value = f.designation;
    document.getElementById('facQualification').value = f.qualification;
    document.getElementById('facDepartment').value = f.department;
    document.getElementById('facDescription').value = f.description;
    document.getElementById('facFeatured').checked = !!f.featured;
    document.getElementById('facModalTitle').textContent = 'Edit Faculty Member';
    Modal.show('facModal');
  },
  async save() {
    const id = document.getElementById('facId').value;
    const body = {
      name: document.getElementById('facName').value,
      designation: document.getElementById('facDesignation').value,
      qualification: document.getElementById('facQualification').value,
      department: document.getElementById('facDepartment').value,
      description: document.getElementById('facDescription').value,
      featured: document.getElementById('facFeatured').checked
    };
    if (!body.name || !body.designation) { Toast.warning('Name and designation are required'); return; }
    if (id) { await api.put(`/api/faculty/${id}`, body); Toast.success('Faculty updated'); }
    else { await api.post('/api/faculty', body); Toast.success('Faculty added'); }
    Modal.hide('facModal');
    this.load();
  },
  remove(id) {
    confirmAction('Delete this faculty member?', async () => {
      await api.delete(`/api/faculty/${id}`);
      Toast.success('Faculty deleted');
      this.load();
    });
  }
};

/* ── Gallery ────────────────────────────────────────────── */
/* ── Gallery Factory & Helper ───────────────────────────── */
function saveActiveGallery() {
  const cat = document.getElementById('galCategory').value;
  if (cat === 'campus') {
    Pages['campus-gallery'].save();
  } else {
    Pages['event-gallery'].save();
  }
}

function createGalleryPage(category, tableId, searchId, paginationId) {
  return {
    data: [],
    searchQuery: '',
    currentPage: 1,
    pageSize: 10,
    async load() {
      try {
        const allImages = await api.get('/api/gallery');
        this.data = allImages.filter(g => g.category === category);
        this.render();
      } catch (e) { console.error(e); }
    },
    render() {
      const tbody = document.getElementById(tableId);
      const searchInput = document.getElementById(searchId);
      if (!tbody) return;

      if (searchInput && !searchInput.dataset.bound) {
        searchInput.dataset.bound = 'true';
        searchInput.addEventListener('input', (e) => {
          this.searchQuery = e.target.value.toLowerCase();
          this.currentPage = 1;
          this.render();
        });
      }

      const filtered = this.data.filter(g => {
        const title = (g.title || '').toLowerCase();
        const desc = (g.description || '').toLowerCase();
        return title.includes(this.searchQuery) || desc.includes(this.searchQuery);
      });

      const totalItems = filtered.length;
      const totalPages = Math.ceil(totalItems / this.pageSize) || 1;
      if (this.currentPage > totalPages) this.currentPage = totalPages;
      const startIdx = (this.currentPage - 1) * this.pageSize;
      const paginated = filtered.slice(startIdx, startIdx + this.pageSize);

      const html = paginated.map(g => `
        <tr data-id="${g.id}" draggable="true">
          <td class="drag-handle"><i class="fas fa-grip-vertical"></i></td>
          <td>
            <div style="width:60px;height:45px;border-radius:6px;background:var(--bg-input);display:flex;align-items:center;justify-content:center;overflow:hidden;border:1px solid var(--border-subtle)">
              <img src="/${esc(g.src)}" alt="${esc(g.title)}" style="width:100%;height:100%;object-fit:cover" onerror="this.style.display='none';this.parentElement.innerHTML='<i class=\\'fas fa-image\\' style=\\'font-size:16px;color:var(--text-muted)\\'></i>'">
            </div>
          </td>
          <td><strong style="color:var(--text-primary)">${esc(g.title) || 'Untitled'}</strong></td>
          <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(g.description)}">${esc(g.description) || '<span style="color:var(--text-muted);font-style:italic">No description</span>'}</td>
          <td>${formatDate(g.created_at)}</td>
          <td>
            <div class="action-btns">
              <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages['${category === 'campus' ? 'campus-gallery' : 'event-gallery'}'].edit(${g.id})" title="Edit"><i class="fas fa-pen"></i></button>
              <button class="btn btn-icon btn-danger btn-sm" onclick="Pages['${category === 'campus' ? 'campus-gallery' : 'event-gallery'}'].remove(${g.id})" title="Delete"><i class="fas fa-trash"></i></button>
            </div>
          </td>
        </tr>
      `).join('');

      tbody.innerHTML = html || `<tr><td colspan="6"><div class="empty-state"><i class="fas fa-images"></i><h3>No gallery images</h3><p>Upload a new image to get started</p></div></td></tr>`;

      const pagWrapper = document.getElementById(paginationId);
      if (pagWrapper) {
        if (totalItems <= this.pageSize) {
          pagWrapper.style.display = 'none';
        } else {
          pagWrapper.style.display = 'flex';
          pagWrapper.innerHTML = `
            <div class="pagination-info">Showing ${startIdx + 1} - ${Math.min(startIdx + this.pageSize, totalItems)} of ${totalItems} items</div>
            <div class="pagination-btns">
              <button class="pagination-btn" id="${paginationId}-prev" ${this.currentPage === 1 ? 'disabled' : ''}>Previous</button>
              <button class="pagination-btn" id="${paginationId}-next" ${this.currentPage === totalPages ? 'disabled' : ''}>Next</button>
            </div>
          `;
          document.getElementById(`${paginationId}-prev`).onclick = () => {
            this.currentPage--;
            this.render();
          };
          document.getElementById(`${paginationId}-next`).onclick = () => {
            this.currentPage++;
            this.render();
          };
        }
      }

      this.attachDragEvents(tbody);
    },
    attachDragEvents(tbody) {
      const rows = tbody.querySelectorAll('tr[draggable="true"]');
      let dragSourceRow = null;
      const self = this;

      rows.forEach(row => {
        row.addEventListener('dragstart', function(e) {
          const handle = e.target.closest('.drag-handle');
          if (!handle) {
            e.preventDefault();
            return;
          }
          dragSourceRow = this;
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/html', this.outerHTML);
          this.classList.add('dragging');
        });

        row.addEventListener('dragover', function(e) {
          if (e.preventDefault) e.preventDefault();
          e.dataTransfer.dropEffect = 'move';
          
          const bounding = this.getBoundingClientRect();
          const offset = bounding.y + bounding.height / 2;
          if (e.clientY - offset > 0) {
            this.style.borderBottom = '2px solid var(--accent-cyan)';
            this.style.borderTop = '';
          } else {
            this.style.borderTop = '2px solid var(--accent-cyan)';
            this.style.borderBottom = '';
          }
          return false;
        });

        row.addEventListener('dragleave', function() {
          this.style.borderTop = '';
          this.style.borderBottom = '';
        });

        row.addEventListener('drop', async function(e) {
          if (e.stopPropagation) e.stopPropagation();
          this.style.borderTop = '';
          this.style.borderBottom = '';

          if (dragSourceRow && dragSourceRow !== this) {
            const allRows = Array.from(tbody.children);
            const sourceIndex = allRows.indexOf(dragSourceRow);
            const targetIndex = allRows.indexOf(this);

            tbody.removeChild(dragSourceRow);
            if (sourceIndex < targetIndex) {
              tbody.insertBefore(dragSourceRow, this.nextSibling);
            } else {
              tbody.insertBefore(dragSourceRow, this);
            }

            await self.saveNewOrder(tbody);
          }
          return false;
        });

        row.addEventListener('dragend', function() {
          this.classList.remove('dragging');
          Array.from(tbody.children).forEach(r => {
            r.style.borderTop = '';
            r.style.borderBottom = '';
          });
        });
      });
    },
    async saveNewOrder(tbody) {
      const rows = Array.from(tbody.querySelectorAll('tr[data-id]'));
      const order = rows.map((row, index) => ({
        id: parseInt(row.getAttribute('data-id')),
        sort_order: index + 1
      }));

      try {
        await api.put('/api/gallery/reorder/batch', { order });
        Toast.success('Order updated');
        await this.load();
      } catch (err) {
        console.error('Failed to save order:', err);
      }
    },
    openAdd() {
      document.getElementById('galForm').reset();
      document.getElementById('galId').value = '';
      document.getElementById('galCategory').value = category;
      document.getElementById('galModalTitle').textContent = `Add Image to ${category === 'campus' ? 'Campus Life' : 'Events & Activities'}`;
      Modal.show('galModal');
    },
    edit(id) {
      const g = this.data.find(x => x.id === id);
      if (!g) return;
      document.getElementById('galId').value = g.id;
      document.getElementById('galTitle').value = g.title || '';
      document.getElementById('galDescription').value = g.description || '';
      document.getElementById('galCategory').value = g.category;
      document.getElementById('galSrc').value = g.src || '';
      document.getElementById('galModalTitle').textContent = 'Edit Image Details';
      Modal.show('galModal');
    },
    async save() {
      const id = document.getElementById('galId').value;
      const fileInput = document.getElementById('galFile');
      const hasFile = fileInput.files && fileInput.files.length > 0;

      if (hasFile) {
        const formData = new FormData();
        formData.append('image', fileInput.files[0]);
        formData.append('title', document.getElementById('galTitle').value);
        formData.append('description', document.getElementById('galDescription').value);
        formData.append('category', category);

        const url = id ? `/api/gallery/${id}` : '/api/gallery';
        const method = id ? 'PUT' : 'POST';
        try {
          const res = await fetch(url, { method, body: formData });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'Upload failed');
          Toast.success(id ? 'Image updated' : 'Image added');
        } catch (e) { Toast.error(e.message); return; }
      } else {
        const body = {
          title: document.getElementById('galTitle').value,
          description: document.getElementById('galDescription').value,
          category: category,
          src: document.getElementById('galSrc').value
        };
        if (!body.src && !id) { Toast.warning('Please select an image or enter a path'); return; }
        if (id) { await api.put(`/api/gallery/${id}`, body); Toast.success('Image updated'); }
        else { await api.post('/api/gallery', body); Toast.success('Image added'); }
      }
      Modal.hide('galModal');
      this.load();
    },
    remove(id) {
      confirmAction('Delete this gallery image?', async () => {
        await api.delete(`/api/gallery/${id}`);
        Toast.success('Image deleted');
        this.load();
      });
    }
  };
}

Pages['campus-gallery'] = createGalleryPage('campus', 'campusGalleryTable', 'campusGallerySearch', 'campusGalleryPagination');
Pages['event-gallery'] = createGalleryPage('event', 'eventGalleryTable', 'eventGallerySearch', 'eventGalleryPagination');

/* ── Facilities ─────────────────────────────────────────── */
Pages.facilities = {
  data: [],
  async load() {
    try {
      this.data = await api.get('/api/facilities');
      this.render();
    } catch (e) {
      console.error(e);
    }
  },
  render() {
    const grid = document.getElementById('facilitiesGrid');
    if (!grid) return;
    
    const html = this.data.map(f => `
      <div class="facility-admin-card" data-id="${f.id}" draggable="true">
        <span class="facility-status-badge ${f.status === 'active' ? 'active' : 'inactive'}">
          ${f.status === 'active' ? 'Active' : 'Inactive'}
        </span>
        <div class="facility-card-drag-handle">
          <i class="fas fa-grip-vertical"></i> Drag to Reorder
        </div>
        <div class="facility-card-image">
          <img src="/${f.image || 'images/classroom.png'}" alt="${esc(f.title)}" onerror="this.src='/images/classroom.png'">
        </div>
        <div class="facility-card-body">
          <div class="facility-card-icon-title">
            <div class="facility-icon-circle">
              <i class="${f.icon || 'fas fa-building'}"></i>
            </div>
            <h3>${esc(f.title)}</h3>
          </div>
          <p class="facility-desc">${esc(f.description) || '<span style="color:var(--text-muted);font-style:italic">No description</span>'}</p>
          <div class="facility-order-display">Order: <strong>#${f.displayOrder}</strong></div>
        </div>
        <div class="facility-card-actions">
          <div class="reorder-btns">
            <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.facilities.moveUp(${f.id})" title="Move Up"><i class="fas fa-arrow-up"></i></button>
            <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.facilities.moveDown(${f.id})" title="Move Down"><i class="fas fa-arrow-down"></i></button>
          </div>
          <div class="crud-btns">
            <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.facilities.edit(${f.id})" title="Edit"><i class="fas fa-pen"></i></button>
            <button class="btn btn-icon btn-danger btn-sm" onclick="Pages.facilities.remove(${f.id})" title="Delete"><i class="fas fa-trash"></i></button>
          </div>
        </div>
      </div>
    `).join('');
    
    grid.innerHTML = html || `<div class="empty-state" style="grid-column: 1/-1"><i class="fas fa-building"></i><h3>No facilities found</h3><p>Add a new facility to get started</p></div>`;
    
    this.attachDragEvents(grid);
  },
  
  attachDragEvents(grid) {
    const cards = grid.querySelectorAll('.facility-admin-card');
    let dragSourceCard = null;
    const self = this;
    
    cards.forEach(card => {
      card.addEventListener('dragstart', function(e) {
        const handle = e.target.closest('.facility-card-drag-handle');
        if (!handle) {
          e.preventDefault();
          return;
        }
        dragSourceCard = this;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.outerHTML);
        this.classList.add('dragging');
      });
      
      card.addEventListener('dragover', function(e) {
        if (e.preventDefault) e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        
        const bounding = this.getBoundingClientRect();
        const offset = bounding.x + bounding.width / 2;
        if (e.clientX - offset > 0) {
          this.style.borderRight = '3px solid var(--accent-cyan)';
          this.style.borderLeft = '';
        } else {
          this.style.borderLeft = '3px solid var(--accent-cyan)';
          this.style.borderRight = '';
        }
        return false;
      });
      
      card.addEventListener('dragleave', function() {
        this.style.borderLeft = '';
        this.style.borderRight = '';
      });
      
      card.addEventListener('drop', async function(e) {
        if (e.stopPropagation) e.stopPropagation();
        this.style.borderLeft = '';
        this.style.borderRight = '';
        
        if (dragSourceCard && dragSourceCard !== this) {
          const allCards = Array.from(grid.children);
          const sourceIndex = allCards.indexOf(dragSourceCard);
          const targetIndex = allCards.indexOf(this);
          
          grid.removeChild(dragSourceCard);
          if (sourceIndex < targetIndex) {
            grid.insertBefore(dragSourceCard, this.nextSibling);
          } else {
            grid.insertBefore(dragSourceCard, this);
          }
          
          await self.saveDragOrder(grid);
        }
        return false;
      });
      
      card.addEventListener('dragend', function() {
        this.classList.remove('dragging');
        Array.from(grid.children).forEach(c => {
          c.style.borderLeft = '';
          c.style.borderRight = '';
        });
      });
    });
  },
  
  async saveDragOrder(grid) {
    const cards = Array.from(grid.querySelectorAll('.facility-admin-card[data-id]'));
    const order = cards.map((card, index) => ({
      id: parseInt(card.getAttribute('data-id')),
      displayOrder: index + 1
    }));
    
    try {
      await api.put('/api/facilities/reorder/batch', { order });
      Toast.success('Order updated');
      await this.load();
    } catch (err) {
      console.error('Failed to save drag order:', err);
    }
  },
  
  async moveUp(id) {
    const idx = this.data.findIndex(x => x.id === id);
    if (idx <= 0) return;
    
    const current = this.data[idx];
    const prev = this.data[idx - 1];
    
    const currentOrder = current.displayOrder;
    const prevOrder = prev.displayOrder;
    
    current.displayOrder = prevOrder;
    prev.displayOrder = currentOrder;
    
    const order = [
      { id: current.id, displayOrder: current.displayOrder },
      { id: prev.id, displayOrder: prev.displayOrder }
    ];
    
    try {
      await api.put('/api/facilities/reorder/batch', { order });
      Toast.success('Moved up');
      await this.load();
    } catch (e) {
      console.error(e);
    }
  },
  
  async moveDown(id) {
    const idx = this.data.findIndex(x => x.id === id);
    if (idx === -1 || idx >= this.data.length - 1) return;
    
    const current = this.data[idx];
    const next = this.data[idx + 1];
    
    const currentOrder = current.displayOrder;
    const nextOrder = next.displayOrder;
    
    current.displayOrder = nextOrder;
    next.displayOrder = currentOrder;
    
    const order = [
      { id: current.id, displayOrder: current.displayOrder },
      { id: next.id, displayOrder: next.displayOrder }
    ];
    
    try {
      await api.put('/api/facilities/reorder/batch', { order });
      Toast.success('Moved down');
      await this.load();
    } catch (e) {
      console.error(e);
    }
  },
  
  openAdd() {
    document.getElementById('facilForm').reset();
    document.getElementById('facilId').value = '';
    document.getElementById('facilModalTitle').textContent = 'Add Facility';
    Modal.show('facilModal');
  },
  
  edit(id) {
    const f = this.data.find(x => x.id === id);
    if (!f) return;
    
    document.getElementById('facilId').value = f.id;
    document.getElementById('facilTitle').value = f.title;
    document.getElementById('facilStatus').value = f.status;
    document.getElementById('facilIcon').value = f.icon;
    document.getElementById('facilIconSelect').value = f.icon;
    document.getElementById('facilSrc').value = f.image || '';
    document.getElementById('facilDescription').value = f.description;
    
    document.getElementById('facilModalTitle').textContent = 'Edit Facility';
    Modal.show('facilModal');
  },
  
  async save() {
    const id = document.getElementById('facilId').value;
    const title = document.getElementById('facilTitle').value;
    const status = document.getElementById('facilStatus').value;
    const icon = document.getElementById('facilIcon').value;
    const imagePath = document.getElementById('facilSrc').value;
    const description = document.getElementById('facilDescription').value;
    
    if (!title || !icon || !description) {
      Toast.warning('Title, icon and description are required');
      return;
    }
    
    const fileInput = document.getElementById('facilFile');
    const hasFile = fileInput.files && fileInput.files.length > 0;
    
    if (hasFile) {
      const formData = new FormData();
      formData.append('image', fileInput.files[0]);
      formData.append('title', title);
      formData.append('status', status);
      formData.append('icon', icon);
      formData.append('description', description);
      
      const url = id ? `/api/facilities/${id}` : '/api/facilities';
      const method = id ? 'PUT' : 'POST';
      try {
        const res = await fetch(url, { method, body: formData });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Upload failed');
        Toast.success(id ? 'Facility updated' : 'Facility added');
      } catch (e) {
        Toast.error(e.message);
        return;
      }
    } else {
      const body = { title, status, icon, image: imagePath, description };
      if (id) {
        await api.put(`/api/facilities/${id}`, body);
        Toast.success('Facility updated');
      } else {
        await api.post('/api/facilities', body);
        Toast.success('Facility added');
      }
    }
    
    Modal.hide('facilModal');
    this.load();
  },
  
  remove(id) {
    confirmAction('Are you sure you want to delete this facility?', async () => {
      await api.delete(`/api/facilities/${id}`);
      Toast.success('Facility deleted');
      this.load();
    });
  }
};

/* ── Inquiries ──────────────────────────────────────────── */
Pages.inquiries = {
  data: [],
  async load() {
    try {
      this.data = await api.get('/api/inquiries');
      this.render();
    } catch (e) { console.error(e); }
  },
  render() {
    const html = this.data.map(i => `
      <tr>
        <td><strong style="color:var(--text-primary)">${esc(i.student_name)}</strong><div style="font-size:11px;color:var(--text-muted)">${esc(i.parent_name)}</div></td>
        <td>${esc(i.class_applying)}</td>
        <td>${esc(i.phone)}</td>
        <td>${esc(i.email)}</td>
        <td>
          <select class="form-control" style="padding:6px 10px;font-size:11px;max-width:130px;background:var(--bg-input)" onchange="Pages.inquiries.updateStatus(${i.id}, this.value)">
            <option value="new" ${i.status === 'new' ? 'selected' : ''}>New</option>
            <option value="reviewed" ${i.status === 'reviewed' ? 'selected' : ''}>Reviewed</option>
            <option value="contacted" ${i.status === 'contacted' ? 'selected' : ''}>Contacted</option>
            <option value="enrolled" ${i.status === 'enrolled' ? 'selected' : ''}>Enrolled</option>
          </select>
        </td>
        <td>${formatDate(i.created_at)}</td>
        <td>
          <button class="btn btn-icon btn-danger btn-sm" onclick="Pages.inquiries.remove(${i.id})"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
    document.getElementById('inquiriesTable').innerHTML = html || '<tr><td colspan="7"><div class="empty-state"><i class="fas fa-inbox"></i><h3>No inquiries yet</h3><p>Inquiries from the public admission form will appear here</p></div></td></tr>';
  },
  async updateStatus(id, status) {
    await api.put(`/api/inquiries/${id}`, { status });
    Toast.success('Status updated');
  },
  remove(id) {
    confirmAction('Delete this inquiry?', async () => {
      await api.delete(`/api/inquiries/${id}`);
      Toast.success('Inquiry deleted');
      this.load();
    });
  }
};

/* ── Contacts ───────────────────────────────────────────── */
Pages.contacts = {
  data: [],
  async load() {
    try {
      this.data = await api.get('/api/contacts');
      this.render();
    } catch (e) { console.error(e); }
  },
  render() {
    const html = this.data.map(c => `
      <tr>
        <td><strong style="color:var(--text-primary)">${esc(c.name)}</strong></td>
        <td>${esc(c.email)}</td>
        <td>${esc(c.subject)}</td>
        <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${esc(c.message)}">${esc(c.message)}</td>
        <td>
          <select class="form-control" style="padding:6px 10px;font-size:11px;max-width:120px;background:var(--bg-input)" onchange="Pages.contacts.updateStatus(${c.id}, this.value)">
            <option value="new" ${c.status === 'new' ? 'selected' : ''}>New</option>
            <option value="reviewed" ${c.status === 'reviewed' ? 'selected' : ''}>Reviewed</option>
            <option value="resolved" ${c.status === 'resolved' ? 'selected' : ''}>Resolved</option>
          </select>
        </td>
        <td>${formatDate(c.created_at)}</td>
        <td>
          <button class="btn btn-icon btn-danger btn-sm" onclick="Pages.contacts.remove(${c.id})"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `).join('');
    document.getElementById('contactsTable').innerHTML = html || '<tr><td colspan="7"><div class="empty-state"><i class="fas fa-envelope"></i><h3>No messages yet</h3></div></td></tr>';
  },
  async updateStatus(id, status) {
    await api.put(`/api/contacts/${id}`, { status });
    Toast.success('Status updated');
  },
  remove(id) {
    confirmAction('Delete this message?', async () => {
      await api.delete(`/api/contacts/${id}`);
      Toast.success('Message deleted');
      this.load();
    });
  }
};

/* ── Settings ───────────────────────────────────────────── */
Pages.settings = {
  data: {},
  async load() {
    try {
      this.data = await api.get('/api/settings');
      this.populate();
    } catch (e) { console.error(e); }
  },
  populate() {
    const s = this.data.school || {};
    document.getElementById('setSchoolName').value = s.name || '';
    document.getElementById('setShortName').value = s.shortName || '';
    document.getElementById('setTagline').value = s.tagline || '';
    document.getElementById('setEmail').value = s.email || '';
    document.getElementById('setPhone').value = s.phone || '';
    document.getElementById('setWhatsapp').value = s.whatsapp || '';
    document.getElementById('setAddress').value = s.address || '';

    const a = this.data.about || {};
    document.getElementById('setVision').value = a.vision || '';
    document.getElementById('setMission').value = a.mission || '';
    document.getElementById('setPrincipalName').value = a.principalName || '';
    document.getElementById('setPrincipalDesignation').value = a.principalDesignation || '';
    document.getElementById('setPrincipalMessage').value = a.principalMessage || '';
  },
  async saveSchool() {
    const school = {
      name: document.getElementById('setSchoolName').value,
      shortName: document.getElementById('setShortName').value,
      tagline: document.getElementById('setTagline').value,
      email: document.getElementById('setEmail').value,
      phone: document.getElementById('setPhone').value,
      whatsapp: document.getElementById('setWhatsapp').value,
      address: document.getElementById('setAddress').value,
      ...(this.data.school || {})
    };
    // Preserve fields we don't have inputs for
    school.name = document.getElementById('setSchoolName').value;
    school.shortName = document.getElementById('setShortName').value;
    school.tagline = document.getElementById('setTagline').value;
    school.email = document.getElementById('setEmail').value;
    school.phone = document.getElementById('setPhone').value;
    school.whatsapp = document.getElementById('setWhatsapp').value;
    school.address = document.getElementById('setAddress').value;

    await api.put('/api/settings', { school });
    Toast.success('School information saved');
    this.data.school = school;
  },
  async saveAbout() {
    const about = {
      ...(this.data.about || {}),
      vision: document.getElementById('setVision').value,
      mission: document.getElementById('setMission').value,
      principalName: document.getElementById('setPrincipalName').value,
      principalDesignation: document.getElementById('setPrincipalDesignation').value,
      principalMessage: document.getElementById('setPrincipalMessage').value
    };
    await api.put('/api/settings', { about });
    Toast.success('About section saved');
    this.data.about = about;
  },
  async changePassword() {
    const current = document.getElementById('currentPassword').value;
    const newPass = document.getElementById('newPassword').value;
    const confirm = document.getElementById('confirmPassword').value;
    if (!current || !newPass) { Toast.warning('Please fill all password fields'); return; }
    if (newPass !== confirm) { Toast.warning('New passwords do not match'); return; }
    if (newPass.length < 6) { Toast.warning('Password must be at least 6 characters'); return; }

    try {
      await api.put('/api/auth/change-password', { currentPassword: current, newPassword: newPass });
      Toast.success('Password changed successfully');
      document.getElementById('currentPassword').value = '';
      document.getElementById('newPassword').value = '';
      document.getElementById('confirmPassword').value = '';
    } catch (e) { /* handled by api client */ }
  }
};

/* ── Website Statistics ─────────────────────────────────── */
Pages.statistics = {
  data: {},
  activeSubTab: 'hero-counters',
  async load() {
    try {
      this.data = await api.get('/api/statistics');
      this.populate();
    } catch (e) {
      console.error(e);
    }
  },
  
  switchSubTab(tab) {
    this.activeSubTab = tab;
    // Update tab classes
    document.querySelectorAll('.stats-tab').forEach(t => {
      t.classList.remove('active');
      if (t.getAttribute('data-tab') === tab) t.classList.add('active');
    });
    // Update panel visibility
    document.querySelectorAll('.stats-panel').forEach(p => {
      p.classList.remove('active');
    });
    const panel = document.getElementById(`panel-${tab}`);
    if (panel) panel.classList.add('active');
  },
  
  populate() {
    const d = this.data;
    
    // Counters
    document.getElementById('statStudentsValue').value = d.studentsCount?.value || '';
    document.getElementById('statStudentsEnabled').checked = !!d.studentsCount?.enabled;
    document.getElementById('statStudentsAnimate').checked = !!d.studentsCount?.animate;
    
    document.getElementById('statTeachersValue').value = d.teachersCount?.value || '';
    document.getElementById('statTeachersEnabled').checked = !!d.teachersCount?.enabled;
    document.getElementById('statTeachersAnimate').checked = !!d.teachersCount?.animate;
    
    document.getElementById('statYearsValue').value = d.yearsOfExcellence?.value || '';
    document.getElementById('statYearsEnabled').checked = !!d.yearsOfExcellence?.enabled;
    document.getElementById('statYearsAnimate').checked = !!d.yearsOfExcellence?.animate;
    
    document.getElementById('statSuccessValue').value = d.successRate?.value || '';
    document.getElementById('statSuccessEnabled').checked = !!d.successRate?.enabled;
    document.getElementById('statSuccessAnimate').checked = !!d.successRate?.animate;
    
    // About
    document.getElementById('aboutBadgeValue').value = d.aboutYearsBadge || '';
    document.getElementById('aboutBadgeLabel').value = d.aboutBadgeText || '';
    document.getElementById('aboutWelcomeTitle').value = d.aboutTitle || '';
    document.getElementById('aboutWelcomeDesc').value = d.aboutDescription || '';
    
    // Render features list
    this.renderFeatures();
    
    // Buttons
    const btn1 = d.heroButtons?.[0] || {};
    document.getElementById('btn1Text').value = btn1.text || '';
    document.getElementById('btn1Link').value = btn1.link || '';
    document.getElementById('btn1Icon').value = btn1.icon || '';
    document.getElementById('btn1Enabled').checked = btn1.enabled !== false;
    
    const btn2 = d.heroButtons?.[1] || {};
    document.getElementById('btn2Text').value = btn2.text || '';
    document.getElementById('btn2Link').value = btn2.link || '';
    document.getElementById('btn2Icon').value = btn2.icon || '';
    document.getElementById('btn2Enabled').checked = btn2.enabled !== false;
    
    const btn3 = d.heroButtons?.[2] || {};
    document.getElementById('btn3Text').value = btn3.text || '';
    document.getElementById('btn3Icon').value = btn3.icon || '';
    document.getElementById('btn3Enabled').checked = btn3.enabled !== false;
    document.getElementById('btn3CurrentFile').textContent = btn3.pdfPath ? `Current Brochure: ${btn3.pdfPath}` : 'No brochure uploaded yet.';
    
    // Notice Board
    const nb = d.noticeBoard || {};
    document.getElementById('nbHeaderTitle').value = nb.title || '';
    document.getElementById('nbBtnText').value = nb.btnText || '';
    document.getElementById('nbBtnLink').value = nb.btnLink || '';
    
    // Render notices list
    this.renderNoticeItems();
    
    // Counter Animation
    const anim = d.counterAnimation || {};
    document.getElementById('animMode').value = anim.mode || 'animated';
    document.getElementById('animDuration').value = anim.duration || 2000;
    document.getElementById('animSpeed').value = anim.speed || 100;
  },
  
  // Features CRUD handlers
  renderFeatures() {
    const container = document.getElementById('featuresListContainer');
    if (!container) return;
    
    const features = this.data.features || [];
    container.innerHTML = features.map((f, i) => `
      <div class="drag-list-item" data-index="${i}">
        <div class="drag-handle"><i class="fas fa-bars"></i></div>
        <div style="flex:1">
          <input type="text" class="form-control about-feature-input" value="${esc(f)}" onchange="Pages.statistics.updateFeatureText(${i}, this.value)">
        </div>
        <div class="reorder-btns">
          <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.statistics.moveFeatureUp(${i})" title="Move Up"><i class="fas fa-arrow-up"></i></button>
          <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.statistics.moveFeatureDown(${i})" title="Move Down"><i class="fas fa-arrow-down"></i></button>
        </div>
        <button class="btn btn-icon btn-danger btn-sm" onclick="Pages.statistics.deleteFeature(${i})"><i class="fas fa-trash"></i></button>
      </div>
    `).join('');
    
    if (features.length === 0) {
      container.innerHTML = `<div style="text-align:center;padding:16px;color:var(--text-muted)">No features added. Click "Add Feature" to create one.</div>`;
    }
  },
  
  updateFeatureText(index, value) {
    if (this.data.features && this.data.features[index] !== undefined) {
      this.data.features[index] = value;
    }
  },
  
  addFeature() {
    if (!this.data.features) this.data.features = [];
    this.data.features.push('New Feature Item');
    this.renderFeatures();
  },
  
  deleteFeature(index) {
    if (this.data.features) {
      this.data.features.splice(index, 1);
      this.renderFeatures();
    }
  },
  
  moveFeatureUp(index) {
    if (index <= 0 || !this.data.features) return;
    const temp = this.data.features[index];
    this.data.features[index] = this.data.features[index - 1];
    this.data.features[index - 1] = temp;
    this.renderFeatures();
  },
  
  moveFeatureDown(index) {
    if (!this.data.features || index >= this.data.features.length - 1) return;
    const temp = this.data.features[index];
    this.data.features[index] = this.data.features[index + 1];
    this.data.features[index + 1] = temp;
    this.renderFeatures();
  },
  
  // Notice board items list CRUD handlers
  renderNoticeItems() {
    const container = document.getElementById('noticesListContainer');
    if (!container) return;
    
    const items = this.data.noticeBoard?.items || [];
    container.innerHTML = items.map((n, i) => `
      <div class="drag-list-item" data-index="${i}">
        <div class="drag-handle" style="display:flex;align-items:center"><i class="fas fa-bars"></i></div>
        <div style="flex:1; display:flex; gap:12px">
          <input type="text" class="form-control notice-item-date-input" placeholder="e.g. July 5, 2026" value="${esc(n.date)}" style="max-width:180px" onchange="Pages.statistics.updateNoticeField(${i}, 'date', this.value)">
          <input type="text" class="form-control notice-item-title-input" placeholder="Notice Title" value="${esc(n.title)}" style="flex:1" onchange="Pages.statistics.updateNoticeField(${i}, 'title', this.value)">
        </div>
        <div style="display:flex; align-items:center; gap:8px">
          <label class="form-check" style="margin-bottom:0">
            <input type="checkbox" ${n.pinned ? 'checked' : ''} onchange="Pages.statistics.updateNoticeField(${i}, 'pinned', this.checked)">
            <span>Pinned</span>
          </label>
        </div>
        <div class="reorder-btns">
          <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.statistics.moveNoticeUp(${i})" title="Move Up"><i class="fas fa-arrow-up"></i></button>
          <button class="btn btn-icon btn-secondary btn-sm" onclick="Pages.statistics.moveNoticeDown(${i})" title="Move Down"><i class="fas fa-arrow-down"></i></button>
        </div>
        <button class="btn btn-icon btn-danger btn-sm" onclick="Pages.statistics.deleteNoticeItem(${i})"><i class="fas fa-trash"></i></button>
      </div>
    `).join('');
    
    if (items.length === 0) {
      container.innerHTML = `<div style="text-align:center;padding:16px;color:var(--text-muted)">No notices added. Click "Add Notice" to create one.</div>`;
    }
  },
  
  updateNoticeField(index, field, value) {
    if (!this.data.noticeBoard) this.data.noticeBoard = {};
    if (!this.data.noticeBoard.items) this.data.noticeBoard.items = [];
    if (this.data.noticeBoard.items[index]) {
      this.data.noticeBoard.items[index][field] = value;
    }
  },
  
  addNoticeItem() {
    if (!this.data.noticeBoard) this.data.noticeBoard = {};
    if (!this.data.noticeBoard.items) this.data.noticeBoard.items = [];
    
    const today = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    this.data.noticeBoard.items.push({ date: today, title: 'New Chalkboard Notice', pinned: false });
    this.renderNoticeItems();
  },
  
  deleteNoticeItem(index) {
    if (this.data.noticeBoard?.items) {
      this.data.noticeBoard.items.splice(index, 1);
      this.renderNoticeItems();
    }
  },
  
  moveNoticeUp(index) {
    const items = this.data.noticeBoard?.items;
    if (index <= 0 || !items) return;
    const temp = items[index];
    items[index] = items[index - 1];
    items[index - 1] = temp;
    this.renderNoticeItems();
  },
  
  moveNoticeDown(index) {
    const items = this.data.noticeBoard?.items;
    if (!items || index >= items.length - 1) return;
    const temp = items[index];
    items[index] = items[index + 1];
    items[index + 1] = temp;
    this.renderNoticeItems();
  },
  
  // Save all changes
  async saveAll() {
    const formData = new FormData();
    
    // Compile Hero Counters
    const studentsCount = {
      value: document.getElementById('statStudentsValue').value,
      enabled: document.getElementById('statStudentsEnabled').checked,
      animate: document.getElementById('statStudentsAnimate').checked
    };
    const teachersCount = {
      value: document.getElementById('statTeachersValue').value,
      enabled: document.getElementById('statTeachersEnabled').checked,
      animate: document.getElementById('statTeachersAnimate').checked
    };
    const yearsOfExcellence = {
      value: document.getElementById('statYearsValue').value,
      enabled: document.getElementById('statYearsEnabled').checked,
      animate: document.getElementById('statYearsAnimate').checked
    };
    const successRate = {
      value: document.getElementById('statSuccessValue').value,
      enabled: document.getElementById('statSuccessEnabled').checked,
      animate: document.getElementById('statSuccessAnimate').checked
    };
    
    formData.append('studentsCount', JSON.stringify(studentsCount));
    formData.append('teachersCount', JSON.stringify(teachersCount));
    formData.append('yearsOfExcellence', JSON.stringify(yearsOfExcellence));
    formData.append('successRate', JSON.stringify(successRate));
    
    // About details
    formData.append('aboutYearsBadge', document.getElementById('aboutBadgeValue').value);
    formData.append('aboutBadgeText', document.getElementById('aboutBadgeLabel').value);
    formData.append('aboutTitle', document.getElementById('aboutWelcomeTitle').value);
    formData.append('aboutDescription', document.getElementById('aboutWelcomeDesc').value);
    
    // Features array
    formData.append('features', JSON.stringify(this.data.features || []));
    
    // Hero Buttons
    const brochureFile = document.getElementById('btn3File').files[0];
    if (brochureFile) {
      formData.append('brochure', brochureFile);
    }
    
    const heroButtons = [
      {
        text: document.getElementById('btn1Text').value,
        link: document.getElementById('btn1Link').value,
        icon: document.getElementById('btn1Icon').value,
        enabled: document.getElementById('btn1Enabled').checked
      },
      {
        text: document.getElementById('btn2Text').value,
        link: document.getElementById('btn2Link').value,
        icon: document.getElementById('btn2Icon').value,
        enabled: document.getElementById('btn2Enabled').checked
      },
      {
        text: document.getElementById('btn3Text').value,
        icon: document.getElementById('btn3Icon').value,
        enabled: document.getElementById('btn3Enabled').checked,
        pdfPath: this.data.heroButtons?.[2]?.pdfPath || '',
        link: this.data.heroButtons?.[2]?.link || '#'
      }
    ];
    formData.append('heroButtons', JSON.stringify(heroButtons));
    
    // Notice board
    const noticeBoard = {
      title: document.getElementById('nbHeaderTitle').value,
      btnText: document.getElementById('nbBtnText').value,
      btnLink: document.getElementById('nbBtnLink').value,
      items: this.data.noticeBoard?.items || []
    };
    formData.append('noticeBoard', JSON.stringify(noticeBoard));
    
    // Animation settings
    const counterAnimation = {
      mode: document.getElementById('animMode').value,
      duration: parseInt(document.getElementById('animDuration').value, 10) || 2000,
      speed: parseInt(document.getElementById('animSpeed').value, 10) || 100
    };
    formData.append('counterAnimation', JSON.stringify(counterAnimation));
    
    try {
      const res = await fetch('/api/statistics', {
        method: 'PUT',
        body: formData
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save statistics');
      
      Toast.success('Website statistics saved successfully');
      
      // Reset file input
      document.getElementById('btn3File').value = '';
      
      this.load();
    } catch (e) {
      Toast.error(e.message);
    }
  }
};

/* ── Logout ─────────────────────────────────────────────── */
async function logout() {
  await api.post('/api/auth/logout');
  window.location.href = '/admin/login.html';
}

/* ── Mobile Sidebar ─────────────────────────────────────── */
function toggleSidebar() {
  document.querySelector('.sidebar').classList.toggle('open');
  document.querySelector('.sidebar-overlay').classList.toggle('show');
}

/* ── Init ───────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', async () => {
  Toast.init();

  // Check auth
  try {
    const data = await api.get('/api/auth/me');
    if (data && data.admin) {
      const nameEl = document.getElementById('adminName');
      if (nameEl) nameEl.textContent = data.admin.name || 'Admin';
    }
  } catch {
    window.location.href = '/admin/login.html';
    return;
  }

  // Sidebar overlay click
  document.querySelector('.sidebar-overlay')?.addEventListener('click', toggleSidebar);

  Router.init();
});
