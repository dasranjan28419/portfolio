(() => {
  'use strict';
  const base = new URL(document.currentScript.dataset.base, location.href);
  const url = path => new URL(path, base).href;
  const button = document.querySelector('.theme-toggle');
  const syncTheme = () => {
    const night = document.documentElement.dataset.theme === 'night';
    button.innerHTML = `${night ? 'Day' : 'Night'} <span aria-hidden="true">◐</span>`;
    button.setAttribute('aria-pressed', String(night));
    button.setAttribute('aria-label', `Switch to ${night ? 'Day' : 'Night'} mode`);
  };
  syncTheme();
  button.addEventListener('click', () => {
    document.documentElement.dataset.theme = document.documentElement.dataset.theme === 'night' ? 'day' : 'night';
    try { localStorage.setItem('ranjan-theme', document.documentElement.dataset.theme); } catch { /* Optional preference. */ }
    syncTheme();
  });
  const menu = document.querySelector('.menu-toggle');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    document.querySelector('#main-menu').classList.toggle('is-open', open);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { menu.click(); menu.focus(); }
  });
  const checks = new Map();
  const exists = path => {
    if (!checks.has(path)) checks.set(path, new Promise(resolve => {
      const img = new Image();
      img.onload = () => resolve(true); img.onerror = () => resolve(false); img.src = url(path);
    }));
    return checks.get(path);
  };
  document.querySelectorAll('[data-slot]').forEach(async slot => {
    if (!await exists(slot.dataset.slot)) return;
    const img = document.createElement('img');
    img.src = url(slot.dataset.slot); img.alt = slot.dataset.alt; img.loading = 'lazy'; img.decoding = 'async';
    slot.prepend(img); slot.hidden = false;
  });
  function tile(project) {
    const a = document.createElement('a'); a.className = 'project-tile';
    a.href = url(`projects/${project.slug}/`); a.dataset.category = project.category;
    const img = document.createElement('img'); img.src = url(project.cover); img.alt = project.title; img.loading = 'lazy'; img.decoding = 'async';
    const label = document.createElement('div'); label.className = 'tile-label';
    const title = document.createElement('h3'); title.textContent = project.title;
    const category = document.createElement('span'); category.textContent = project.category;
    label.append(title, category); a.append(img, label); return a;
  }
  let active = [], filter = 'All';
  const allowed = ['All', 'Industry', 'Research', 'Teaching & Tools'];
  const requested = new URL(location.href).searchParams.get('filter');
  if (allowed.includes(requested)) filter = requested;
  function filterTiles() {
    document.querySelectorAll('[data-projects="index"] .project-tile').forEach(el => { el.hidden = filter !== 'All' && el.dataset.category !== filter; });
    document.querySelectorAll('[data-filter]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.filter === filter)));
  }
  document.querySelectorAll('[data-filter]').forEach(el => el.addEventListener('click', () => {
    filter = el.dataset.filter; const current = new URL(location.href);
    if (filter === 'All') current.searchParams.delete('filter'); else current.searchParams.set('filter', filter);
    history.pushState({}, '', current); filterTiles();
  }));
  addEventListener('popstate', () => { const query = new URL(location.href).searchParams.get('filter'); filter = allowed.includes(query) ? query : 'All'; filterTiles(); });
  filterTiles();
  async function loadProjects() {
    const response = await fetch(url('assets/projects.json'));
    if (!response.ok) return;
    const projects = await response.json();
    const availability = await Promise.all(projects.map(p => p.parked ? exists(p.cover) : true));
    active = projects.filter((p, i) => availability[i]);
    document.querySelectorAll('[data-projects]').forEach(container => {
      let items = active;
      if (container.dataset.projects === 'home') items = active.filter(p => !p.parked || ['paint-dispenser','microreactor'].includes(p.slug)).slice(0, 6);
      if (container.dataset.projects === 'other') items = active.filter(p => p.slug !== container.dataset.exclude).slice(0, 4);
      const grid = document.createElement('div'); grid.className = 'project-grid'; grid.append(...items.map(tile)); container.replaceChildren(grid);
    });
    document.querySelectorAll('.slot-link').forEach(el => { el.hidden = !active.some(p => p.slug === 'paint-dispenser'); });
    const detail = document.querySelector('[data-project]');
    if (detail) {
      const index = active.findIndex(p => p.slug === detail.dataset.project);
      if (index >= 0) {
        detail.hidden = false;
        const nav = detail.querySelector('.project-pagination');
        if (active.length > 1) {
          for (const [offset, label] of [[-1,'← Previous'],[1,'Next →']]) {
            const p = active[(index + offset + active.length) % active.length];
            const a = document.createElement('a'); a.href = url(`projects/${p.slug}/`); a.textContent = `${label} · ${p.title}`; nav.append(a);
          }
        }
      } else {
        const p = document.createElement('p');
        const a = document.createElement('a'); a.href = url('projects/'); a.textContent = 'Explore projects ↗'; p.append(a); detail.after(p);
      }
    }
    filterTiles(); document.documentElement.dataset.projectsReady = 'true';
  }
  document.querySelectorAll('.slot-link').forEach(el => { el.hidden = true; });
  loadProjects().catch(() => { /* Static live tiles remain usable if data is unavailable. */ });
  async function loadThoughts() {
    const host = document.querySelector('#thoughts'); if (!host) return;
    const response = await fetch(url('thoughts/index.json')); if (!response.ok) return;
    const files = await response.json();
    if (!Array.isArray(files)) return;
    const entries = (await Promise.all(files.filter(f => typeof f === 'string' && /^[a-zA-Z0-9_-]+\.json$/.test(f)).map(async file => {
      try {
        const r = await fetch(url(`thoughts/${file}`)); if (!r.ok) return null;
        const e = await r.json();
        return e && typeof e.text === 'string' && e.text.trim() && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && !Number.isNaN(Date.parse(e.date)) ? e : null;
      } catch { return null; }
    }))).filter(Boolean).sort((a,b) => b.date.localeCompare(a.date));
    if (!entries.length) return;
    host.hidden = false;
    let position = 0; const date = document.querySelector('#thought-date');
    function render() {
      const visible = entries.filter(e => !date.value || e.date === date.value);
      position = Math.min(Math.max(0,position), Math.max(0,visible.length-1));
      const target = document.querySelector('#thought-entry'); target.replaceChildren();
      if (visible.length) {
        const e = visible[position], time = document.createElement('time'), quote = document.createElement('blockquote');
        time.dateTime = e.date; time.textContent = new Date(e.date+'T12:00:00').toLocaleDateString(undefined,{dateStyle:'long'}); quote.textContent = e.text; target.append(time,quote);
      } else { const p=document.createElement('p'); p.textContent='No thought on this date. Try another date.'; target.append(p); }
      document.querySelector('#thought-newer').disabled = position === 0;
      document.querySelector('#thought-older').disabled = position >= visible.length-1;
    }
    date.addEventListener('change', () => { position=0; render(); });
    document.querySelector('#thought-all').addEventListener('click', () => { date.value=''; position=0; render(); });
    document.querySelector('#thought-newer').addEventListener('click', () => { position--; render(); });
    document.querySelector('#thought-older').addEventListener('click', () => { position++; render(); }); render();
  }
  loadThoughts().catch(() => { /* Hide the section until public entries are available. */ });
})();
