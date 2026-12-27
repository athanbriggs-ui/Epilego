// Packs every page into one file, preview/index.html, for the private claude.ai preview link,
// where moving between separate pages may not work. The real site doesn't use this.
// Run `node build.js` first, then `node preview.js`.
const fs = require('fs');
const names = ['index', 'hoodie', 'tee', 'sweats', 'founding-set', 'privacy', 'thank-you', '404'];
const body = n => fs.readFileSync(n + '.html', 'utf8').match(/<body[^>]*>([\s\S]*?)<script src="js\/products/)[1];
const title = n => fs.readFileSync(n + '.html', 'utf8').match(/<title>(.*?)<\/title>/)[1];
const search = 'Preview of the Epilego clothing store website. A visitor browses the black MT 28:19 tee, hoodie and sweats on their own product pages, picks sizes, fills a bag, and reads what each part of the print means. White, black and navy, with a logo page transition and a cloth ribbon bookmark that grows as you scroll. Also: online shop, streetwear store, pre-order page.';

const motion = ['vendor/gsap.min', 'vendor/ScrollTrigger.min', ...['press', 'bag', 'reveal', 'light-words', 'scramble', 'magnetic', 'magnifier'].map(m => 'motion/' + m)].map(f => `<script src="js/${f}.js"></script>`).join('\n');

const router = `{
  const pages = [...document.querySelectorAll('template[data-page]')];
  const find = n => pages.find(t => t.dataset.page === n);
  let now = 'index', moving = false;
  const places = {}; // where the reader was on each page, for the Back button
  try { history.scrollRestoration = 'manual'; } catch {}
  addEventListener('scroll', () => { places[now] = scrollY; }, { passive: true });
  const show = name => {
    now = name;
    const t = find(name);
    document.title = t.dataset.title;
    document.getElementById('app').className = name === 'index' ? 'hero-in' : '';
    document.getElementById('app').replaceChildren(t.content.cloneNode(true));
    document.getElementById('site-js')?.remove();
    const s = document.createElement('script');
    s.id = 'site-js'; s.src = 'js/site.js';
    s.onload = () => dispatchEvent(new Event('epilego:page'));
    document.body.append(s);
    scrollTo({ top: 0, behavior: 'instant' });
    const h1 = document.querySelector('h1');
    h1.tabIndex = -1;
    if (!document.querySelector('dialog[open]')) h1.focus({ preventScroll: true });
  };
  const route = () => {
    const before = now, was = { ...places };
    const h = location.hash.slice(1);
    if (h !== 'index' && find(h)) { if (now !== h) { show(h); if (!moving) scrollTo({ top: was[h] || 0, behavior: 'instant' }); } return; }
    if (now !== 'index' && (!h || h === 'index' || h === 'top' || !document.getElementById(h))) show('index');
    if (!moving && before !== now) { scrollTo({ top: was.index || 0, behavior: 'instant' }); return; }
    if (h) document.getElementById(h)?.scrollIntoView({ behavior: 'instant' });
  };
  // transition.js calls this to change page behind the cover.
  const parse = href => { const m = href.match(/([\\w-]+)\\.html(?:#([\\w-]+))?$/); return m && find(m[1]) ? m : ['', 'index']; };
  window.epilegoGo = href => {
    moving = true; setTimeout(() => { moving = false; }, 100);
    const m = parse(href), to = m[2] || (m[1] === 'index' ? 'top' : m[1]);
    document.getElementById('bag')?.close();
    document.getElementById('founder')?.close();
    if (location.hash === '#' + to) { route(); if (!m[2]) scrollTo({ top: 0, behavior: 'instant' }); }
    else { location.hash = to; route(); }
  };
  window.epilegoGo.here = href => parse(href)[1] === now;
  addEventListener('hashchange', route);
  show('index');
  route();
}`;
const head = fs.readFileSync('index.html', 'utf8').match(/^[\s\S]*?<\/head>/)[0].replace('</title>', `</title>\n<meta name="claude:search" content="${search}">`);
fs.mkdirSync('preview', { recursive: true });
fs.writeFileSync('preview/index.html', `${head}\n<body>\n<div id="app"></div>\n${names.map(n => `<template data-page="${n}" data-title="${title(n)}">${body(n)}</template>`).join('\n')}\n<script src="js/products.js"></script>\n<script>${router}</script>\n<script src="js/motion/flow.js"></script>\n<script src="js/transition.js"></script>\n${motion}\n</body>\n</html>\n`);
