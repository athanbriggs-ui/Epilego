// Packs every page into one file, preview/index.html, for the private claude.ai preview link,
// where moving between separate pages may not work. The real site doesn't use this.
// Run `node build.js` first, then `node preview.js`.
const fs = require('fs');
const names = ['index', 'hoodie', 'tee', 'sweats', 'founding-set', 'privacy', 'thank-you', '404'];
const body = n => fs.readFileSync(n + '.html', 'utf8').match(/<body[^>]*>([\s\S]*?)<script src="js\/products/)[1];
const title = n => fs.readFileSync(n + '.html', 'utf8').match(/<title>(.*?)<\/title>/)[1];
const search = 'Preview of the Epilego clothing store website. A visitor browses the black MT 28:19 tee, hoodie and sweats on their own product pages, picks sizes, fills a bag, and reads what each part of the print means. Linen, navy and black, with a cloth ribbon bookmark that grows as you scroll. Also: online shop, streetwear store, pre-order page.';

const router = `{
  const pages = [...document.querySelectorAll('template[data-page]')];
  const find = n => pages.find(t => t.dataset.page === n);
  let now = 'index';
  const show = name => {
    now = name;
    const t = find(name);
    document.title = t.dataset.title;
    document.getElementById('app').replaceChildren(t.content.cloneNode(true));
    document.getElementById('site-js')?.remove();
    const s = document.createElement('script');
    s.id = 'site-js'; s.src = 'js/site.js';
    document.body.append(s);
    scrollTo({ top: 0, behavior: 'instant' });
  };
  const route = () => {
    const h = location.hash.slice(1);
    if (h !== 'index' && find(h)) { if (now !== h) show(h); return; }
    if (now !== 'index' && (!h || h === 'index' || h === 'top' || !document.getElementById(h))) show('index');
    if (h) document.getElementById(h)?.scrollIntoView({ behavior: 'instant' });
  };
  document.addEventListener('click', e => {
    const m = e.target.closest?.('a[href]')?.href.match(/([\\w-]+)\\.html(?:#([\\w-]+))?$/);
    if (!m || !find(m[1])) return;
    e.preventDefault();
    const to = m[2] || (m[1] === 'index' ? 'top' : m[1]);
    document.getElementById('bag')?.close();
    if (location.hash === '#' + to) { route(); scrollTo({ top: 0, behavior: 'instant' }); } else location.hash = to;
  });
  addEventListener('hashchange', route);
  show('index');
  route();
}`;
const head = fs.readFileSync('index.html', 'utf8').match(/^[\s\S]*?<\/head>/)[0].replace('</title>', `</title>\n<meta name="claude:search" content="${search}">`);
fs.mkdirSync('preview', { recursive: true });
fs.writeFileSync('preview/index.html', `${head}\n<body>\n<div id="app"></div>\n${names.map(n => `<template data-page="${n}" data-title="${title(n)}">${body(n)}</template>`).join('\n')}\n<script src="js/products.js"></script>\n<script>${router}</script>\n</body>\n</html>\n`);
