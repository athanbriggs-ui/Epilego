// Page change: a black cover rises, the ribbon drops through the E, and the cover lifts off the next page.
// css/site.css (#cover) does the moving. Without JavaScript, links work normally.
{
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const RISE = 620; // ms until the cover is up and the ribbon has landed
  let busy = false;

  const arrive = () => {
    root.classList.remove('covering');
    root.classList.add('arriving');
    setTimeout(() => { root.classList.remove('arriving'); busy = false; }, 900);
  };
  if (root.classList.contains('arriving')) arrive();

  // js in preview.js swaps pages in place; the real site loads the next page.
  const go = href => {
    if (window.epilegoGo) { window.epilegoGo(href); arrive(); return; }
    try { sessionStorage.setItem('epilego-cover', '1'); } catch {}
    location.href = href;
  };

  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin) return;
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
    setTimeout(go, RISE, a.href);
  });

  // Coming back with the browser's Back button must never show a stuck cover.
  addEventListener('pageshow', e => { if (e.persisted) { root.classList.remove('covering', 'arriving'); busy = false; } });
}
