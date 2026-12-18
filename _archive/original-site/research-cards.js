(() => {
  const root = document.querySelector('.research-browser');
  if (!root) return;
  const grid = root.querySelector('.research-grid');
  const cards = [...root.querySelectorAll('.research-card[role="tab"]')];
  const panels = [...root.querySelectorAll('.research-description-panel')];
  const placeholder = root.querySelector('.research-detail-placeholder');
  const detail = root.querySelector('.research-detail-area');

  function select(index) {
    cards.forEach((card, i) => {
      card.setAttribute('aria-selected', String(i === index));
      card.tabIndex = i === (index < 0 ? 0 : index) ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    placeholder.hidden = index >= 0;
    detail.classList.toggle('has-selection', index >= 0);
  }
  cards.forEach((card, index) => {
    card.addEventListener('click', () => select(index));
    card.addEventListener('keydown', event => {
      const columns = getComputedStyle(grid).gridTemplateColumns.trim().split(/\s+/).length;
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % cards.length;
      if (event.key === 'ArrowLeft') next = (index + cards.length - 1) % cards.length;
      if (event.key === 'ArrowDown') next = (index + columns) % cards.length;
      if (event.key === 'ArrowUp') next = (index + cards.length - columns) % cards.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = cards.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      cards[next].focus({ preventScroll: true });
    });
  });
  select(-1);
})();
