/* ═══════════════════════════════════════
   Marina Correa — Admin Panel
   js/admin.js
═══════════════════════════════════════ */

/* ── ESTADO ── */
let state = {
  projects:    [],
  activeType:  'all',   // 'all' | 'video' | 'photo'
  query:       '',
  editId:      null,
  deleteId:    null,
};

/* ── INICIALIZACIÓN ── */
(function init() {
  state.projects = mcLoad();
  renderStats();
  renderGrid();
  bindNav();
  bindFilters();
  bindSearch();
  bindModal();
  bindDeleteModal();
  document.getElementById('btnAdd').addEventListener('click', () => openModal(null));
})();

/* ── STATS ── */
function renderStats() {
  const ps = state.projects;
  const videos  = ps.filter(p => p.type === 'video').length;
  const photos  = ps.filter(p => p.type === 'photo').length;
  const visible = ps.filter(p => p.visible).length;
  const hidden  = ps.filter(p => !p.visible).length;

  document.getElementById('astats').innerHTML = [
    stat(ps.length, 'Total'),
    stat(videos,    'Videos'),
    stat(photos,    'Fotos'),
    stat(visible,   'Visibles'),
    stat(hidden,    'Ocultos'),
  ].join('');
}

function stat(n, label) {
  return `<div class="astat-card">
    <span class="astat-num">${n}</span>
    <span class="astat-label">${label}</span>
  </div>`;
}

/* ── GRID ── */
function renderGrid() {
  let ps = state.projects;

  if (state.activeType !== 'all')
    ps = ps.filter(p => p.type === state.activeType);

  if (state.query)
    ps = ps.filter(p =>
      p.title.toLowerCase().includes(state.query) ||
      (p.meta || '').toLowerCase().includes(state.query) ||
      p.category.toLowerCase().includes(state.query)
    );

  ps = [...ps].sort((a, b) => a.order - b.order || a.createdAt - b.createdAt);

  const grid  = document.getElementById('agrid');
  const empty = document.getElementById('aempty');

  if (!ps.length) {
    grid.innerHTML = '';
    empty.style.display = '';
    return;
  }
  empty.style.display = 'none';
  grid.innerHTML = ps.map(cardHTML).join('');

  /* eventos de los cards */
  grid.querySelectorAll('.avis-toggle input').forEach(chk => {
    chk.addEventListener('change', () => toggleVisibility(chk.dataset.id, chk.checked));
  });
  grid.querySelectorAll('.aicon-btn.edit').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.id));
  });
  grid.querySelectorAll('.aicon-btn.dup').forEach(btn => {
    btn.addEventListener('click', () => duplicateProject(btn.dataset.id));
  });
  grid.querySelectorAll('.aicon-btn.del').forEach(btn => {
    btn.addEventListener('click', () => openDeleteModal(btn.dataset.id));
  });
}

function cardHTML(p) {
  const isVideo = p.type === 'video';
  const catClass = `cat-${p.category}`;
  const typeBadge = isVideo
    ? `<span class="aproj-badge type-video">Video</span>`
    : `<span class="aproj-badge type-photo">Foto</span>`;
  const featBadge = p.featured ? `<span class="aproj-badge featured">Destacado</span>` : '';
  const hidBadge  = !p.visible ? `<span class="aproj-badge hidden">Oculto</span>` : '';
  const thumbImg  = p.imageData
    ? `<img src="${mcEsc(p.imageData)}" alt="${mcEsc(p.title)}">`
    : `<div class="aproj-thumb-icon">${isVideo ? playIcon() : cameraIcon()}</div>`;

  return `
  <div class="aproj-card ${!p.visible ? 'is-hidden' : ''}" data-id="${p.id}">
    <div class="aproj-thumb ${catClass}">
      ${thumbImg}
      <div class="aproj-badges">${typeBadge}${featBadge}${hidBadge}</div>
    </div>
    <div class="aproj-body">
      <div class="aproj-title">${mcEsc(p.title)}</div>
      <div class="aproj-meta">${mcEsc(p.category)}${p.duration ? ' · ' + mcEsc(p.duration) : ''}</div>
    </div>
    <div class="aproj-footer">
      <label class="avis-toggle" title="${p.visible ? 'Visible' : 'Oculto'}">
        <input type="checkbox" data-id="${p.id}" ${p.visible ? 'checked' : ''}>
        <span class="avis-slider"></span>
        <span>${p.visible ? 'Visible' : 'Oculto'}</span>
      </label>
      <div class="aproj-actions">
        <button class="aicon-btn edit" data-id="${p.id}" title="Editar">${editIcon()}</button>
        <button class="aicon-btn dup"  data-id="${p.id}" title="Duplicar">${dupIcon()}</button>
        <button class="aicon-btn del"  data-id="${p.id}" title="Eliminar">${delIcon()}</button>
      </div>
    </div>
  </div>`;
}

