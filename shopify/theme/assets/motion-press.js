// Everything you press squashes, then springs back. Remove this file's line in snippets/scripts.liquid to turn it off.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const SPRING = [{ scale: .92 }, { scale: 1.06, offset: .4 }, { scale: .985, offset: .7 }, { scale: 1 }];
  const SHAKE = [0, -7, 6, -4, 2, 0].map(x => ({ translate: x + 'px' }));
  const part = t => {
    const el = t.closest?.('a[href],button,.sizes label');
    if (!el || el.disabled || el.matches('.zoomer,.skip')) return null;
    return el.matches('label') ? el.querySelector('span') : el;
  };
  const inline = el => getComputedStyle(el).display === 'inline'; // links inside a sentence can't scale, so they blink
  const spring = el => {
    if (still.matches || !el?.animate) return;
    if (inline(el)) el.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 320 });
    else el.animate(SPRING, { duration: 460, easing: 'ease-out' });
  };
  const shake = el => { if (!still.matches) el?.animate(SHAKE, { duration: 380 }); };

  let held, hold;
  const letGo = bounce => { if (!held) return; hold?.cancel(); if (bounce) spring(held); held = hold = null; };
  addEventListener('pointerdown', e => {
    if (e.button || still.matches) return;
    held = part(e.target);
    if (held && !inline(held)) hold = held.animate([{ scale: 1 }, { scale: .92 }], { duration: 90, fill: 'forwards' });
  }, { passive: true });
  addEventListener('pointerup', () => letGo(true), { passive: true });
  addEventListener('pointercancel', () => letGo(false), { passive: true }); // the finger was scrolling

  document.addEventListener('click', e => {
    const el = part(e.target);
    if (!el) return;
    if (el.getAttribute('aria-disabled') === 'true') { shake(el); shake(el.nextElementSibling); return; }
    if (!el.isConnected) spring(document.activeElement);      // the bag redrew itself: bounce the new button
    else if (!e.detail && e.isTrusted && !el.closest('.sizes')) spring(el); // keyboard
  });
  document.addEventListener('change', e => { if (e.target.matches('.sizes input')) spring(e.target.nextElementSibling); });

  // Something missing: shake exactly what needs fixing.
  document.addEventListener('submit', e => {
    e.target.querySelectorAll('.sizes.bad,[aria-invalid=true]:not([type=radio])').forEach(shake);
  });

  // Numbers and codes hop when they change.
  const watch = () => document.querySelectorAll('#bag-total,#founder-code').forEach(el => {
    if (el.dataset.watched) return;
    el.dataset.watched = '1';
    let was = el.textContent;
    new MutationObserver(() => { if (el.textContent !== was) { was = el.textContent; spring(el); } }).observe(el, { childList: true, characterData: true, subtree: true });
  });
  watch();
  addEventListener('epilego:page', watch);
}
