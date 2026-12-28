// Small drawings shared by the 3D cards, the phone screen and the chat demo.
export const C = { wine:'#3a0a1c', deep:'#1f0510', crimson:'#b3122f', rose:'#d9465a', gold:'#e3c58a', brass:'#b98a48', blush:'#f6ddd6', paper:'#fff4ec', blue:'#2aabee' };

export function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
const grad = (c, x0, y0, x1, y1, ...s) => { const g = c.createLinearGradient(x0, y0, x1, y1); s.forEach((k, i) => g.addColorStop(i / (s.length - 1), k)); return g; };
const hill = (c, w, h, pts, fill) => {
  c.beginPath(); c.moveTo(0, h);
  c.lineTo(0, pts[0] * h);
  for (let i = 0; i < pts.length - 1; i++) { const a = i / (pts.length - 1) * w, b = (i + 1) / (pts.length - 1) * w, m = (a + b) / 2; c.bezierCurveTo(m, pts[i] * h, m, pts[i + 1] * h, b, pts[i + 1] * h); }
  c.lineTo(w, h); c.closePath(); c.fillStyle = fill; c.fill();
};
const tri = (c, x, y, r, fill) => { c.beginPath(); c.moveTo(x - r * .55, y - r * .8); c.lineTo(x + r * .9, y); c.lineTo(x - r * .55, y + r * .8); c.closePath(); c.fillStyle = fill; c.fill(); };

export const art = {
  photo(c, w, h) {
    c.fillStyle = grad(c, 0, 0, 0, h, '#7a1738', '#e0596a', '#ffc98f'); c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe9c4'; c.beginPath(); c.arc(w * .66, h * .47, h * .15, 0, 7); c.fill();
    hill(c, w, h, [.6, .5, .62, .54, .66], '#c4405a');
    hill(c, w, h, [.72, .78, .62, .74, .64], '#84193a');
    hill(c, w, h, [.82, .74, .9, .8, .92], '#430b22');
    c.fillStyle = '#430b22';
    for (const [x, s] of [[.16, 1], [.22, .7], [.12, .62]]) { c.beginPath(); c.moveTo(w * x, h * (.8 - .26 * s)); c.lineTo(w * x + h * .06 * s, h * .82); c.lineTo(w * x - h * .06 * s, h * .82); c.fill(); }
  },
  video(c, w, h) {
    c.fillStyle = grad(c, 0, 0, 0, h, '#1c0612', '#5b1130', '#a62843'); c.fillRect(0, 0, w, h);
    c.fillStyle = '#f7d9b0'; c.beginPath(); c.arc(w * .3, h * .3, h * .1, 0, 7); c.fill();
    c.fillStyle = '#2b0716'; c.fillRect(0, h * .6, w, h * .4);
    c.fillStyle = 'rgba(247,217,176,.5)';
    for (let i = 0; i < 9; i++) { const y = h * (.63 + i * .032), k = w * (.09 - i * .005) * (i % 2 ? .6 : 1); c.fillRect(w * .3 - k, y, k * 2, h * .011); }
    c.fillStyle = 'rgba(255,244,236,.95)'; c.beginPath(); c.arc(w * .5, h * .48, h * .17, 0, 7); c.fill(); tri(c, w * .5, h * .48, h * .09, C.crimson);
    c.fillStyle = 'rgba(255,244,236,.35)'; rr(c, w * .07, h * .88, w * .86, h * .026, h * .013); c.fill();
    c.fillStyle = C.gold; rr(c, w * .07, h * .88, w * .36, h * .026, h * .013); c.fill();
  },
  audio(c, w, h) {
    c.fillStyle = grad(c, 0, 0, w, h, '#fbe7df', '#efc4bd'); c.fillRect(0, 0, w, h);
    const r = Math.min(h * .26, w * .13), x = w * .07 + r;
    c.fillStyle = C.crimson; c.beginPath(); c.arc(x, h * .5, r, 0, 7); c.fill(); tri(c, x, h * .5, r * .5, C.paper);
    const n = 26, x0 = x + r + w * .05, bw = (w * .93 - x0) / n;
    for (let i = 0; i < n; i++) { const k = h * (.1 + .3 * Math.abs(Math.sin(i * .9) * Math.cos(i * .37 + .6))); c.fillStyle = i < 11 ? C.crimson : 'rgba(90,17,48,.4)'; rr(c, x0 + i * bw, h * .5 - k, bw * .52, k * 2, bw * .26); c.fill(); }
  },
  file(c, w, h) {
    c.fillStyle = grad(c, 0, 0, w, h, '#fffaf4', '#f3e2cf'); c.fillRect(0, 0, w, h);
    c.fillStyle = C.wine; c.fillRect(w * .1, h * .1, w * .52, h * .05);
    c.fillStyle = 'rgba(58,10,28,.28)';
    [.8, .74, .8, .6].forEach((k, i) => c.fillRect(w * .1, h * (.21 + i * .055), w * k, h * .02));
    [.24, .42, .33, .58, .72].forEach((k, i) => { c.fillStyle = i === 4 ? C.crimson : C.brass; c.fillRect(w * (.1 + i * .165), h * (.86 - k * .42), w * .12, h * k * .42); });
    c.fillStyle = C.wine; c.fillRect(w * .1, h * .87, w * .8, h * .008);
  },
  text(c, w, h) {
    c.fillStyle = grad(c, 0, 0, w, h, '#8f1433', '#56102a'); c.fillRect(0, 0, w, h);
    c.fillStyle = C.gold; c.beginPath(); c.arc(w * .15, h * .25, h * .1, 0, 7); c.fill();
    c.fillStyle = C.paper; rr(c, w * .27, h * .2, w * .36, h * .08, h * .04); c.fill();
    c.fillStyle = 'rgba(255,244,236,.55)';
    [.84, .76, .84, .5].forEach((k, i) => { rr(c, w * .08, h * (.45 + i * .125), w * k, h * .055, h * .027); c.fill(); });
  }
};

