(() => {
  'use strict';
  const form = document.getElementById('thought-form');
  if (!form) return;
  const get = id => document.getElementById(id);
  const input = get('thought-text'), passphrase = get('thought-passphrase'), controls = get('thought-write-controls');
  const note = form.querySelector('.thought-storage-note'), filter = get('thought-date-filter');
  const quote = get('thought-entry-text'), date = get('thought-entry-date'), count = get('thought-entry-count');
  const newer = get('thought-newer'), older = get('thought-older'), status = get('thought-status');
  const cacheKey = 'ranjan-public-thoughts-v1', week = 7 * 24 * 60 * 60 * 1000;
  const day = timestamp => new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit'
  }).format(new Date(timestamp));
  let entries = [], index = 0, endpoint = '';
  function validate(value) {
    if (!Array.isArray(value) || !value.every(entry => entry && typeof entry.id === 'string' &&
      typeof entry.text === 'string' && entry.text.trim() && [...entry.text].length <= 500 &&
      typeof entry.timestamp === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(entry.timestamp) &&
      Number.isFinite(Date.parse(entry.timestamp)))) throw new Error('Invalid thoughts data');
    return value;
  }
  function render() {
    const now = Date.now();
    filter.min = day(now - week); filter.max = day(now);
    const visible = entries.filter(entry => {
      const time = Date.parse(entry.timestamp);
      return time >= now - week && time <= now && (!filter.value || day(time) === filter.value);
    }).sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
    index = Math.min(Math.max(index, 0), Math.max(0, visible.length - 1));
    const entry = visible[index];
    quote.textContent = entry ? entry.text : 'No thoughts this week';
    date.textContent = entry ? new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/Los_Angeles', dateStyle: 'medium', timeStyle: 'short'
    }).format(new Date(entry.timestamp)) : 'Last 7 days';
    if (entry) date.setAttribute('datetime', entry.timestamp); else date.removeAttribute('datetime');
    count.textContent = visible.length ? `${index + 1} of ${visible.length}` : '0 notes';
    newer.disabled = index === 0; older.disabled = index >= visible.length - 1;
  }
  async function load() {
    try {
      const response = await fetch(`thoughts.json?t=${Date.now()}`, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw new Error('Fetch failed');
      entries = validate(await response.json());
      try { localStorage.setItem(cacheKey, JSON.stringify(entries)); } catch { /* Cache is optional. */ }
      if (status.textContent.startsWith('Offline')) status.textContent = '';
      return true;
    } catch {
      status.textContent = 'Offline or unable to load thoughts. Showing cached entries from the last 7 days, if available.';
      return false;
    } finally { render(); }
  }
  async function configure() {
    controls.hidden = true; controls.disabled = true;
    note.textContent = 'Public thoughts · read-only. Publishing is not configured yet.';
    try {
      const response = await fetch('site-config.json', { cache: 'no-store' });
      if (!response.ok) return;
      const config = await response.json();
      if (config.thoughtsEndpoint && new URL(config.thoughtsEndpoint).protocol === 'https:') {
        endpoint = config.thoughtsEndpoint;
        controls.hidden = false; controls.disabled = false;
        note.textContent = 'Thoughts are public on GitHub. Maximum 500 characters. Passphrase is never saved.';
      }
    } catch { /* Read-only is the default. */ }
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (!endpoint || controls.disabled) return;
    const text = input.value.normalize('NFC').trim();
    if (!text || [...text].length > 500 || !passphrase.value) {
      status.textContent = 'Enter a thought of 1–500 characters and your publishing passphrase.'; return;
    }
    controls.disabled = true; status.textContent = 'Sending…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, passphrase: passphrase.value }), signal: AbortSignal.timeout(30000)
      });
      if (!response.ok) throw new Error('Save failed');
      const entry = (await response.json()).entry; validate([entry]);
      entries = [entry, ...entries.filter(saved => saved.id !== entry.id)];
      try { localStorage.setItem(cacheKey, JSON.stringify(entries)); } catch { /* Cache is optional. */ }
      input.value = ''; filter.value = ''; index = 0; render();
      status.textContent = 'Saved to GitHub. The public page may take a minute to update.';
    } catch {
      status.textContent = 'Could not save. Check your connection and passphrase, then retry. Your text is still here.';
    } finally { passphrase.value = ''; controls.disabled = false; }
  });
  filter.addEventListener('change', () => { index = 0; render(); });
  get('thought-show-all').addEventListener('click', () => { filter.value = ''; index = 0; render(); });
  newer.addEventListener('click', () => { index--; render(); });
  older.addEventListener('click', () => { index++; render(); });
  window.addEventListener('online', load); setInterval(render, 60000);
  try { entries = validate(JSON.parse(localStorage.getItem(cacheKey) || '[]')); } catch { /* Ignore invalid cache. */ }
  render(); configure(); load();
})();
