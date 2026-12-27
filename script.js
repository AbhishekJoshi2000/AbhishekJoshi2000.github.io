const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Portrait slider
const compare = document.querySelector('.compare');
const range = compare.querySelector('input');
const setSplit = (v) => {
  compare.style.setProperty('--split', v + '%');
  compare.classList.toggle('all-dots', v > 82);   // hide the label that would run off the edge
  compare.classList.toggle('all-photo', v < 18);
};
let touched = false;
range.addEventListener('input', () => { touched = true; setSplit(range.value); });

// Opening: the dots cover the portrait, then draw back to the middle
if (!reduced) {
  const from = 100, to = Number(range.value), length = 1500;
  let start;
  setSplit(from);
  const step = (now) => {
    if (touched) return;
    start ??= now + 500;
    const t = Math.min(Math.max((now - start) / length, 0), 1);
    setSplit(from + (to - from) * (1 - Math.pow(1 - t, 4)));
    if (t < 1) requestAnimationFrame(step);
  };
  Promise.resolve(window.introDone).then(() => requestAnimationFrame(step));
}

// Draw each chart the first time it is seen
const seen = new IntersectionObserver((entries) => {
  for (const e of entries) if (e.isIntersecting) { e.target.classList.add('seen'); seen.unobserve(e.target); }
}, { threshold: 0.25 });
document.querySelectorAll('[data-draw]').forEach((el) => seen.observe(el));

// Mark the current section in the navigation
const links = [...document.querySelectorAll('.nav a')];
const current = new IntersectionObserver((entries) => {
  for (const e of entries) {
    const link = links.find((a) => a.hash === '#' + e.target.id);
    if (e.isIntersecting) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
}, { rootMargin: '-45% 0px -54% 0px' });
links.forEach((a) => current.observe(document.querySelector(a.hash)));

// Mobile menu
const menu = document.querySelector('.menu');
menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
document.addEventListener('click', (e) => { if (!menu.contains(e.target)) menu.open = false; });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
});
