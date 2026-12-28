// Builds every page from src/ and js/products.js. No packages needed: node build.js
const fs = require('fs');
const { PRODUCTS, SET } = require('./js/products.js');

const SITE_URL = '';      // e.g. 'https://epilego.com' once you own the domain (link previews and the sitemap need it)
const LAUNCHED = false;   // true lets search engines in

const read = f => fs.readFileSync(f, 'utf8');
const E = 'M22 34H296V98H266V94A28 28 0 0 0 238 66H154V170A16 16 0 0 0 170 186H216A14 14 0 0 0 230 172V152H258V246H230V226A14 14 0 0 0 216 212H170A16 16 0 0 0 154 228V366H238A28 28 0 0 0 266 338V330H296V400H22V366H26A24 24 0 0 0 50 342V84A24 26 0 0 0 26 58H22Z';
const FOLD = 'M50 34V26A8 8 0 0 1 58 18H68V34Z', RIBBON = 'M62 18H140A8 8 0 0 1 148 26V392L107 344L66 392V32Q66 21 62 18Z';
const mark = dark => `<svg viewBox="14 10 290 398" stroke-linejoin="round" aria-hidden="true">${dark
  ? `<path d="${E}" fill="#e3d9c9"/><path d="${FOLD}${RIBBON}" fill="#002960" stroke="#e3d9c9" stroke-width="6"/>`
  : `<path d="${E}" fill="#fff" stroke="#002960" stroke-width="9"/><path d="${FOLD}${RIBBON}" fill="#002960" stroke="#002960" stroke-width="9"/>`}</svg>`;

const coverMark = `<svg viewBox="14 10 290 398" stroke-linejoin="round"><path d="${E}" fill="#e3d9c9"/><clipPath id="slot"><path d="M14 13H304V408H14Z"/></clipPath><g clip-path="url(#slot)"><g class="drop"><path d="${FOLD}${RIBBON}" fill="#002960" stroke="#e3d9c9" stroke-width="6"/></g></g></svg>`;

// Motion effects, one file each. Delete a name to turn that effect off.
const MOTION = { every: ['press', 'bag', 'reveal'], home: ['light-words', 'scramble', 'magnetic'], product: ['magnifier', 'magnetic'] };
const bagIcon = '<svg viewBox="0 0 21 23" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M2 7.5h17l1 14H1zM6.5 10V6a4 4 0 0 1 8 0v4" stroke-linecap="round"/></svg>';

const img = (i, extra = 'loading="lazy"') => `<img src="${i.src}" width="${i.w}" height="${i.h}" alt="${i.alt}" ${extra}>`;
const sizes = (p, inSet) => `<fieldset class="sizes"><legend${inSet ? '' : ' class="alone"'}>${inSet ? p.short : 'Size'}</legend>${p.sizes.map(s =>
  `<label><input type="radio" name="${p.id}" value="${s}"><span>${s}</span></label>`).join('')}<em class="need" hidden>Pick a size</em></fieldset>`;
const SET_SIZES = PRODUCTS.map(p => sizes(p, true)).join('\n');
const apart = PRODUCTS.reduce((n, p) => n + p.price, 0);

