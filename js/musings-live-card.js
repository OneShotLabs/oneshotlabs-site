// OneShotLines Musings card: the three record screens on the cover read the live OneShotLines feed,
// the same feed as the /ai board and the essay. The cover photo has blank screens; each record is
// HTML mapped onto its screen's four corners (perspective-correct), so it updates whenever the
// feed does and never needs a new image or a deploy. The markup ships with the last known record,
// so a slow or failed feed still shows real numbers.
(() => {
  const cards = document.querySelectorAll('.olc');
  if (!cards.length) return;
  const PLATE_W = 1500, PLATE_H = 1000;

  // Homography helpers (same as the essay's wall).
  const adj = m => [m[4]*m[8]-m[5]*m[7], m[2]*m[7]-m[1]*m[8], m[1]*m[5]-m[2]*m[4], m[5]*m[6]-m[3]*m[8], m[0]*m[8]-m[2]*m[6], m[2]*m[3]-m[0]*m[5], m[3]*m[7]-m[4]*m[6], m[1]*m[6]-m[0]*m[7], m[0]*m[4]-m[1]*m[3]];
  const mul = (a, b) => { const c = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { let t = 0; for (let k = 0; k < 3; k++) t += a[3*i+k] * b[3*k+j]; c[3*i+j] = t; } return c; };
  const basis = (x1, y1, x2, y2, x3, y3, x4, y4) => { const m = [x1, x2, x3, y1, y2, y3, 1, 1, 1], a = adj(m), v = [a[0]*x4+a[1]*y4+a[2], a[3]*x4+a[4]*y4+a[5], a[6]*x4+a[7]*y4+a[8]]; return mul(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); };
  const matrix3d = (w, h, q) => { let t = mul(basis(q[0][0], q[0][1], q[1][0], q[1][1], q[3][0], q[3][1], q[2][0], q[2][1]), adj(basis(0, 0, w, 0, 0, h, w, h))); t = t.map(x => x / t[8]); return `matrix3d(${t[0]},${t[3]},0,${t[6]},${t[1]},${t[4]},0,${t[7]},0,0,1,0,${t[2]},${t[5]},0,${t[8]})`; };

  // Place each screen once (plate coordinates), then fit the whole plate layer to the cover the way
  // the <img> is fitted (object-fit: cover + its object-position), on every resize.
  cards.forEach(card => {
    card.querySelectorAll('.olc-scr').forEach(s => {
      const w = +s.dataset.w, h = +s.dataset.h, q = JSON.parse(s.dataset.q);
      s.style.width = w + 'px'; s.style.height = h + 'px'; s.style.transform = matrix3d(w, h, q);
    });
    const img = card.parentElement.querySelector('img'), layer = card.querySelector('.olc-layer');
    const fit = () => {
      const W = card.clientWidth, H = card.clientHeight; if (!W || !H) return;
      const s = Math.max(W / PLATE_W, H / PLATE_H);
      const pos = (getComputedStyle(img).objectPosition || '50% 50%').split(' ');
      const pct = (v, free) => v.endsWith('%') ? free * parseFloat(v) / 100 : parseFloat(v) || 0;
      const x = pct(pos[0] || '50%', W - PLATE_W * s), y = pct(pos[1] || '50%', H - PLATE_H * s);
      layer.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      card.classList.add('is-ready');
    };
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(card); else addEventListener('resize', fit);
    if (img && !img.complete) img.addEventListener('load', fit, { once: true });
  });

  // Live records. Locally (and on deploy previews) the feed cannot be read cross-origin, so the
  // site's sample copy stands in, as on /ai.
  const FEED = location.hostname === 'oneshotlens.com' ? 'https://oneshotlines.com/assets/lines-feed.json' : '/assets/lines/feed-sample.json';
  const rec = t => t && Number.isInteger(t.W) && Number.isInteger(t.L) ? (t.P ? `${t.W}–${t.L}–${t.P}` : `${t.W}–${t.L}`) : null;
  const through = f => { const d = new Date(f.generatedAt); return isNaN(d) ? '' : 'Through ' + d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'America/Chicago' }); };
  fetch(FEED, { credentials: 'omit' }).then(r => r.ok ? r.json() : null).then(f => {
    if (!f || f.schemaVersion !== 1 || !f.season) return;
    const t = through(f);
    cards.forEach(card => card.querySelectorAll('.olc-scr').forEach(s => {
      const r = rec(f.season[s.dataset.kind]); if (!r) return;
      s.querySelector('.b').textContent = r;
      if (t) s.querySelector('.s').textContent = t;
    }));
  }).catch(() => {});
})();
