/* Opening splash: "The Line". The page opens at 3.4 seconds and has settled
   by 4.6. First visit only.
   A tap, Escape or the Skip button leaves at once. */
(() => {
  const splash = document.getElementById('splash');
  if (!splash) return;
  const get = id => document.getElementById(id);
  const skip = get('intro-skip');
  const header = document.querySelector('.site-header');
  const background = [header, get('smooth-wrapper')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SEEN = 'oneshot-line-intro-seen';

  // Milliseconds from the moment the typefaces are ready.
  const T = { quote:100, clause:700, hustle:1650, line:2050, leave:3400, end:4560 };
  const FONT_WAIT = 1200;
  const LAND = 'cubic-bezier(.16,1,.3,1)';
  const GLIDE = 'cubic-bezier(.62,0,.16,1)';

  const pending = new Set();
  let playing = false;
  let hadFocus = false;
  let arriving = [];                  // page elements being animated into place

  function after(callback, delay) {
    const id = window.setTimeout(() => { pending.delete(id); callback(); }, delay);
    pending.add(id);
  }
  function move(element, frames, duration, easing = 'linear', delay = 0) {
    return element.animate(frames, { duration, easing, delay, fill:'both' });
  }

  // Each line drops from the one above it and settles, without a bounce.
  function cascade(element, from, duration, delay) {
    move(element, [{ transform:`translateY(${from})` }, { transform:'translateY(0)' }], duration, LAND, delay);
    move(element, [{ opacity:0 }, { opacity:1 }], duration * .5, 'ease-out', delay);
  }

  function openPage() {
    hadFocus = hadFocus || document.activeElement === skip;
    skip.hidden = true;
    background.forEach(element => { if (element) element.inert = false; });
    document.body.style.overflow = '';
    splash.classList.add('is-leaving');
  }

  function finish() {
    pending.forEach(clearTimeout);
    pending.clear();
    playing = false;
    arriving.forEach(animation => animation.cancel());
    arriving = [];
    splash.style.display = 'none';
    document.documentElement.classList.add('no-splash');
    if (hadFocus) {
      const heading = get('launch-film-heading');
      heading.tabIndex = -1;
      heading.focus({ preventScroll:true });
    }
  }

  function dismiss() {
    if (!playing) return;
    playing = false;
    pending.forEach(clearTimeout);
    pending.clear();
    openPage();
    move(splash, [{ opacity:1 }, { opacity:0 }], 180);
    after(finish, 180);
  }

  // The line the letters stand on.
  function baseline(element) {
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0';
    element.append(probe);
    const y = probe.getBoundingClientRect().bottom;
    probe.remove();
    return y;
  }
  // Where the header wordmark's own underline is painted, and its distance
  // from the letters above it.
  function headerRule() {
    const wordmark = document.querySelector('.site-header .logo-text');
    const box = wordmark.getBoundingClientRect();
    const y = box.bottom - 2.75;
    return { x:box.left, y, width:box.width, base:baseline(wordmark) };
  }
  // Chrome paints text on whole pixels, Safari on half pixels. Giving "hustle."
  // the wordmark's own sub-pixel position makes either browser round both alike.
  function alignQuote(target) {
    const offset = target.base - baseline(get('splash-hustle'));
    get('splash-quote').style.top = `${offset - Math.round(offset)}px`;
  }
  // The same bar beneath "hustle.": display weight, identical pixel gap.
  function hustleRule(target) {
    const box = get('splash-hustle').getBoundingClientRect();
    const weight = Math.max(3, Math.min(6, box.height * .024));
    return { x:box.left, y:Math.round(target.y) + Math.round(baseline(get('splash-hustle')) - target.base), sx:box.width / target.width, sy:weight / 2.3 };
  }
  const place = (r, sx = r.sx) => `translate(${r.x}px,${r.y}px) scale(${sx},${r.sy})`;

  function drawLine(target, from) {
    const line = get('splash-line');
    line.style.width = `${target.width}px`;
    line.style.opacity = 1;
    move(line, [{ transform:place(from, 0) }, { transform:place(from) }], 420, 'cubic-bezier(.22,.72,.18,1)');
    // Once the line is drawn, light travels along it a single time.
    move(line.firstElementChild, [{ transform:'translateX(-101%)' }, { transform:'translateX(101%)' }], 900, 'ease-in-out', 440);
    const run = from.sx * target.width;
    const glint = get('splash-glint');
    const size = Math.min(1.1, run / 420);     // keeps the light inside the line
    const inset = 75 * size;
    move(glint, [
      { transform:`translate(${from.x + inset}px,${from.y + 2}px) scale(${size})` },
      { transform:`translate(${from.x + run - inset}px,${from.y + 2}px) scale(${size})` },
    ], 900, 'ease-in-out', 440);
    move(glint, [{ opacity:0 }, { opacity:1, offset:.3 }, { opacity:1, offset:.7 }, { opacity:0 }], 900, 'linear', 440);
  }

  function leave() {
    openPage();                       // before measuring: restores any scrollbar
    const line = get('splash-line');
    const field = get('splash-field');
    const target = headerRule();
    const from = hustleRule(target);
    line.style.width = `${target.width}px`;
    get('launch-film-hero').classList.add('hero-arriving');
    move(get('splash-quote'), [{ opacity:1 }, { opacity:0 }], 260, 'ease-out');
    move(get('splash-light'), [{ opacity:1 }, { opacity:0 }], 460, 'ease-in-out');
    move(line, [{ transform:place(from) }, { transform:place({ ...target, sx:1, sy:1 }) }], 580, GLIDE, 40);
    move(field, [
      { clipPath:'inset(0px 0px 0px 0px)' },
      { clipPath:`inset(0px 0px ${window.innerHeight - header.offsetHeight}px 0px)` },
    ], 580, GLIDE, 70);
    move(field, [{ opacity:1 }, { opacity:0 }], 80, 'linear', 650);
    arrive();
    after(finish, T.end - T.leave);
  }

  // The name rises out of the line that has just landed, the star turns into
  // place, and the headline continues the quote's cascade.
  function arrive() {
    const page = (selector, frames, duration, delay, easing = LAND) =>
      document.querySelectorAll(selector).forEach(element => arriving.push(move(element, frames, duration, easing, delay)));
    const fade = [{ opacity:0 }, { opacity:1 }];
    page('.site-header .logo-text-glyphs', [
      { transform:'translateY(100%)', clipPath:'inset(-10% -5% 100% -5%)' },
      { transform:'translateY(0%)', clipPath:'inset(-10% -5% 0% -5%)' },
    ], 480, 640);
    page('.site-header .logo-icon', fade, 260, 640, 'ease-out');
    page('.site-header .os-blades', [{ rotate:'-90deg' }, { rotate:'0deg' }], 520, 640);
    page('.site-header .nav, .site-header .nav-toggle', fade, 360, 760, 'ease-out');
    const drop = [{ transform:'translateY(-.35em)' }, { transform:'translateY(0)' }];
    page('.launch-film-heading', drop, 620, 420);
    page('.launch-film-heading', fade, 310, 420, 'ease-out');
    page('.positioning-bridge-explanation', drop, 620, 540);
    page('.positioning-bridge-explanation', fade, 310, 540, 'ease-out');
  }

  function run() {
    if (!playing) return;
    const target = headerRule();      // measured at rest, before anything moves
    alignQuote(target);
    const from = hustleRule(target);
    const clauses = document.querySelectorAll('.splash-clause');
    move(get('splash-light'), [{ opacity:0 }, { opacity:1 }], 1100, 'ease-out');
    // The quote falls into place clause by clause: one line at a time on
    // desktop, a pair of lines at a time where each clause wraps on a phone.
    clauses.forEach((clause, index) => cascade(clause, '-.7em', 760, T.quote + index * T.clause));
    cascade(get('splash-hustle'), '-.42em', 560, T.hustle);
    after(() => drawLine(target, from), T.line);
    after(leave, T.leave);
  }

  function play() {
    playing = true;
    skip.hidden = false;
    background.forEach(element => { if (element) element.inert = true; });
    skip.classList.add('is-resting');
    skip.focus({ preventScroll:true });
    document.body.style.overflow = 'hidden';
    let started = false;
    const start = () => { if (!started) { started = true; run(); } };
    after(start, FONT_WAIT);
    if (document.fonts) Promise.all([
      document.fonts.load('600 100px "Bodoni Moda"', 'hustle.'),
      document.fonts.load('italic 400 40px "Spectral"', 'Good'),
    ]).then(start, start);
  }

  splash.addEventListener('click', dismiss);
  // Turning a phone mid-splash would strand the line, so go to the page.
  const width = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth !== width) dismiss(); });
  skip.addEventListener('click', dismiss);
  document.addEventListener('keydown', event => {
    skip.classList.remove('is-resting');
    if (playing && event.key === 'Escape') { event.preventDefault(); dismiss(); }
  });

  const replay = /[?&]intro=replay\b/.test(window.location.search);
  let seen = false;
  try { seen = Boolean(localStorage.getItem(SEEN)); } catch {}
  if (reduced || (seen && !replay)) {
    skip.hidden = true;
    splash.style.display = 'none';
    return;
  }
  try { localStorage.setItem(SEEN, '1'); } catch {}
  play();
})();