const schema = o => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...o })}</script>`;
const abs = p => SITE_URL ? `${SITE_URL}/${p}` : p;
const crumbSchema = (name, file) => schema({ '@type': 'BreadcrumbList', itemListElement: [['Home', ''], ['MT 28:19 set', '#shop'], [name, file]].map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: abs(u) })) });
const productSchema = (name, description, image, price, file) => (SITE_URL ? crumbSchema(name, file) + '\n' : '') + schema({
  '@type': 'Product', name, description, image: abs(image), brand: { '@type': 'Brand', name: 'Epilego' }, material: 'Cotton', color: 'Black',
  offers: { '@type': 'Offer', url: abs(file), availabilityStarts: '2027-01-30', price, priceCurrency: 'USD', availability: 'https://schema.org/PreOrder' },
});
const crumbs = (name) => `<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="index.html">Home</a></li><li><a href="index.html#shop">MT 28:19 set</a></li><li aria-current="page">${name}</li></ol></nav>`;

function page(file, { title, desc, body, head = '', bar = '', index = true, home = false, signup = true, popup = true, motion = [] }) {
  const to = h => home ? h : 'index.html' + h;
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${desc}">
${LAUNCHED && index ? '' : '<meta name="robots" content="noindex">\n'}<meta property="og:type" content="website">
<meta property="og:site_name" content="Epilego">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${desc}">
<meta property="og:image" content="${abs('assets/share.jpg')}">
<meta property="og:image:alt" content="The black MT 28:19 hoodie beside the words Clothes with meaning">
<meta name="twitter:card" content="summary_large_image">
${SITE_URL ? `<link rel="canonical" href="${SITE_URL}/${file === 'index.html' ? '' : file}">\n` : ''}<meta name="theme-color" content="#ffffff">
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/touch-icon.png">
<link rel="preload" href="assets/fonts/outfit-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
<link rel="stylesheet" href="css/motion.css">
<script>try{if(sessionStorage.getItem("epilego-cover")){sessionStorage.removeItem("epilego-cover");document.documentElement.classList.add("arriving")}}catch{}</script>
${head}</head>
<body${home ? ' class="home"' : ''}>
<a class="skip" href="#main">Skip to content</a>
<div id="cover" aria-hidden="true">${coverMark}</div>
<div id="ribbon" aria-hidden="true"></div>
<header class="top">
  <nav aria-label="Main"><a href="${to('#shop')}">Shop</a><a href="${to('#verse')}">The verse</a><a href="${to('#name')}">The name</a></nav>
  <a class="logo" href="${home ? '#top' : 'index.html'}" aria-label="Epilego, home">${mark()}<span>EPILEGO</span></a>
  <button id="bag-open" type="button">${bagIcon}Bag (<span id="bag-count">0</span>)</button>
</header>
<main id="main">
${body}
</main>
<footer class="dark foot">
  <a class="logo" href="${home ? '#top' : 'index.html'}" aria-label="Epilego, home">${mark(true)}<span>EPILEGO</span></a>
  ${signup ? `<form id="signup" novalidate>
    <label for="email">Get an email when pre-orders open</label>
    <div class="field"><input id="email" name="email" type="email" autocomplete="email" placeholder="you@example.com" aria-describedby="email-msg"><button class="btn">Email me</button></div>
    <p class="msg" id="email-msg" role="status"></p>
  </form>` : ''}
  <nav class="links" aria-label="Footer">${PRODUCTS.map(p => `<a href="${p.page}">${p.short}</a>`).join('')}<a href="${SET.page}">Founding set</a><a href="${to('#preorder')}">Pre-orders and refunds</a><a href="${to('#questions')}">Questions</a><a href="privacy.html">Privacy</a>${popup ? '<button id="founder-open" type="button">Founder code</button>' : ''}</nav>
  <p class="small">Verses quoted on this site are from the Berean Standard Bible, public domain.</p>
</footer>
${bar}
${popup ? `<dialog id="founder" aria-labelledby="founder-title">
  <button id="founder-close" type="button">Close</button>
  <div class="founder-text">
    <h2 id="founder-title" tabindex="-1">Get the founder code</h2>
    <p id="founder-lede">Type your email or phone number and the ribbon brings the code down. It takes 10% off when pre-orders open January 30, and it only works for you.</p>
    <form novalidate>
      <label for="founder-contact">Email or phone number</label>
      <input id="founder-contact" name="contact" type="text" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-describedby="founder-msg">
      <button class="btn">Show the full code</button>
      <p class="fine">We’ll use it to email or text you about Epilego pre-orders. You can opt out any time. <a href="privacy.html">Privacy</a></p>
    </form>
    <div id="founder-done" hidden><p class="code" id="founder-code" tabindex="-1"></p><button class="btn" type="button">Copy code</button></div>
    <p class="msg" id="founder-msg" role="status"></p>
  </div>
  <div class="tape" aria-hidden="true"><div class="cloth"></div><ol></ol></div>
