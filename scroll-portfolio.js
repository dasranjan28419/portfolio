(() => {
  'use strict';
  const panel = document.getElementById('portfolio-content');
  const portrait = document.getElementById('section-portrait');
  const stage = document.querySelector('.portrait-area');
  const header = document.querySelector('.site-header');
  const sections = [...panel.querySelectorAll('.portfolio-section')];
  const links = [...document.querySelectorAll('nav a')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const themeButton = document.getElementById('theme-toggle');
  const pageStack = new Map();
  sections.filter(section => section.id !== 'home').forEach(section => {
    const bookmark = section.querySelector('.section-bookmark');
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'section-bookmark page-toggle';
    toggle.id = `${section.id}-bookmark`;
    toggle.innerHTML = bookmark.innerHTML;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', `${section.id}-content`);
    bookmark.remove();
    const content = document.createElement('div');
    content.className = 'stack-page-content';
    content.id = `${section.id}-content`;
    content.setAttribute('role', 'region');
    content.setAttribute('aria-labelledby', toggle.id);
    content.append(...section.childNodes);
    content.hidden = true;
    section.append(toggle, content);
    section.classList.add('stack-page', 'is-collapsed');
    pageStack.set(section.id, { section, toggle, content });
    toggle.addEventListener('click', () => {
      if (content.hidden) {
        goTo(`#${section.id}`, false);
        if (location.hash !== `#${section.id}`) history.pushState(null, '', `#${section.id}`);
      } else {
        expandPage(null);
        const offset = section.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop - 24;
        panel.scrollTo({ top: Math.max(0, offset), behavior: 'instant' });
        history.pushState(null, '', '#home');
        updateSection();
      }
    });
  });

  function expandPage(id) {
    pageStack.forEach(({ section, toggle, content }, pageId) => {
      const open = pageId === id;
      content.hidden = !open;
      section.classList.toggle('is-collapsed', !open);
      toggle.setAttribute('aria-expanded', String(open));
    });
  }
  function setTheme(theme) {
    document.body.dataset.theme = theme;
    if (themeButton) {
      themeButton.innerHTML = theme === 'night' ? 'Day <span aria-hidden="true">☀</span>' : 'Night <span aria-hidden="true">◐</span>';
      themeButton.setAttribute('aria-label', `Switch to ${theme === 'night' ? 'day' : 'night'} colors`);
      themeButton.setAttribute('aria-pressed', String(theme === 'night'));
    }
    try { localStorage.setItem('portfolio-theme', theme); } catch { /* Storage is optional. */ }
  }
  try { setTheme(localStorage.getItem('portfolio-theme') === 'night' ? 'night' : 'day'); } catch { setTheme('day'); }
  themeButton?.addEventListener('click', () => setTheme(document.body.dataset.theme === 'night' ? 'day' : 'night'));
  const poses = {
    home: ['images/ranjan-home-room-v3.webp', 'Ranjan Das standing and smiling in an olive blazer.'],
    professional: ['images/ranjan-professional-room-v2.png', 'Ranjan Das in a business suit, standing confidently with arms crossed.'],
    research: ['images/ranjan-research-room-v3.webp', 'Ranjan Das in a sage shirt, holding an articulated robotic arm and a robotics tool case.'],
    projects: ['images/ranjan-projects-room-v3.png', 'Ranjan Das in casual attire, resting a hand on his chin in a thoughtful standing pose.'],
    publications: ['images/ranjan-publications-room-v2.webp', 'Ranjan Das reading an open folder of papers.'],
    'beyond-work': ['images/ranjan-beyond-work-room-v2.webp', 'Ranjan Das in casual sportswear, holding a basketball.'],
    contact: ['images/ranjan-contact-room-v3.webp', 'Ranjan Das in a light shirt, making a welcoming gesture.']
  };
  const assets = new Map();
  // Reserve enough desktop space for every pose at the full available height.
  let widestPoseRatio = 0;
  const posesReady = Promise.allSettled(Object.values(poses).map(([source]) => prepare(source))).then(results => {
    const ratios = results.filter(result => result.status === 'fulfilled')
      .map(result => result.value.bounds.width / result.value.bounds.height);
    widestPoseRatio = ratios.length ? Math.max(...ratios) : .4248853211;
    document.documentElement.style.setProperty('--portrait-ratio', widestPoseRatio);
  });
  let current = '', requested = 0, frame;

  function prepare(source) {
    if (assets.has(source)) return assets.get(source);
    const ready = (async () => {
      const image = new Image();
      image.src = source;
      await image.decode();
      let bounds = { x: 0, y: 0, width: image.naturalWidth, height: image.naturalHeight };
      // Normalize transparent margins so feet align across all generated poses.
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        ctx.drawImage(image, 0, 0);
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let left = canvas.width, top = canvas.height, right = -1, bottom = -1;
        for (let y = 0; y < canvas.height; y++) {
          for (let x = 0; x < canvas.width; x++) {
            if (pixels[(y * canvas.width + x) * 4 + 3] > 100) {
              left = Math.min(left, x); right = Math.max(right, x);
              top = Math.min(top, y); bottom = Math.max(bottom, y);
            }
          }
        }
        if (right >= left) {
          bounds = { x: left, y: top, width: right - left + 1, height: bottom - top + 1 };
        }
      } catch { /* Full-image sizing still works when opened directly as file://. */ }
      return { image, bounds };
    })();
    assets.set(source, ready);
    return ready;
  }

  function fitPortrait(asset) {
    const { image, bounds } = asset;
    const figureHeight = matchMedia('(min-width: 1101px)').matches
      ? stage.clientHeight
      : Math.min(stage.clientHeight, stage.clientWidth / widestPoseRatio);
    const scale = figureHeight / bounds.height;
    const left = (stage.clientWidth - bounds.width * scale) / 2 - bounds.x * scale;
    portrait.style.width = `${image.naturalWidth * scale}px`;
    portrait.style.height = `${image.naturalHeight * scale}px`;
    portrait.style.left = `${left}px`;
    portrait.style.top = `${stage.clientHeight - (bounds.y + bounds.height) * scale}px`;
    stage.style.setProperty('--figure-height', `${bounds.height * scale}px`);
  }

  async function showPose(section) {
    const ticket = ++requested;
    const [source, description] = poses[section];
    try {
      await posesReady;
      const asset = await prepare(source);
      if (ticket !== requested) return;
      portrait.src = source;
      portrait.alt = description;
      fitPortrait(asset);
      stage.dataset.section = section;
      portrait.getAnimations().forEach(animation => animation.cancel());
      if (!reducedMotion.matches) portrait.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
    } catch (error) {
      // Keep the last loaded portrait if an asset is temporarily unavailable.
      console.warn('Could not load portfolio portrait:', source, error);
    }
  }

  function updateSection() {
    const top = panel.getBoundingClientRect().top;
    const readingLine = top + Math.min(180, panel.clientHeight * .25);
    const visibleSections = sections.filter(section => !section.classList.contains('is-collapsed'));
    let active = visibleSections[0];
    for (const section of visibleSections) {
      if (section.getBoundingClientRect().top <= readingLine) active = section;
    }
    if (panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2) active = visibleSections.at(-1);
    if (current === active.id) return;
    current = active.id;
    links.forEach(link => {
      if (link.dataset.target === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    const activeLink = links.find(link => link.dataset.target === current);
    if (activeLink && header.querySelector('nav').scrollWidth > header.querySelector('nav').clientWidth) {
      activeLink.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
    }
    document.title = `Ranjan Das · ${links.find(link => link.dataset.target === current)?.textContent || 'Portfolio'}`;
    showPose(active.dataset.portrait);
  }

  function goTo(hash, smooth = true, focus = false) {
    const id = decodeURIComponent(hash.replace(/^#/, '')) || 'home';
    const target = document.getElementById(id);
    if (!target || !panel.contains(target)) return false;
    const page = target.closest('.portfolio-section');
    if (page) expandPage(page.id === 'home' ? null : page.id);
    const offset = target.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop - 24;
    panel.scrollTo({ top: Math.max(0, offset), behavior: smooth && !reducedMotion.matches ? 'smooth' : 'instant' });
    updateSection();
    if (focus) {
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    return true;
  }

  document.addEventListener('click', event => {
    const link = event.target.closest('a[data-target]');
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    if (!goTo(`#${link.dataset.target}`, true, event.detail === 0)) return;
    event.preventDefault();
    if (location.hash !== `#${link.dataset.target}`) history.pushState(null, '', `#${link.dataset.target}`);
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const action = event.target.closest('a[data-target]');
    if (!action) return;
    event.preventDefault();
    action.click();
  });
  panel.addEventListener('scroll', () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(updateSection);
  }, { passive: true });
  // Scrolling over the fixed portrait should still move the content window.
  window.addEventListener('wheel', event => {
    if (panel.contains(event.target) || event.ctrlKey || event.deltaY === 0) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? panel.clientHeight : 1;
    panel.scrollTop += event.deltaY * unit;
    event.preventDefault();
  }, { passive: false });
  window.addEventListener('hashchange', () => goTo(location.hash));
  window.addEventListener('popstate', () => goTo(location.hash));
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
    const source = poses[current || 'home'][0];
    posesReady.then(() => prepare(source)).then(asset => {
      if (source === poses[current || 'home'][0]) fitPortrait(asset);
    }).catch(() => {});
  }).observe(header);
  new ResizeObserver(() => {
    const source = poses[current || 'home'][0];
    posesReady.then(() => prepare(source)).then(asset => {
      if (source === poses[current || 'home'][0]) fitPortrait(asset);
    }).catch(() => {});
  }).observe(stage);
  goTo(location.hash, false);
  updateSection();
})();
