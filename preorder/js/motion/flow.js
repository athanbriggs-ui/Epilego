// Menu links glide to their section instead of jumping, from this page or another one.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let run = 0, coming = '';
  const jump = y => scrollTo({ top: y, behavior: 'instant' });
  const stop = () => { run++; };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(t => addEventListener(t, stop, { passive: true, capture: true })); // the reader always wins

  const spot = el => Math.max(0, Math.min(root.scrollHeight - innerHeight,
    el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) - (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0)));
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const flow = (el, hold = 0) => {
    const me = ++run, from = scrollY, far = Math.abs(spot(el) - from);
    const time = Math.min(2200, Math.max(700, 600 + far * .32));
    let t0;
    const step = now => {
      if (me !== run) return;
      t0 ??= now + hold;
      const t = Math.min(1, Math.max(0, (now - t0) / time));
      jump(from + (spot(el) - from) * ease(t)); // aim again each frame: pictures may still be loading
      if (t < 1) return requestAnimationFrame(step);
      if (!el.matches('a,button,input,[tabindex]')) { el.tabIndex = -1; el.style.outline = 'none'; }
      el.focus({ preventScroll: true }); // keyboard and screen readers carry on from here
    };
    requestAnimationFrame(step);
  };

  document.addEventListener('click', e => {
    const a = e.target.closest?.('a[href*="#"]');
    if (!a || a.matches('.skip') || still.matches || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.origin !== location.origin) return;
    const bare = u => u.split('#')[0];
    const away = window.epilegoGo && /\.html/.test(a.href) ? !window.epilegoGo.here(a.href) : bare(a.href) !== bare(location.href);
    if (away) { coming = a.hash; return; }
    const el = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!el) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    a.closest('dialog')?.close();
    if (location.hash !== a.hash) history.pushState(null, '', a.hash);
    flow(el);
  });

  // The claude.ai preview swaps pages in place, so it says when the new page is in.
  addEventListener('epilego:page', () => {
    const el = coming.length > 1 && document.getElementById(decodeURIComponent(coming.slice(1)));
    coming = '';
    if (el && !still.matches) { jump(0); flow(el, 650); }
  });

  // Coming from another page: start at the top as the cover lifts, then glide down.
  if (root.classList.contains('arriving') && location.hash.length > 1 && !still.matches) {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) {
      const begin = () => { jump(0); flow(el, 650); };
      jump(0);
      document.readyState === 'complete' ? begin() : addEventListener('load', begin, { once: true });
    }
  }
}
