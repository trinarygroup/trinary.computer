import { globSync, readFileSync, statSync } from 'node:fs';
import assert from 'node:assert/strict';
import { glossary } from '../src/glossary.ts';
import { parseHTML, parseXML } from './dom.mjs';

const origin = 'https://trinary.computer';
const read = path => readFileSync(`dist${path}`, 'utf8');
const files = new Set(globSync('**/*', { cwd: 'dist' }).map(name => '/' + name)
  .filter(path => statSync('dist' + path).isFile()));
const pages = new Map();
const redirects = new Map();
const editions = new Map();
const downloads = new Set();
const errors = [];
function check(condition, message) {
  if (!condition) errors.push(message);
}

for (const file of files) {
  if (!file.endsWith('.html')) continue;
  const path = file.replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, '');
  const html = read(file);
  const doc = parseHTML(html);
  check(!pages.has(path) && !redirects.has(path), `Duplicate route: ${path}`);
  const refresh = doc.querySelector('meta[http-equiv=refresh]')?.content;
  const canonical = doc.querySelectorAll('link[rel=canonical]');
  if (refresh) {
    const target = refresh.match(/^0;url=(\/.*)$/)?.[1];
    check(target && doc.querySelector('a')?.getAttribute('href') === target && !canonical.length, `${path}: malformed redirect`);
    redirects.set(path, target);
    continue;
  }
  pages.set(path, doc);
  const key = doc.documentElement.dataset.translationKey;
  const lang = doc.documentElement.lang;
  const edition = `${lang}:${key}`;
  check(key && !editions.has(edition), `${path}: missing or duplicate translation key`);
  editions.set(edition, path);
  check(canonical.length === 1 && canonical[0].getAttribute('href') === origin + path, `${path}: missing, duplicate or wrong canonical`);
  check(lang === (path.startsWith('/ru/') ? 'ru' : 'en'), `${path}: wrong lang`);
  check(doc.title.trim() && doc.querySelector('meta[name=description]')?.content.trim(), `${path}: missing metadata`);
  const route = path.replace(/^\/ru\//, '/');
  if (route === '/projects/ute/') {
    const ute = doc.querySelector('main astro-island .ute');
    check(ute?.querySelector('svg') && ute.querySelectorAll('tbody tr').length === 3, `${path}: missing UTE diagram or truth table`);
  }
  if (route === '/projects/setunws/') {
    check(doc.querySelectorAll('astro-island #setunws').length === 1, `${path}: missing Setun island`);
  }
  if (route === '/' || route.startsWith('/projects/sinchron/')) {
    check(doc.querySelectorAll('astro-island canvas').length === 1, `${path}: missing Sinchron island`);
  }
  if (route === '/' || route === '/projects/translator/') {
    check(doc.querySelectorAll('astro-island .machine-translator input').length === 6, `${path}: missing calculator island`);
  }
  if (route === '/' || route === '/projects/calendar/') {
    check(doc.querySelectorAll('astro-island #calendar_container').length === 1, `${path}: missing calendar island`);
  }
  if (route === '/projects/thencoder/') {
    check(doc.querySelectorAll('astro-island #encodesource').length === 1, `${path}: missing encoder island`);
  }
}

for (const [path, target] of redirects) check(pages.has(target), `${path}: unresolved redirect to ${target}`);