/* ── CRUD ── */
function toggleVisibility(id, visible) {
  const idx = state.projects.findIndex(p => p.id === id);
  if (idx === -1) return;
  state.projects[idx].visible = visible;
  mcSave(state.projects);
  renderStats();
  renderGrid();
  toast(visible ? 'Proyecto visible en el portfolio' : 'Proyecto ocultado del portfolio');
}

function duplicateProject(id) {
  const src = state.projects.find(p => p.id === id);
  if (!src) return;
  const copy = {
    ...src,
    id:        mcGenId(),
    title:     src.title + ' (copia)',
    featured:  false,
    order:     state.projects.length,
    createdAt: Date.now(),
  };
  state.projects.push(copy);
  mcSave(state.projects);
  renderStats();
  renderGrid();
  toast('Proyecto duplicado ✓', 'success');
}

function deleteProject(id) {
  state.projects = state.projects.filter(p => p.id !== id);
  mcSave(state.projects);
  renderStats();
  renderGrid();
  toast('Proyecto eliminado');
}

function saveProject(data) {
  if (data.id) {
    /* editar */
    const idx = state.projects.findIndex(p => p.id === data.id);
    if (idx !== -1) state.projects[idx] = { ...state.projects[idx], ...data, updatedAt: Date.now() };
  } else {
    /* nuevo */
    data.id        = mcGenId();
    data.order     = state.projects.length;
    data.createdAt = Date.now();
    if (data.featured) {
      /* solo un destacado a la vez */
      state.projects.forEach(p => { if (p.type === 'video') p.featured = false; });
    }
    state.projects.push(data);
  }
  if (data.featured) {
    /* asegurar unicidad del destacado */
    state.projects.forEach(p => { if (p.id !== data.id && p.type === 'video') p.featured = false; });
  }
  mcSave(state.projects);
  renderStats();
  renderGrid();
  toast(data.id ? 'Cambios guardados ✓' : 'Proyecto creado ✓', 'success');
}

/* ── MODAL ADD/EDIT ── */
function openModal(id) {
  state.editId = id || null;
  const modal = document.getElementById('projectModal');
  const form  = document.getElementById('projectForm');
  const title = document.getElementById('modalTitle');

  form.reset();
  document.getElementById('fId').value = '';
  document.getElementById('fVisible').checked = true;
  document.getElementById('fFeatured').checked = false;

  if (id) {
    const p = state.projects.find(p => p.id === id);
    if (!p) return;
    title.textContent                             = 'Editar proyecto';
    document.getElementById('fId').value         = p.id;
    document.getElementById('fType').value       = p.type;
    document.getElementById('fCategory').value   = p.category;
    document.getElementById('fTitle').value      = p.title;
    document.getElementById('fMeta').value       = p.meta || '';
    document.getElementById('fDuration').value   = p.duration || '';
    document.getElementById('fLink').value       = p.link || '';
    document.getElementById('fFeatured').checked = !!p.featured;
    document.getElementById('fVisible').checked  = p.visible !== false;
  } else {
    title.textContent = 'Nuevo proyecto';
  }

  updateFormFields();
  modal.classList.add('open');
  setTimeout(() => document.getElementById('fTitle').focus(), 100);
}

