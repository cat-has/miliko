const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const exists = (p) => fs.existsSync(path.join(root, p.split('#')[0].split('?')[0]));

test('JSON files parse', () => {
  for (const f of ['manifest.webmanifest', 'manifest.json', 'config.json', 'data/portfolio.json', 'data/feature-flags.json', 'data/analytics-config.json', 'vercel.json', 'firebase.json', 'package.json']) {
    assert.doesNotThrow(() => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')), f);
  }
});

test('manifest icons and shortcuts exist', () => {
  const m = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
  for (const i of m.icons) assert.ok(exists(i.src), i.src);
  assert.strictEqual(m.start_url.startsWith('./'), true);
  assert.strictEqual(m.scope, './');
});

test('local files referenced by index.html exist', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const refs = [...html.matchAll(/(?:href|src)="([^"#:]+?)"/g)].map((m) => m[1]).filter((r) => !r.startsWith('http') && !r.startsWith('//'));
  for (const r of refs) assert.ok(exists(r), r);
});

test('service worker precache entries exist', () => {
  const sw = fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8');
  const lists = [...sw.matchAll(/const (?:CORE|OPTIONAL)_ASSETS = \[([\s\S]*?)\]/g)];
  assert.ok(lists.length === 2);
  for (const l of lists) for (const m of l[1].matchAll(/'([^']+)'/g)) if (m[1] !== './') assert.ok(exists(m[1]), m[1]);
});

test('no references to the old githubbest729 account', () => {
  for (const f of ['index.html', 'app.js', 'config.json', 'sitemap.xml', 'robots.txt']) {
    assert.ok(!fs.readFileSync(path.join(root, f), 'utf8').includes('githubbest729'), f);
  }
});
