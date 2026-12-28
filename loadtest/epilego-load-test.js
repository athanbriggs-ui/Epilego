// Epilego load test (k6). Adds 50 users every minute and stops when a page takes
// longer than 2 seconds to load, then lists the pages from slowest to fastest.
//
//   k6 run loadtest/epilego-load-test.js
//
// Options (add with -e NAME=value):
//   BASE_URL   site to test (default: the GitHub Pages test site)
//   MAX_USERS  never go above this many users (default 200)
//   LIMIT_MS   how slow counts as slow (default 2000)
//
// The test site is hosted by GitHub, which limits Pages sites to about 100 GB of
// traffic a month. Every extra minute costs more of that, so raise MAX_USERS with
// care. Never point this at the Shopify store or any site that isn't yours.

import http from 'k6/http';
import exec from 'k6/execution';
import { sleep } from 'k6';
import { Trend, Rate } from 'k6/metrics';

const BASE = (__ENV.BASE_URL || 'https://athanbriggs-ui.github.io/Epilego/').replace(/\/?$/, '/');
const LIMIT = Number(__ENV.LIMIT_MS || 2000);
const ADD = 50; // new users each minute
const STEPS = Math.max(1, Math.ceil(Number(__ENV.MAX_USERS || 200) / ADD));

// Every file a new visitor downloads on each page (recorded in a real browser).
// If you add or rename files on the site, update these lists.
const F = 'fonts/';
const OUTFIT = F + 'outfit-latin-wght-normal.woff2';
const ITALIC = F + 'eb-garamond-latin-400-italic.woff2';
const GREEK = [F + 'eb-garamond-greek-400-italic.woff2', F + 'eb-garamond-greek-ext-400-italic.woff2'];
const BASICS = ['site.css', 'site.js', 'ribbon.js', OUTFIT];
const img = (...names) => names.map((n) => `img/${n}.webp`);
const product = (name, others) => ({
  html: `${name}.html`,
  files: [...BASICS, ITALIC, 'clothes.js', 'clothes.bin',
    ...img(`${name}-3d`, `${name}-front`, `${name}-back`, ...others)],
});

const PAGES = {
  home: {
    html: '',
    files: [...BASICS, ITALIC, ...GREEK, 'clothes.js', 'clothes.bin',
      ...img('mark-3d', 'hoodie-front', 'hoodie-3d', 'tee-3d', 'sweats-3d')],
  },
  shop: { html: 'shop.html', files: [...BASICS, ...img('hoodie-back', 'tee-back', 'sweats-front')] },
  hoodie: product('hoodie', ['tee-back', 'sweats-front']),
  tee: product('tee', ['hoodie-back', 'sweats-front']),
  sweats: product('sweats', ['hoodie-back', 'tee-back']),
  name: { html: 'name.html', files: [...BASICS, ITALIC, ...GREEK, ...img('mark-3d')] },
  story: { html: 'story.html', files: [...BASICS, ITALIC] },
  checkout: { html: 'checkout.html', files: BASICS },
};
const NAMES = Object.keys(PAGES);

const pageLoad = new Trend('page_load', true); // HTML plus all of its files
const pageFailed = new Rate('page_failed');

// One minute per step: 50 more users arrive over 30 seconds, then all of them stay.
const stages = [];
for (let s = 1; s <= STEPS; s++) {
  stages.push({ duration: '30s', target: s * ADD }, { duration: '30s', target: s * ADD });
}

// A separate pass/fail line for each page at each step, so a slow minute isn't
// hidden by the faster minutes before it.
const thresholds = {};
for (let s = 1; s <= STEPS; s++) {
  const wait = `${(s - 1) * 60 + 45}s`; // judge each step once everyone has arrived
  const stop = (rule) => [{ threshold: rule, abortOnFail: true, delayAbortEval: wait }];
  for (const p of NAMES) thresholds[`page_load{page:${p},step:${s}}`] = stop(`p(95)<${LIMIT}`);
  // Error pages come back quickly, so also stop if pages start failing.
  thresholds[`page_failed{step:${s}}`] = stop('rate<0.05');
}

export const options = {
  scenarios: {
    visitors: { executor: 'ramping-vus', startVUs: 0, stages, gracefulRampDown: '5s', gracefulStop: '10s' },
  },
  thresholds,
  summaryTrendStats: ['count', 'med', 'p(95)', 'max'],
  discardResponseBodies: true,
  batchPerHost: 6, // like a browser
};

export default function () {
  const name = NAMES[Math.floor(Math.random() * NAMES.length)];
  const page = PAGES[name];
  const step = String(Math.min(STEPS, Math.floor(exec.instance.currentTestRunDuration / 60000) + 1));
  const params = { timeout: '15s', tags: { page: name } };

  const start = Date.now();
  const html = http.get(BASE + page.html, params);
  const files = http.batch(page.files.map((f) => ['GET', BASE + f, null, params]));
  const ms = Date.now() - start;

  const ok = [html, ...files].every((r) => r.status === 200);
  pageFailed.add(!ok, { step });
  // A page with a missing file didn't load, unless it was also slow.
  if (ok || ms >= LIMIT) pageLoad.add(ms, { page: name, step });

  sleep(3 + Math.random() * 5); // the visitor looks at the page
}

export function handleSummary(data) {
  const rows = [];
  let last = 0;
  for (let s = 1; s <= STEPS; s++) {
    for (const p of NAMES) {
      const v = data.metrics[`page_load{page:${p},step:${s}}`]?.values;
      if (v && v.count > 0) {
        rows.push({ p, s, v });
        last = s;
      }
    }
  }
  const secs = (ms) => (ms / 1000).toFixed(2) + 's';
  const out = ['', `EPILEGO LOAD TEST  (slow = 1 in 20 loads over ${secs(LIMIT)})`, ''];

  const slow = rows.filter((r) => r.v['p(95)'] >= LIMIT);
  const failing = Array.from({ length: STEPS }, (_, i) => i + 1)
    .find((s) => data.metrics[`page_failed{step:${s}}`]?.values.rate >= 0.05);

  if (slow.length) {
    const first = Math.min(...slow.map((r) => r.s));
    out.push(`Pages that got slow first, at ${first * ADD} users (slowest first):`);
    slow.filter((r) => r.s === first).sort((a, b) => b.v['p(95)'] - a.v['p(95)'])
      .forEach((r, i) => out.push(`  ${i + 1}. ${r.p.padEnd(9)} ${secs(r.v['p(95)'])}`));
  } else if (failing) {
    out.push(`Stopped for errors at ${failing * ADD} users: pages failed before any got slow.`);
  } else if (rows.length) {
    out.push(`No page got slow, up to ${last * ADD} users.`);
  } else {
    out.push('No results. Check BASE_URL.');
  }

  for (let s = 1; s <= last; s++) {
    out.push('', `At ${s * ADD} users:       typical   slowest 5%   loads`);
    rows.filter((r) => r.s === s).sort((a, b) => b.v['p(95)'] - a.v['p(95)'])
      .forEach(({ p, v }) => out.push(
        `  ${p.padEnd(16)} ${secs(v.med).padEnd(9)} ${secs(v['p(95)']).padEnd(12)} ${v.count}` +
        (v['p(95)'] >= LIMIT ? '   SLOW' : '')));
  }
  out.push('');
  return { stdout: out.join('\n') };
}