function closeModal() {
  document.getElementById('projectModal').classList.remove('open');
  document.getElementById('fTitle').classList.remove('error');
}

function updateFormFields() {
  const type = document.getElementById('fType').value;
  const isVideo = type === 'video';
  document.getElementById('grpVideoFields').style.display = isVideo ? '' : 'none';
  document.getElementById('grpFeatured').style.display    = isVideo ? '' : 'none';

  /* sync category options */
  const catSel = document.getElementById('fCategory');
  const videoOpts  = ['reel','youtube','campana','educativo'];
  const photoOpts  = ['fotografia'];
  const opts = isVideo ? videoOpts : photoOpts;
  Array.from(catSel.options).forEach(o => {
    o.hidden = !opts.includes(o.value);
  });
  if (!opts.includes(catSel.value)) catSel.value = opts[0];
}

function bindModal() {
  document.getElementById('fType').addEventListener('change', updateFormFields);
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('cancelForm').addEventListener('click', closeModal);
  document.getElementById('projectModal').addEventListener('click', e => {
    if (e.target === document.getElementById('projectModal')) closeModal();
  });
  document.getElementById('projectForm').addEventListener('submit', e => {
    e.preventDefault();
    const titleVal = document.getElementById('fTitle').value.trim();
    if (!titleVal) {
      document.getElementById('fTitle').classList.add('error');
      document.getElementById('fTitle').focus();
      return;
    }
    document.getElementById('fTitle').classList.remove('error');

    const data = {
      id:       document.getElementById('fId').value || null,
      type:     document.getElementById('fType').value,
      category: document.getElementById('fCategory').value,
      title:    titleVal,
      meta:     document.getElementById('fMeta').value.trim(),
      duration: document.getElementById('fDuration').value.trim(),
      link:     document.getElementById('fLink').value.trim(),
      featured: document.getElementById('fFeatured').checked,
      visible:  document.getElementById('fVisible').checked,
    };

    saveProject(data);
    closeModal();
  });
}

/* ── MODAL DELETE ── */
function openDeleteModal(id) {
  state.deleteId = id;
  document.getElementById('deleteModal').classList.add('open');
}

function closeDeleteModal() {
  document.getElementById('deleteModal').classList.remove('open');
  state.deleteId = null;
}

function bindDeleteModal() {
  document.getElementById('deleteModalClose').addEventListener('click', closeDeleteModal);
  document.getElementById('cancelDelete').addEventListener('click', closeDeleteModal);
  document.getElementById('confirmDelete').addEventListener('click', () => {
    if (state.deleteId) deleteProject(state.deleteId);
    closeDeleteModal();
  });
  document.getElementById('deleteModal').addEventListener('click', e => {
    if (e.target === document.getElementById('deleteModal')) closeDeleteModal();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeModal();
      closeDeleteModal();
    }
  });
}

/* ── FILTROS Y BÚSQUEDA ── */
function bindFilters() {
  document.getElementById('afilters').addEventListener('click', e => {
    const btn = e.target.closest('.afbtn');
    if (!btn) return;
    document.querySelectorAll('.afbtn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.activeType = btn.dataset.type;
    renderGrid();
  });
}

function bindSearch() {
  document.getElementById('asearch').addEventListener('input', e => {
    state.query = e.target.value.trim().toLowerCase();
    renderGrid();
  });
}

/* ── NAV ── */
function bindNav() {
  /* acceso rápido al admin desde el portfolio (guardado en localStorage) */
  localStorage.setItem('mc_admin_visited', '1');
}

/* ── TOAST ── */
let _toastTimer;
function toast(msg, type = '') {
  const el = document.getElementById('atoast');
  el.textContent = msg;
  el.className = 'atoast show' + (type ? ' ' + type : '');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

/* ── SVG ICONS ── */
function playIcon() {
  return `<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor" stroke="none"/></svg>`;
}
function cameraIcon() {
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>`;
}
function editIcon() {
  return `<svg viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`;
}
function dupIcon() {
  return `<svg viewBox="0 0 24 24"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
}
function delIcon() {
  return `<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
}
