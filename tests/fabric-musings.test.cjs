const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
test('Fabric publishes ten archived chapters and the approved model history', () => {
  const html = read('musings/the-fabric/index.html');
  const frames=(html.match(/class="frame"/g) || []).length;
  assert.equal(frames,10);
  assert.equal((html.match(/data-slide="/g) || []).length, frames);
  assert.match(html, new RegExp(`${frames} of ${frames}:`));
  assert.match(html, /October 27, 2026 · live site capture/);
  assert.match(html, /October 2, 2026 · previous iteration/);
  assert.match(html, /I began the idea with Claude Sonnet, developed the current design in ChatGPT Astra 6, and completed the finishing polish in Opus 5.5\./);
  assert.doesNotMatch(html, /localhost|127\.0\.0\.1/i);
  for (const m of html.matchAll(/(?:src|href)="(\/assets\/[^"?]+)/g)) {
    assert.ok(fs.existsSync(path.join(root, m[1])), `Missing ${m[1]}`);
  }
  // The SEO build normalizes the article permalink to its directory URL.
  const trailing = path.basename(root) === 'dist' ? '/' : '';
  assert.ok(html.includes(`rel="canonical" href="https://oneshotlens.com/musings/the-fabric${trailing}"`));
  assert.match(read('netlify.toml'), /from = "\/musings\/the-fabric"[\s\S]*?status = 200/);
});
test('Evolutions leads and Perspectives remain grouped without preview controls', () => {
  const html = read('musings.html');
  const section = html.match(/<section id="perspectives"[\s\S]*?<\/section>/)[0];
  assert.match(section, /Leveraging the Intelligence Within Your Business/);
  assert.match(section, /A Technology for Human Ambition/);
  assert.ok(html.indexOf('class="evolutions"') < html.indexOf('id="perspectives"'));
  assert.doesNotMatch(html, /TYPOGRAPHY STUDY|Ideas taking shape|A MUSINGS SPECIAL/);
});

test('Fabric timeline preserves the earlier slides and opens the December chapter', () => {
  const html = read('musings/the-fabric/index.html');
  const ids = Array.from(html.matchAll(/id="phase-(\d+)"/g), m => Number(m[1]));
  const tabs = Array.from(html.matchAll(/data-slide="(\d+)"/g), m => Number(m[1])+1);
  assert.deepEqual(ids, [1,2,3,4,5,6,7,8,9,10]);
  assert.deepEqual(tabs, ids);
  assert.match(html, /08-fabric-rewoven-2026-11-09.png/);
  assert.match(html, /09-fabric-in-motion-2026-12-13.png/);
  assert.match(html, /9 of 10: A thread of light/);
  assert.match(html, /10 of 10: Between the threads/);
  assert.match(html, /AUG — DEC 2026/);
  assert.doesNotMatch(read('assets/fabric-feature/slideshow-next.js'), /createElement\('figure'\)/);
});
