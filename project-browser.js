(() => {
  'use strict';
  const projects = document.getElementById('projects');
  const title = projects?.querySelector('.section-heading h2');
  if (!title) return;
  const panel = document.getElementById('portfolio-content');
  const categories = [
    { label: 'ACADEMIC PROJECTS', industrial: false },
    { label: 'INDUSTRIAL PROJECTS', industrial: true }
  ];
  const cards = [...projects.querySelectorAll('.project-question')];
  const browser = document.createElement('section');
  browser.className = 'project-browser';
  browser.setAttribute('aria-label', 'Browse projects by category');
  const bookmarks = document.createElement('div');
  bookmarks.className = 'project-category-bookmarks';
  const collage = document.createElement('div');
  collage.className = 'project-collage';
  collage.id = 'project-collage';
  browser.append(bookmarks, collage);
  title.after(browser);

  let selectedCategory = null, activeId = '', opened = null;
  const dialog = document.createElement('dialog');
  dialog.className = 'project-modal';
  const modalHeader = document.createElement('div');
  modalHeader.className = 'project-modal-header';
  const modalLabel = document.createElement('p');
  modalLabel.className = 'section-label';
  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'project-modal-close';
  closeButton.textContent = '← Back to projects';
  closeButton.setAttribute('aria-label', 'Close category and return to projects');
  closeButton.autofocus = true;
  const modalBody = document.createElement('div');
  modalBody.className = 'project-modal-body';
  modalHeader.append(modalLabel, closeButton);
  dialog.append(modalHeader, modalBody);
  document.body.append(dialog);

  function updateActive() {
    browser.querySelectorAll('[data-project-id]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.projectId === activeId));
    });
  }

  function openProject(entry, category, trigger) {
    if (opened) return;
    const scrollTop = panel.scrollTop;
    selectCategory(category);
    activeId = entry.id;
    updateActive();
    opened = { trigger, scrollTop, anchor: panel.style.overflowAnchor };
    panel.style.overflowAnchor = 'none';
    // Reuse the entire original category section, without cloning project content.
    modalBody.append(category.page);
    dialog.setAttribute('aria-label', category.label);
    modalLabel.textContent = category.label;
    dialog.showModal();
    closeButton.focus({ preventScroll: true });
    requestAnimationFrame(() => {
      if (!opened) return;
      const headerHeight = modalHeader.getBoundingClientRect().height;
      const lastCard = category.entries.at(-1).card;
      category.tail.style.height = `${Math.max(0, dialog.clientHeight - headerHeight - lastCard.offsetHeight)}px`;
      entry.card.scrollIntoView({ block: 'start', behavior: 'instant' });
      dialog.scrollTop += entry.card.getBoundingClientRect().top - modalHeader.getBoundingClientRect().bottom - 12;
      panel.scrollTop = scrollTop;
    });
  }

  function restoreProject() {
    if (!opened) return;
    const { trigger, scrollTop, anchor } = opened;
    modalBody.replaceChildren();
    panel.style.overflowAnchor = anchor;
    opened = null;
    if (trigger.isConnected) trigger.focus({ preventScroll: true });
    panel.scrollTop = scrollTop;
  }

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('cancel', event => { event.preventDefault(); dialog.close(); });
  dialog.addEventListener('close', restoreProject);
  dialog.addEventListener('click', event => {
    const rect = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) dialog.close();
  });
  // Keep the existing page-level portrait-wheel handler from scrolling the page beneath a modal.
  dialog.addEventListener('wheel', event => event.stopPropagation(), { passive: true });
  dialog.addEventListener('click', event => {
    if (event.target.closest('a[data-target]')) {
      dialog.close();
      restoreProject();
    }
  }, true);

  function selectCategory(category) {
    if (selectedCategory === category) return;
    selectedCategory = category;
    categories.forEach(item => item.button.setAttribute('aria-pressed', String(item === category)));
    collage.replaceChildren(...category.tiles);
    collage.setAttribute('aria-label', `${category.label}: ${category.entries.length} projects`);
    updateActive();
  }

  function shuffled(items) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const other = Math.floor(Math.random() * (i + 1));
      [result[i], result[other]] = [result[other], result[i]];
    }
    return result;
  }

  categories.forEach((category, categoryIndex) => {
    const group = document.createElement('div');
    group.className = `project-category project-category-${categoryIndex}`;
    category.button = document.createElement('button');
    category.button.type = 'button';
    category.button.className = 'project-category-tab';
    category.button.textContent = category.label;
    category.button.setAttribute('aria-controls', collage.id);
    category.button.setAttribute('aria-pressed', 'false');
    category.button.setAttribute('aria-haspopup', 'dialog');
    category.button.addEventListener('click', () => openProject(category.entries[0], category, category.button));
    category.entries = cards.filter(card => Boolean(card.closest('.industrial-projects')) === category.industrial).map((card, index) => ({
      card,
      id: card.id || `category-${categoryIndex}-project-${index}`,
      number: card.querySelector('.section-label')?.textContent.match(/^\s*(\d+)/)?.[1] || String(index + 1),
      title: card.querySelector('h3')?.textContent.trim() || card.getAttribute('aria-label') || 'Project',
      image: card.querySelector('img'),
      rotation: `${(Math.random() * 7 - 3.5).toFixed(2)}deg`,
      offsetX: `${(Math.random() * 8 - 4).toFixed(2)}px`,
      offsetY: `${(Math.random() * 8 - 4).toFixed(2)}px`
    }));
    const count = document.createElement('span');
    count.className = 'project-category-count';
    count.textContent = `· ${category.entries.length}`;
    category.button.append(' ', count);
    category.page = category.entries[0].card.closest('section.content');
    category.page.classList.add('project-category-page');
    category.tail = document.createElement('div');
    category.tail.setAttribute('aria-hidden', 'true');
    category.page.append(category.tail);
    category.entries.forEach(entry => {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'project-collage-tile';
      tile.dataset.projectId = entry.id;
      tile.style.setProperty('--tile-angle', entry.rotation);
      tile.style.setProperty('--tile-x', entry.offsetX);
      tile.style.setProperty('--tile-y', entry.offsetY);
      tile.setAttribute('aria-label', `Open project ${entry.number}: ${entry.title}`);
      tile.setAttribute('aria-haspopup', 'dialog');
      const media = document.createElement('span');
      media.className = 'project-collage-media';
      if (entry.image) {
        const image = document.createElement('img');
        image.src = entry.image.getAttribute('src');
        image.alt = entry.image.alt || entry.title;
        image.loading = 'lazy';
        image.decoding = 'async';
        media.append(image);
      } else {
        const placeholder = document.createElement('span');
        placeholder.className = 'project-collage-empty';
        placeholder.textContent = 'No image yet';
        media.append(placeholder);
      }
      const caption = document.createElement('span');
      caption.className = 'project-collage-caption';
      caption.textContent = `${entry.number} · ${entry.title}`;
      tile.append(media, caption);
      tile.addEventListener('click', () => openProject(entry, category, tile));
      entry.tile = tile;
    });
    category.tiles = shuffled(category.entries.map(entry => entry.tile));
    group.append(category.button);
    bookmarks.append(group);
  });
  categories.forEach(category => category.page.remove());
  selectCategory(categories[0]);
})();
