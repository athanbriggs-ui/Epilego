// Page change: a black cover rises, the ribbon drops through the E, and the cover lifts off the next page.
// assets/site.css (#cover) does the moving. Without JavaScript, links work normally.
{
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const RISE = 780, GIVE_UP = 6000; // ms until the cover is up and the ribbon has landed
  let busy = false, timer;

  // If the next page never comes, or the visitor presses Escape, give the page back.
  const giveUp = () => {
    clearTimeout(timer);
    root.classList.remove('covering');
    busy = false;
    try { sessionStorage.removeItem('epilego-cover'); } catch {}
  };
  addEventListener('keydown', e => { if (busy && e.key === 'Escape') { window.stop(); giveUp(); } });

  // Start fetching a page as soon as someone reaches for its link.
  const fetched = new Set();
  const warm = e => {
    const a = e.target.closest?.('a[href]');
    if (!a || window.epilegoGo || a.origin !== location.origin || !/^http/.test(a.protocol)) return;
    const url = a.href.split('#')[0];
    if (fetched.has(url) || url === location.href.split('#')[0]) return;
    fetched.add(url);
    document.head.append(Object.assign(document.createElement('link'), { rel: 'prefetch', href: url }));
  };
  addEventListener('pointerover', warm, { passive: true });
  addEventListener('pointerdown', warm, { passive: true });

  const arrive = () => {
    root.classList.remove('covering');
    root.classList.add('arriving');
    setTimeout(() => { root.classList.remove('arriving'); busy = false; }, 640);
  };
  if (root.classList.contains('arriving')) arrive();

  // preview.js swaps pages in place; the real site loads the next page.
  const go = href => {
    if (window.epilegoGo) { window.epilegoGo(href); arrive(); return; }
    try { sessionStorage.setItem('epilego-cover', '1'); } catch {}
    location.href = href;
    timer = setTimeout(giveUp, GIVE_UP);
  };

  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || /^\/(checkout|cart\/)/.test(a.pathname) || a.origin !== location.origin) return;
    const page = u => u.split('#')[0];
    if (!window.epilegoGo && page(a.href) === page(location.href)) return;
    if (window.epilegoGo && !/\.html(#|$)/.test(a.href)) return;
    if (window.epilegoGo?.here(a.href)) { e.preventDefault(); window.epilegoGo(a.href); return; }
    e.preventDefault();
    if (busy) return;
    a.closest('dialog')?.close();
    if (still.matches) { if (window.epilegoGo) window.epilegoGo(a.href); else location.href = a.href; return; }
    busy = true;
    root.classList.add('covering');
    timer = setTimeout(go, RISE, a.href);
  });

  // Coming back with the browser's Back button must never show a stuck cover.
  addEventListener('pageshow', e => { if (e.persisted) { giveUp(); root.classList.remove('arriving'); } });
}
