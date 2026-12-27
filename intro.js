// A playful opening before the site. Nothing about the visitor is read or sent.
// Add ?intro to the address to replay it.
window.introDone = new Promise((done) => {
  const root = document.documentElement;
  if (!root.classList.contains('intro')) return done();

  const guess = (who, share) => `<span>${who}</span><i style="--share:${share}"></i><b>${share}%</b>`;
  const lines = [
    // first five seconds: the AI guesses who is visiting (the numbers are a joke, nothing is detected)
    [200, 'An AI is guessing who you are.', 'big'],
    [1000, guess('A recruiter', 72), 'guess'],
    [1500, guess('A developer', 19), 'guess'],
    [2000, guess('Abhishek’s relatives', 9), 'guess'],
    [3200, 'Whoever you are, welcome.', 'match'],
    // next five: it reads the work, then the dots become the portrait
    [5000, 'Now it’s reading Abhishek’s work.', 'big', 'new page'],
    [5700, '14 projects found'],
    [6200, 'Builds the model: yes'],
    [6700, 'Builds the app around it: yes'],
  ];
  const REVEAL = 7700, END = 10000;

  const box = document.createElement('div');
  box.className = 'break-in';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-label', 'A short, playful introduction');
  box.innerHTML = '<canvas aria-hidden="true"></canvas><div class="log" aria-live="polite"></div><button type="button">Skip intro</button>';
  document.body.append(box);
  const rest = [...document.body.children].filter((el) => el !== box);
  rest.forEach((el) => { el.inert = true; });
  root.classList.add('playing');
  root.classList.remove('intro');

  const log = box.querySelector('.log');
  const skip = box.querySelector('button');
  skip.focus({ preventScroll: true });

  // --- dots: they swarm, then settle into the portrait
  const canvas = box.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const scale = Math.min(devicePixelRatio || 1, 2);
  const W = innerWidth, H = innerHeight;
  canvas.width = W * scale; canvas.height = H * scale;
  ctx.scale(scale, scale);
  let dots = [], frame, revealAt = 0;

  const art = new Image();
  art.onload = () => {
    const w = 1067, h = 950;
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(art, 0, 0, w, h);
    let px;
    try { px = g.getImageData(0, 0, w, h).data; } catch { return; }
    // land exactly on the page's own portrait, or beside the text if that is out of view
    let r = document.querySelector('.compare').getBoundingClientRect();
    if (r.top < 0 || r.top + r.height * 0.6 > H) {
      const width = Math.min(W * 0.9, H * 0.55);
      r = { left: W > 960 ? W * 0.95 - width : (W - width) / 2, top: H - width * h / w, width };
    }
    const k = r.width / w;
    for (let row = 0, y = 6.5; y < h; row++, y += 13 * 0.866) {
      for (let x = row % 2 ? 13 : 6.5; x < w; x += 13) {
        let on = 0;
        for (let i = Math.max(0, x - 6 | 0); i < Math.min(w, x + 7); i++) if (px[((y | 0) * w + i) * 4 + 3] > 127) on++;
        if (!on) continue;
        dots.push({
          x: r.left + x * k, y: r.top + y * k, r: Math.max(on / 2 * k, 0.5),
          a: Math.random() * 6.28, d: Math.pow(Math.random(), 0.6), s: 0.4 + Math.random() * 0.9, wait: Math.random() * 500,
        });
      }
    }
  };
  art.src = 'assets/portrait-dots.webp';

  const born = performance.now();
  const draw = (now) => {
    const t = (now - born) / 1000;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = revealAt ? '#2c3bdb' : '#6673ec';
    ctx.beginPath();
    for (const p of dots) {
      const reach = Math.max(W, H) * 0.75 * p.d;
      const turn = p.a + t * 0.35 * p.s;
      const fromX = W / 2 + Math.cos(turn) * reach, fromY = H / 2 + Math.sin(turn) * reach;
      let m = revealAt ? Math.min(Math.max((now - revealAt - p.wait) / 1100, 0), 1) : 0;
      m = 1 - Math.pow(1 - m, 4);
      const x = fromX + (p.x - fromX) * m, y = fromY + (p.y - fromY) * m;
      ctx.moveTo(x + p.r, y);
      ctx.arc(x, y, p.r, 0, 6.2832);
    }
    ctx.fill();
    frame = requestAnimationFrame(draw);
  };
  frame = requestAnimationFrame(draw);

  // --- the story
  const timers = lines.map(([at, text, kind, fresh]) => setTimeout(() => {
    if (fresh) log.replaceChildren();
    const p = document.createElement('p');
    if (kind) p.className = kind;
    p.innerHTML = text;
    log.append(p);
  }, at));
  timers.push(setTimeout(() => {
    revealAt = performance.now();
    box.classList.add('reveal');
    log.innerHTML = '<p>Scan complete.</p><p class="big">Meet<br>Abhishek Joshi.</p><p>Data scientist and full-stack developer.</p>';
  }, REVEAL));
  timers.push(setTimeout(finish, END));

  function finish() {
    timers.forEach(clearTimeout);
    removeEventListener('keydown', onKey);
    rest.forEach((el) => { el.inert = false; });
    root.classList.remove('playing');
    box.classList.add('leave');
    if (box.contains(document.activeElement)) document.activeElement.blur();
    done();
    setTimeout(() => { cancelAnimationFrame(frame); box.remove(); }, 450);
  }
  function onKey(e) { if (e.key === 'Escape') finish(); }
  addEventListener('keydown', onKey);
  skip.addEventListener('click', finish);
});
