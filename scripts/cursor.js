(() => {
  let cursor = document.querySelector('#echo-cursor');
  if (!cursor) {
    cursor = document.createElement('div');
    cursor.id = 'echo-cursor';
    cursor.className = 'echo-cursor';
    cursor.setAttribute('aria-hidden', 'true');
    cursor.setAttribute('popover', 'manual');
    cursor.innerHTML = '<span></span>';
    document.body.append(cursor);
  }

  const supportsPointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!supportsPointer || reducedMotion) return;

  document.documentElement.classList.add('echo-pointer-enabled');
  if (typeof cursor.showPopover === 'function') cursor.showPopover();

  document.addEventListener('pointermove', (event) => {
    if (event.pointerType === 'touch') return;
    if (!cursor.classList.contains('is-visible') && event.clientX < 2 && event.clientY < 2) return;
    cursor.style.left = `${event.clientX}px`;
    cursor.style.top = `${event.clientY}px`;
    cursor.classList.add('is-visible');
    cursor.classList.toggle('is-interactive', Boolean(event.target.closest('a, button, input, textarea, select, [role="button"], canvas')));
  }, { passive: true });

  document.addEventListener('pointerleave', () => cursor.classList.remove('is-visible'));
  document.addEventListener('pointerdown', () => cursor.classList.add('is-pressed'));
  document.addEventListener('pointerup', () => cursor.classList.remove('is-pressed'));
  window.addEventListener('blur', () => cursor.classList.remove('is-visible'));

  window.EchoesCursor = {
    raise() {
      if (typeof cursor.hidePopover !== 'function' || !cursor.matches(':popover-open')) return;
      cursor.hidePopover();
      cursor.showPopover();
    }
  };
})();