for (const [path, doc] of pages) {
  const lang = doc.documentElement.lang;
  const other = lang === 'en' ? 'ru' : 'en';
  const switches = doc.querySelectorAll('a[data-switch]');
  const href = switches[0]?.getAttribute('href');
  const target = pages.get(href);
  check(switches.length === 1 && switches[0].textContent.trim() && target?.documentElement.lang === other, `${path}: invalid switcher`);
  const alternates = doc.querySelectorAll('link[hreflang]');
  const key = doc.documentElement.dataset.translationKey;
  const translation = editions.get(`${other}:${key}`);
  const article = key?.startsWith('kb/');
  if (!article) check(translation, `${path}: missing ${other} edition`);
  if (article && /^kb\/[0-9a-f-]{36}$/.test(key)) {
    check(path === `${lang === 'ru' ? '/ru' : ''}/${key}`, `${path}: article UUID differs from translation key`);
  }
  if (translation) {
    check(href === translation, `${path}: wrong translation`);
    const alternate = (page, locale) => page.querySelector(`link[rel=alternate][hreflang="${locale}"]`)?.getAttribute('href');
    check(alternates.length === 2 && alternate(doc, lang) === origin + path && alternate(doc, other) === origin + href &&
      target && alternate(target, lang) === origin + path && target.querySelector('a[data-switch]')?.getAttribute('href') === path,
      `${path}: nonreciprocal translation`);
  } else {
    const section = path.includes('/kb/') ? 'kb' : 'projects';
    check(!alternates.length, `${path}: hreflang without translation`);
    check(href === `${other === 'ru' ? '/ru' : ''}/${section}/`, `${path}: wrong language fallback`);
  }
  for (const element of doc.querySelectorAll('[href], [src], [poster], [action]')) {
    for (const attr of ['href', 'src', 'poster', 'action']) {
      const value = element.getAttribute(attr);
      if (value === null) continue;
      const url = new URL(value, origin + path);
      if (url.origin !== origin) continue;
      const dest = decodeURIComponent(url.pathname);
      const page = pages.get(dest);
      check(!!value && (page || (files.has(dest) && !redirects.has(dest.replace(/\.html$/, '')))), `${path}: broken ${attr} ${value}`);
      // Archive articles may explicitly cite originals in the other language.
      if (!article && page && element.matches('main a')) {
        check(page.documentElement.lang === lang, `${path}: unexpected language change to ${dest}`);
      }
      if (url.hash && page) {
        const id = decodeURIComponent(url.hash.slice(1));
        check(page.getElementById(id) || Array.from(page.getElementsByName(id)).some(el => el.localName === 'a'),
          `${path}: missing fragment ${value}`);
      }
      if (dest.endsWith('.pdf')) downloads.add(dest);
    }
  }
}
for (const path of ['/glossary/', '/ru/glossary/']) {
  const doc = pages.get(path);
  assert.ok(doc, `Missing ${path}`);
  const lang = doc.documentElement.lang;
  const headings = [...doc.querySelectorAll('main h3[id]')];
  assert.deepEqual(headings.map(h => h.id).sort(), Object.keys(glossary).sort(), `${path}: missing or duplicate terms`);
  const titles = headings.map(h => h.querySelector('a').textContent);
  assert.deepEqual(titles, [...titles].sort(new Intl.Collator(lang).compare), `${path}: incorrect term order`);
  const letters = new Set(titles.map(title => title[0].toLocaleUpperCase(lang)));
  assert.deepEqual(Array.from(doc.querySelectorAll('main nav a'), a => a.textContent), [...letters], `${path}: incorrect alphabet`);
  for (const heading of headings) {
    const term = glossary[heading.id];
    const links = heading.parentElement.querySelectorAll('small a');
    assert.equal(heading.querySelector('a').textContent, term.title[lang]);
    assert.deepEqual(Array.from(links, a => a.hash.slice(1)), term.related ?? [], `${path}#${heading.id}: incorrect related terms`);
  }
}

const sitemap = parseXML(read('/sitemap.xml'));
const locations = Array.from(sitemap.querySelectorAll('url > loc'), el => el.textContent);
assert.deepEqual(locations.sort(), [...pages.keys()].map(path => origin + path).sort(), 'Sitemap must contain every canonical exactly once');
const feed = parseXML(read('/feed.xml'));
const links = Array.from(feed.querySelectorAll('item > link'), el => el.textContent);
assert.deepEqual(links.sort(), [...pages.keys()].filter(path => /\/kb\/[^/]+$/.test(path)).map(path => origin + path).sort());
check(read('/robots.txt').includes(origin + '/sitemap.xml'), 'Missing sitemap directive');
check(read('/CNAME').trim() === 'trinary.computer', 'Wrong Pages domain');
check(downloads.size >= 2 && [...downloads].every(path => read(path).startsWith('%PDF-')), 'Missing Setun PDFs');
if (errors.length) throw new Error(errors.join('\n'));
console.log(`Verified ${pages.size} pages, ${redirects.size} redirects and ${downloads.size} downloads.`);