</dialog>` : ''}
<dialog id="bag" aria-labelledby="bag-title">
  <div class="bag-top"><h2 id="bag-title">Your bag</h2><button id="bag-close" type="button">Close</button></div>
  <p id="bag-note" role="status"></p>
  <div id="bag-empty"><p>Your bag is empty. The Founding set is all three pieces for $${SET.price}.</p><a class="btn" href="${SET.page}">See the Founding set</a></div>
  <ul id="bag-items"></ul>
  <div id="bag-foot"><p class="total"><span>Total</span><span id="bag-total"></span></p><p id="bag-ship"></p>
    <p id="bag-min" hidden>Pre-orders are sets of two or three pieces. Add one more to pre-order. <a href="${to('#shop')}">See the pieces</a></p>
    <button class="btn" type="button" aria-disabled="true" aria-describedby="bag-when">Check out from January 30</button>
    <p class="fine" id="bag-when">Pre-orders open January 30. Your bag stays saved on this device until then.${signup ? ' <a id="bag-email" href="#signup">Email me when they open</a>' : ''}</p></div>
</dialog>
<script src="js/products.js"></script>
<script src="js/site.js"></script>
<script src="js/motion/flow.js"></script>
<script src="js/transition.js"></script>
${home ? `<script src="js/vendor/gsap.min.js"></script>\n<script src="js/vendor/ScrollTrigger.min.js"></script>\n` : ''}${[...MOTION.every, ...motion].map(m => `<script src="js/motion/${m}.js"></script>`).join('\n')}
</body>
</html>
`;
  // The 404 page can be served at any address, so its links must be absolute.
  fs.writeFileSync(file, file === '404.html' && SITE_URL ? html.replace(/(href|src)="(?!https?:|#)/g, `$1="${SITE_URL}/`) : html);
}

/* ---------- home ---------- */
const PIECES = `<ul class="pieces">${PRODUCTS.map((p, i) => `
    <li><a href="${p.page}"><span class="panel${i ? '' : ' two'}">${img(p[p.show])}${i ? '' : img(p.front)}<span class="mock">Mockup</span></span><span class="cap"><strong>${p.name}</strong><span>$${p.price}</span></span><span class="blurb">${p.blurb}</span></a></li>`).join('')}
  </ul>`;
page('index.html', {
  home: true, motion: MOTION.home, title: 'Epilego | Clothes with meaning',
  desc: 'The MT 28:19 set: a black cotton tee, hoodie and sweats built on one verse, with the scripture explained in every order.',
  head: schema({ '@type': 'Organization', name: 'Epilego', description: 'Clothes with meaning.', logo: abs('assets/touch-icon.png'), ...(SITE_URL && { url: SITE_URL }) }) + '\n',
  body: read('src/home.html').replace('{{PRINT}}', () => read('src/print.svg.html')).replace('{{PIECES}}', PIECES).replace('{{SET_SIZES}}', SET_SIZES),
  bar: `<a class="bar" id="bar" href="#set-sizes"><span>Founding set, $${SET.price}</span><strong>Choose sizes</strong></a>`,
});

/* ---------- products ---------- */
const when = '<p class="fine">Pre-orders run January 30 to February 6. You can fill your bag now. <a href="index.html#fit">Sizes and fit</a></p>';
const buyBar = (name, price) => `<button class="bar" id="bar" type="button"><span>${name}, $${price}</span><strong>${name === SET.name ? 'Choose sizes' : 'Choose a size'}</strong></button>`;
const terms = `<div class="terms">
      <p>Every order comes with a one-page explanation of the verse, with room on the back for your testimony.</p>
      <p>Shipping is free on every pre-order, within the United States.</p>
      <p>The founder code takes 10% off your pre-order. After that you get a personal code for 10% off later orders, for life.</p>
      <p>If we don’t reach our $5,100 goal, you’re refunded in full. <a href="index.html#preorder">How pre-orders work</a></p>
    </div>`;
const others = id => `<section class="more"><h2>The rest of the set</h2><ul class="row">${PRODUCTS.filter(p => p.id !== id).map(p =>
  `<li><a href="${p.page}"><span class="panel">${img(p[p.show])}<span class="mock">Mockup</span></span><span class="cap"><strong>${p.name}</strong><span>$${p.price}</span></span></a></li>`).join('')}</ul></section>`;

for (const p of PRODUCTS) page(p.page, {
  motion: MOTION.product,
  title: `${p.name} | Epilego`, desc: `${p.blurb} ${p.fabric}, $${p.price}. Built on Matthew 28:19, with the verse explained in every order.`,
  head: productSchema(p.name, p.blurb, p[p.show].src, p.price, p.page) + '\n',
  body: `<section class="item">
  ${crumbs(p.short)}
  <div class="pics" tabindex="0" role="group" aria-label="Pictures">${[p.show, p.show === 'back' ? 'front' : 'back'].map((v, i) => `<figure class="panel">${img(p[v], i ? 'loading="lazy"' : 'fetchpriority="high"')}<figcaption>${v === 'front' ? 'Front' : 'Back'}</figcaption><span class="mock">Mockup</span></figure>`).join('')}</div>
  <div class="info">
    <h1>${p.name}</h1>
    <p class="price">$${p.price}</p>
    <p>${p.blurb}</p>
    <form class="buy" data-id="${p.id}" novalidate>${sizes(p)}
      <button class="btn">Add to bag</button><p class="msg" role="status"></p>${when}<p class="fine">Pre-orders are sets of two or three pieces, so add at least one more.</p></form>
    <ul class="details">${[...p.details, p.fabric].map(d => `<li>${d}</li>`).join('')}</ul>
    ${terms}
    <p><a href="${SET.page}">Get all three for $${SET.price}</a>, $${apart - SET.price} less than buying them apart.</p>
    <p class="fine">Pictures are mockups. Photos of the finished samples will replace them.</p>
  </div>
</section>
<section class="navy ask"><h2>Someone’s going to ask about it</h2><p class="lede">This design comes from Matthew 28:18–19. Read what each part means before they do.</p><a class="btn light" href="index.html#verse">Read the verse</a></section>
${others(p.id)}`,
  bar: buyBar(p.short, p.price),
});

page(SET.page, {
  motion: ['magnetic'],
  title: 'Founding set | Epilego', desc: `The MT 28:19 tee, hoodie and sweats together for $${SET.price}. ${SET.count} sets in cotton, with the verse explained in every order.`,
  head: productSchema(SET.name, 'The MT 28:19 tee, hoodie and sweats together.', 'assets/share.jpg', SET.price, SET.page) + '\n',
  body: `<section class="item">
  ${crumbs('Founding set')}
  <div class="pics" tabindex="0" role="group" aria-label="Pictures">${PRODUCTS.map((p, i) => `<figure class="panel">${img(p[p.show], i ? 'loading="lazy"' : 'fetchpriority="high"')}<figcaption><a href="${p.page}">${p.short}</a></figcaption><span class="mock">Mockup</span></figure>`).join('')}</div>
  <div class="info">
    <h1>Founding set</h1>
    <p class="price">$${SET.price} <s><span class="sr">Bought apart: </span>$${apart}</s></p>
    <p>The hoodie, tee and sweats together. We’re making ${SET.count} sets.</p>
    <form class="buy" data-id="${SET.id}" novalidate>${SET_SIZES}
      <button class="btn">Add the set to bag</button><p class="msg" role="status"></p>${when}</form>
    <ul class="details"><li>Terry cotton hoodie and sweats, cotton tee</li><li>Ships free</li></ul>
    ${terms}
    <p class="fine">Pictures are mockups. Photos of the finished samples will replace them.</p>
  </div>
</section>
<section class="navy ask"><h2>Someone’s going to ask about it</h2><p class="lede">All three pieces come from Matthew 28:18–19. Read what each part means before they do.</p><a class="btn light" href="index.html#verse">Read the verse</a></section>`,
  bar: buyBar(SET.name, SET.price),
});

/* ---------- small pages ---------- */
page('thank-you.html', {
  title: 'You’re on the list | Epilego', desc: 'You’ll get an email when Epilego pre-orders open.', index: false, signup: false, popup: false,
  body: `<section class="plain"><h1>You’re on the list</h1><p class="lede">We’ll email you when pre-orders open on January 30. Until then, read the verse the whole set is built on.</p><a class="btn" href="index.html#verse">Read the verse</a></section>`,
});
page('404.html', {
  title: 'Page not found | Epilego', desc: 'This page doesn’t exist.', index: false, popup: false,
  body: `<section class="plain"><h1>You’ve lost your place</h1><p class="lede">There’s no page at this address. It may have moved, or the link has a typo.</p><a class="btn" href="index.html">Go to the home page</a></section>`,
});
page('privacy.html', {
  popup: false, title: 'Privacy | Epilego', desc: 'What the Epilego preview site stores, and what it doesn’t.',
  body: `<section class="plain"><h1>Privacy</h1>
  <p class="lede">This site is a preview. It doesn’t collect anything about you.</p>
  <h2>Your bag</h2><p>What you put in your bag is saved in your own browser so it’s there when you come back. It isn’t sent to us. Clearing your browser data removes it.</p>
  <h2>Your email or phone number</h2><p>The email sign-up and the founder code pop-up aren’t connected yet. If you type an address or number, it isn’t saved or sent. Your browser remembers that you’ve seen the pop-up or have the code, so it doesn’t keep opening.</p>
  <h2>Tracking</h2><p>There are no analytics, ads or tracking cookies on this site.</p>
  <h2>When the store opens</h2><p>Taking orders means handling names, addresses and payments. This page will be replaced with a full policy before that happens.</p></section>`,
});

const files = ['index.html', SET.page, ...PRODUCTS.map(p => p.page), 'privacy.html'];
fs.writeFileSync('robots.txt', `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}`);
if (SITE_URL) fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${files.map(f => `<url><loc>${SITE_URL}/${f === 'index.html' ? '' : f}</loc></url>`).join('')}</urlset>\n`);
if (!SITE_URL) console.warn('SITE_URL is empty: link previews have no picture and there is no sitemap. Set it before launch.');
console.log('built', files.length + 2, 'pages');
