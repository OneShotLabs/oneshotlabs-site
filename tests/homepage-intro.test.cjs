const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../js/homepage-intro.js'), 'utf8');

function intro({ reduced = false, seen = false, search = '', blockedStorage = false } = {}) {
  const timers = new Map();
  const events = {};
  let nextId = 0;
  const document = { activeElement: null, addEventListener: (name, fn) => { events[name] = fn; } };
  const element = () => ({ style: {}, hidden: true, inert: false, offsetHeight: 96, classList: { add() {}, remove() {} },
    append() {}, remove() {}, animate() { return { cancel() {} }; }, getBoundingClientRect: () => ({ left: 10, bottom: 60, width: 100, height: 20 }),
    addEventListener(name, fn) { this[name] = fn; }, focus() { document.activeElement = this; } });
  const ids = Object.fromEntries(['splash', 'intro-skip', 'smooth-wrapper', 'splash-quote', 'splash-field', 'splash-light', 'splash-hustle', 'splash-line', 'splash-glint', 'launch-film-heading', 'launch-film-hero'].map(id => [id, element()]));
  ids['splash-line'].firstElementChild = element();
  const header = element();
  document.body = element();
  document.documentElement = element();
  document.getElementById = id => ids[id];
  document.querySelector = selector => selector === '.site-header' ? header : element();
  document.createElement = element;
  document.querySelectorAll = () => [element(), element()];
  const storage = new Map(seen ? [['oneshot-line-intro-seen', '1']] : []);
  const localStorage = blockedStorage
    ? { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } }
    : { getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value) };
  vm.runInNewContext(source, { document, Set, localStorage,
    window: { innerWidth: 390, innerHeight: 900, addEventListener(name, fn) { events[name] = fn; events.window = this; }, location: { search }, matchMedia: () => ({ matches: reduced }),
      setTimeout: (fn, ms) => { timers.set(++nextId, { fn, ms }); return nextId; } },
    clearTimeout: id => timers.delete(id),
  });
  // Runs timers in order of their due time until none remain.
  const drain = () => {
    let now = 0;
    const due = new Map();
    while (timers.size) {
      for (const [id, t] of timers) if (!due.has(id)) due.set(id, now + t.ms);
      const id = [...timers.keys()].sort((a, b) => due.get(a) - due.get(b))[0];
      now = due.get(id);
      timers.get(id).fn();
      timers.delete(id);
    }
    return now;
  };
  return { ids, header, document, events, timers, storage, drain };
}

const closed = h => {
  assert.equal(h.timers.size, 0);
  assert.equal(h.ids.splash.style.display, 'none');
  assert.equal(h.ids['intro-skip'].hidden, true);
  assert.equal(h.header.inert, false);
  assert.equal(h.ids['smooth-wrapper'].inert, false);
};

test('a first visit plays through and opens the page by itself', () => {
  const h = intro();
  assert.equal(h.ids['intro-skip'].hidden, false);
  assert.equal(h.header.inert, true);
  assert.equal(h.storage.get('oneshot-line-intro-seen'), '1');
  const total = h.drain();
  closed(h);
  assert.equal(h.document.activeElement, h.ids['launch-film-heading']);
  assert.ok(total <= 5800, 'under 4.6 seconds plus at most 1.2 s waiting for typefaces');
});

for (const [name, act] of [
  ['the Skip button', h => h.ids['intro-skip'].click()],
  ['a tap anywhere', h => h.ids.splash.click()],
  ['turning the phone', h => { h.events.window.innerWidth = 844; h.events.resize(); }],
  ['Escape', h => h.events.keydown({ key: 'Escape', preventDefault() {} })],
]) {
  test(`${name} restores the page at once`, () => {
    const h = intro();
    act(h);
    assert.equal(h.header.inert, false);
    assert.ok(h.drain() <= 200);
    closed(h);
    assert.equal(h.document.activeElement, h.ids['launch-film-heading']);
  });
}

for (const options of [{ reduced: true }, { seen: true }, { reduced: true, search: '?intro=replay' }]) {
  test(`intro is bypassed for ${JSON.stringify(options)}`, () => closed(intro(options)));
}

test('replay link and blocked storage still play the intro', () => {
  assert.ok(intro({ seen: true, search: '?intro=replay' }).timers.size > 0);
  assert.ok(intro({ blockedStorage: true }).timers.size > 0);
});
