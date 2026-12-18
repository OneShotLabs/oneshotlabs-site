const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const page = read('career.html');
const css = read('career-intelligence/styles.css');
const app = read('career-intelligence/app.js');

test('Career integrates the interactive portfolio after the Credit Book', () => {
  const start = page.indexOf('id="appliedIntelligenceSection"');
  assert.ok(page.indexOf('data-credit-book') > 0 && page.indexOf('data-credit-book') < start);
  assert.ok(start < page.indexOf('class="site-footer"'));
  assert.doesNotMatch(page, /career-intelligence-frame|career-intelligence-activate/);
  assert.match(page, /href="career-intelligence\/styles\.css\?v=\d+"/);
  assert.match(page, /src="career-intelligence\/app\.js\?v=\d+" defer/);
  assert.match(read('career-intelligence/index.html'), /url=\/career#appliedIntelligenceSection/);
  assert.match(page, /<h2 id="ais-title">Applied Intelligence<br>Systems<\/h2>/);
  assert.match(css, /\.osl-site\s*\{\s*--ink:\s*#1d2f4e/i);
  assert.match(css, /--serif:"Newsreader"/);
  assert.match(css, /font-family: 'Newsreader';\s*font-style: normal/);
  for (const name of ['newsreader', 'source-sans-3', 'source-code-pro']) {
    assert.equal(read('career-intelligence/' + name + '.woff2').slice(0,4), 'wOF2');
  }
});

test('The workflow index, proof and architecture map share the approved records', () => {
  const ids = [...app.matchAll(/num: "(\d+)", title: "/g)].map(match => Number(match[1]));
  assert.deepEqual(ids, [1,2,3,4,5,6,7,8,9,10]);
  assert.equal([...app.matchAll(/num: "\d+", name: "/g)].length, 5);
  assert.doesNotMatch(page, /I built ten AI workflows|Explore the ten workflows|Illustrative deal|caseFilm|liveDealStrip|tryReview/i);
  assert.doesNotMatch(app, /playLabel|renderDeal|caseFilm|liveDealStrip|theatre|paintScene|stop\(\)/);
  assert.match(page, /A portfolio of applied intelligence systems/);
  assert.ok(page.includes('The standard remains high.') && page.includes('The path from idea to execution compresses every day.'));
  for (const value of ['$12.20M', '$1.05M', '1.23x', '72.93%', '$43.26M', '$16.73M']) assert.ok(app.includes(value));
  assert.match(page, /25-node map/);
  for (const id of ['workflowsGrid','toggleAllIndexBtn','fullMapPanel','mapBoard']) {
    assert.ok(page.includes('id="' + id + '"') && app.includes('#' + id));
  }
  assert.match(app, /toggleProofBtn/);
  assert.match(app, /IntersectionObserver/);
  assert.match(app, /prefers-reduced-motion/);
});

test('Career keeps both v19.1 sources and the narration and replay controls', () => {
  const sources = [...page.matchAll(/<source src="([^"]+\.mp4)"/g)].map(m => m[1]);
  assert.deepEqual(sources, ['4k','1080p'].map(size => 'assets/video/OneShotLens-v19.1-' + size + '.mp4'));
  for (const file of sources) assert.ok(fs.statSync(path.join(__dirname,'..',file)).size > 0);
  assert.match(page, /<track kind="captions" src="assets\/video\/OneShotLens-v19\.1\.en\.vtt" srclang="en"/);
  assert.match(read('assets/video/OneShotLens-v19.1.en.vtt'), /^WEBVTT/);
  for (const control of ['career-film-replay','career-film-audio']) assert.ok(page.includes('id="' + control + '"'));
});
