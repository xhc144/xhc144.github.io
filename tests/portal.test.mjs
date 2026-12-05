import assert from 'node:assert/strict';
import fs from 'node:fs';

const root = new URL('../', import.meta.url);
const read = name => fs.readFileSync(new URL(name, root), 'utf8');
const home = read('docs/navigation.html');
const index = JSON.parse(home.match(/id="index-data">([\s\S]*?)<\/script>/)[1]);
const hrefs = [...home.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(match => match[1]);
const required = ['repos/', 'materials/', 'translations/',
  'https://xhc144.github.io/open-friend-tree/',
  'https://xhc144.github.io/gd-math-results/',
  'https://xhc144.github.io/algebraic-geometry-corpus/',
  'http://106.55.36.106/', 'https://guanhengsoft.com/personal/'];
for (const url of required) {
  assert(hrefs.includes(url), 'Missing visible homepage link: ' + url);
  assert(index.some(item => item.u === url), 'Missing searchable homepage link: ' + url);
}
assert.equal(new Set(index.map(item => item.u)).size, index.length, 'No duplicate search destinations');
assert(index.some(item => item.t === '个人主页'));
assert(!home.includes('106.55.36.106/personal/'));
const redirect = read('docs/index.html');
assert(redirect.includes('<link rel="canonical" href="https://guanhengsoft.com/personal/">'));
assert(!redirect.includes('access-gate'));
assert(!/[?]{2,}|\uFFFD/.test(home), 'Homepage has no corrupted Chinese labels');
for (const file of ['docs/404.html', 'docs/navigation.html', 'docs/repos/index.html', 'docs/materials/index.html', 'docs/translations/index.html']) {
  const text = read(file);
  assert(!text.includes('access-gate'), file + ': can be opened without a visitor password');
  assert(!/href="[^\"]*claude-lab\//.test(text), file + ': no dead laboratory navigation');
  if (!['docs/404.html', 'docs/navigation.html'].includes(file)) {
    assert(/class="site-home"[^>]*>[\s\S]*?<svg\b/.test(text), file + ': stable vector brand');
    assert(text.includes('site.css?v=20261116-nav'), file + ': refreshed shared stylesheet');
  }
}
console.log('Homepage navigation: Required destinations visible and searchable; dead links excluded; shared vector brand present');
