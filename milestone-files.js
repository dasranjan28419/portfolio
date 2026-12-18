(() => {
  const root = document.querySelector('.educational-milestones');
  if (!root) return;
  const tags = [...root.querySelectorAll('[role="tab"]')];
  const pairs = [...root.querySelectorAll('[role="tabpanel"]')];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function openFiles(index, animate = true) {
    tags.forEach((tag, i) => {
      tag.setAttribute('aria-selected', String(i === index));
      tag.tabIndex = i === index ? 0 : -1;
      pairs[i].hidden = i !== index;
    });
    root.querySelectorAll('.milestone-file').forEach(file => file.getAnimations().forEach(animation => animation.cancel()));
    if (animate && !reducedMotion.matches) {
      pairs[index].querySelectorAll('.milestone-file').forEach((file, i) => {
        file.animate([{ opacity: .25, transform: 'translateY(16px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 240, delay: i * 35, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      });
    }
  }
  tags.forEach((tag, index) => {
    tag.addEventListener('click', () => openFiles(index));
    tag.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tags.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index + tags.length - 1) % tags.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tags.length - 1;
      if (next === undefined) return;
      event.preventDefault();
      openFiles(next);
      tags[next].focus({ preventScroll: true });
    });
  });
  openFiles(0, false);
})();
