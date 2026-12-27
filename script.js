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

// Total experience: 7 months at Veloce, plus full months since July 2024. Keeps itself up to date.
{
  const now = new Date();
  const earlier = 7;
  const current = Math.max(29, (now.getFullYear() - 2024) * 12 + now.getMonth() - 6);
  const count = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const spell = (m) => [Math.floor(m / 12) && count(Math.floor(m / 12), 'year'), m % 12 && count(m % 12, 'month')].filter(Boolean).join(' ');
  document.querySelectorAll('[data-current]').forEach((el) => { el.textContent = spell(current); });
  document.querySelectorAll('[data-years]').forEach((el) => { el.textContent = count(Math.floor((earlier + current) / 12), 'year'); });
  document.querySelector('.month-dots').innerHTML = '<i class="soft"></i>'.repeat(earlier) + '<i></i>'.repeat(current);
}