export function plane(c, x, y, s, fill) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = fill;
  c.beginPath(); c.moveTo(1, -.82); c.lineTo(-1, -.06); c.lineTo(-.34, .2); c.lineTo(.62, -.5); c.lineTo(-.1, .3); c.lineTo(.5, .74); c.closePath(); c.fill();
  c.globalAlpha *= .72; c.beginPath(); c.moveTo(-.34, .2); c.lineTo(-.2, .78); c.lineTo(.06, .44); c.lineTo(-.1, .3); c.closePath(); c.fill(); c.restore();
}

// Phone screen: one link goes in, the files come back.
export function phone(c, w, h) {
  const F = (px, b) => { c.font = `${b || 400} ${px}px Commissioner, sans-serif`; };
  c.fillStyle = grad(c, 0, 0, 0, h, '#2b0716', '#4a0e26'); c.fillRect(0, 0, w, h);
  c.fillStyle = '#1f0510'; c.fillRect(0, 0, w, 190);
  c.fillStyle = C.gold; c.beginPath(); c.arc(82, 126, 38, 0, 7); c.fill(); plane(c, 80, 127, 21, C.wine);
  c.fillStyle = C.paper; F(28, 650); c.fillText('Save Restricted Content Bot', 138, 120);
  c.fillStyle = '#d9b5ac'; F(24); c.fillText('bot', 138, 153);
  c.fillStyle = '#8f1433'; rr(c, 150, 226, w - 180, 96, 30); c.fill();
  c.fillStyle = C.paper; F(30, 500); c.fillText('t.me/channel/214', 184, 284);
  const media = (k, y, mw, mh, cap) => {
    c.fillStyle = C.paper; rr(c, 30, y, mw + 20, mh + 74, 30); c.fill();
    c.save(); rr(c, 40, y + 10, mw, mh, 22); c.clip(); c.translate(40, y + 10); art[k](c, mw, mh); c.restore();
    c.fillStyle = C.wine; F(28, 600); c.fillText(cap, 60, y + mh + 52);
  };
  media('photo', 352, 440, 290, 'Photo saved');
  media('video', 740, 440, 240, 'Video saved');
  media('audio', 1078, 440, 100, 'Voice note saved');
}
