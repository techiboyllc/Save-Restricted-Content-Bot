import { art } from './art.js';

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

// Menu
const menu = $('#menu'), nav = $('#nav');
const setMenu = o => { nav.classList.toggle('open', o); menu.setAttribute('aria-expanded', o); $('header').classList.toggle('solid', o || scrollY > innerHeight * .3 && !overStage()); };
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', e => e.target.closest('a') && setMenu(false));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menu.focus(); } });

// Chat demo
const demo = {
  photo: ['Photo saved', 640, 420, 'https://t.me/channel/214'],
  video: ['Video saved', 640, 380, 'https://t.me/channel/215'],
  audio: ['Voice note saved', 640, 190, 'https://t.me/channel/216'],
  file: ['Document saved', 640, 520, 'https://t.me/channel/217']
};
const show = k => {
  const [cap, w, h, link] = demo[k], c = $('#shot');
  c.width = w; c.height = h; art[k](c.getContext('2d'), w, h);
  c.setAttribute('aria-label', 'Example of a returned ' + k); $('#cap').textContent = cap; $('#sent').textContent = link;
  $$('.kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k));
};
$$('.kinds button').forEach(b => b.addEventListener('click', () => show(b.dataset.k)));
show('photo');

// Copy buttons
$$('[data-copy]').forEach(b => { const was = b.textContent; b.addEventListener('click', async () => {
  const src = $(b.dataset.copy);
  try { await navigator.clipboard.writeText(src.textContent.trim()); b.textContent = 'Copied'; }
  catch { getSelection().selectAllChildren(src); b.textContent = 'Selected, now copy'; }
  setTimeout(() => b.textContent = was, 2200);
}); });

// Scroll story
const hero = $('.hero'), end = $('.end'), chaps = $$('.chap'), disc = $('.disc'), rail = $('.rail i'), num = $('.rail b'), tags = $('.tags'), shade = $('.shade');
const spans = [[-1, .13], [.17, .37], [.43, .67], [.79, 2]];
const heroP = () => clamp(-hero.getBoundingClientRect().top / Math.max(1, hero.offsetHeight - innerHeight));
const endP = () => clamp(1 - end.getBoundingClientRect().top / innerHeight);
function overStage() { return hero.getBoundingClientRect().bottom > 70 || end.getBoundingClientRect().top < 40; }

const labels = [
  { k: 'photo', t: 'Photos', at: [-.5, .5], to: [-46, -30] }, { k: 'video', t: 'Videos', at: [.05, .5], to: [30, -26] },
  { k: 'audio', t: 'Voice and audio', at: [0, -.5], to: [26, 34] }, { k: 'file', t: 'Documents', at: [-.5, -.1], to: [-34, 30] }, { k: 'text', t: 'Text posts', at: [-.5, .4], to: [-40, -26] }
].map(l => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'), s = document.createElement('span'); s.textContent = l.t; $('.tags svg').append(p); tags.append(s); return { ...l, p, s }; });

function text(p, S) {
  let on = 0;
  chaps.forEach((c, i) => { const [a, b] = spans[i], o = Math.min(clamp((p - a) / .024 + 1), clamp((b - p) / .024 + 1)); c.style.opacity = o; c.style.visibility = o > .02 ? 'visible' : 'hidden'; c.style.transform = `translateY(${(1 - o) * (p < a ? 26 : -26)}px)`; if (p > a - .04) on = i; });
  rail.style.top = p * 84 + '%'; num.textContent = ['I', 'II', 'III', 'IV'][on];
  const d = clamp((p - .7) / .16), e = d * d * (3 - 2 * d); const [fx, fy] = S ? S.focus() : [innerWidth / 2, innerHeight / 2]; disc.style.transform = `translate(calc(-50% + ${fx}px), calc(-50% + ${fy}px)) scale(${e})`;
  tags.classList.toggle('tall', !!S?.isTall());
  const lo = Math.min(clamp((p - .5) / .05), clamp((.69 - p) / .03)); tags.style.opacity = lo;
  if (lo > 0 && S) labels.forEach(l => {
    const tall = S.isTall(); if (tall && l.k === 'text') { l.s.style.transform = 'translate(-300px,0)'; l.p.setAttribute('d', ''); return; }
    const [x, y] = S.anchor(l.k, tall ? 0 : l.at[0], tall ? -.5 : l.at[1]), w = l.s.offsetWidth;
    if (tall) { l.p.setAttribute('d', ''); l.s.style.transform = `translate(${clamp(x - w / 2, 10, innerWidth - w - 10)}px,${y + 5}px)`; return; }
    const lf = l.to[0] < 0, ex = x + l.to[0], ey = y + l.to[1], len = w + 12;
    l.p.setAttribute('d', `M${x} ${y}L${ex} ${ey}H${ex + (lf ? -len : len)}`); l.s.style.transform = `translate(${lf ? ex - len : ex + 12}px,${ey - 28}px)`;
  });
}

let S = null, p = heroP(), t0 = performance.now(), busy = false, resized = false, last = 0, slow = 0, count = 0, canEase = true;
function frame(now) {
  busy = false;
  if (resized) { resized = false; S?.size(); }
  // Average 45 frames; under about 32 a second, lower the scene's quality.
  const gap = now - last; last = now;
  if (S && canEase && !reduced && gap < 400) { slow += gap; if (++count === 45) { if (slow / count > 31) canEase = S.easier(); slow = count = 0; } }
  const hb = hero.getBoundingClientRect().bottom, et = end.getBoundingClientRect().top, seen = hb > 0 || et < innerHeight;
  const fin = hb <= 0 && et < innerHeight, goal = reduced ? 0 : heroP();
  p += (goal - p) * (Math.abs(goal - p) > .3 || reduced ? 1 : .13);
  $('header').classList.toggle('solid', nav.classList.contains('open') || !overStage());
  if (seen) {
    if (!reduced) text(fin ? 0 : p, S);
    if (fin) disc.style.transform = 'scale(0)';
    try { S?.draw(p, fin ? Math.max(.001, reduced ? 1 : endP()) : 0, (now - t0) / 1000); } catch (e) { console.warn('3D scene stopped, showing the still picture.', e); S = null; document.documentElement.classList.remove('live'); }
    if (S && !document.documentElement.classList.contains('live')) document.documentElement.classList.add('live');
    if (!reduced && !document.hidden) next();
  }
}
function next() { if (!busy) { busy = true; requestAnimationFrame(frame); } }
addEventListener('scroll', next, { passive: true });
addEventListener('visibilitychange', next);
addEventListener('resize', () => { resized = true; next(); });
next();

// The page works without WebGL: the still picture stays in place.
try {
  const { createScene } = await import('./scene.js');
  await Promise.race([Promise.all([document.fonts.load('600 28px Commissioner'), document.fonts.load('400 28px Commissioner')]), new Promise(r => setTimeout(r, 1500))]);
  S = createScene($('#c'), { reduced }); next();
} catch (e) { console.warn('3D scene unavailable, showing the still picture.', e); }
