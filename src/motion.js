export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const webgl = (() => { try { return Boolean(document.createElement('canvas').getContext('webgl2')); } catch { return false; } })();

// Sections rise into place once. Text is visible without JavaScript and with reduced motion.
export function reveal() {
  if (calm) return;
  const items = document.querySelectorAll('.rise');
  const io = new IntersectionObserver(list => list.forEach(e => { if (e.isIntersecting) { e.target.classList.add('shown'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  items.forEach((el, i) => { if (el.getBoundingClientRect().top > innerHeight * .92) { el.classList.add('wait'); el.style.setProperty('--d', `${(i % 4) * 70}ms`); io.observe(el); } });
  addEventListener('pointermove', e => {
    const card = e.target.closest?.('.glow'); if (!card) return;
    const r = card.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    card.style.setProperty('--mx', `${x * 100}%`); card.style.setProperty('--my', `${y * 100}%`);
    if (card.classList.contains('tilt')) { card.style.setProperty('--rx', `${(.5 - y) * 7}deg`); card.style.setProperty('--ry', `${(x - .5) * 7}deg`); }
  }, { passive: true });
}

// Give the browser's own page transition a stable menu, and close the phone menu after a jump within the page.
document.getElementById('menu')?.addEventListener('click', e => { if (e.target.closest('a')) e.currentTarget.matches(':popover-open') && e.currentTarget.hidePopover(); });
