(() => {
  const list = document.querySelector('.experience-list');
  if (!list) return;
  const cards = [...list.querySelectorAll('[role="tab"]')];
  const area = document.querySelector('.experience-detail-area');
  const panels = [...area.querySelectorAll('[role="tabpanel"]')];
  const browser = document.querySelector('.experience-browser');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function select(index, reveal = false) {
    cards.forEach((card, i) => {
      card.setAttribute('aria-selected', String(i === index));
      card.tabIndex = i === index ? 0 : -1;
      panels[i].hidden = i !== index;
    });
    if (reveal && getComputedStyle(browser).gridTemplateColumns.trim().split(/\s+/).length === 1) {
      area.scrollIntoView({ block: 'nearest', behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    }
  }
  cards.forEach((card, index) => {
    card.addEventListener('click', () => select(index, true));
    card.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown') next = (index + 1) % cards.length;
      if (event.key === 'ArrowUp') next = (index + cards.length - 1) % cards.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = cards.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      select(next);
      cards[next].focus({ preventScroll: true });
    });
  });

  // Use 10% of the preceding card's actual height, including wrapped titles.
  function updateOverlap() {
    const heights = cards.map(card => card.getBoundingClientRect().height);
    cards.slice(1).forEach((card, index) => {
      card.style.setProperty('--card-overlap', `${heights[index] * .1}px`);
    });
  }
  const observer = new ResizeObserver(updateOverlap);
  cards.forEach(card => observer.observe(card));
  document.fonts.ready.then(updateOverlap);
  updateOverlap();
  select(0);
})();
