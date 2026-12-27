// Things arrive as you scroll to them. Text is only hidden once this script is running,
// so search engines and anyone without JavaScript always get the full page.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const RISE = [{ opacity: 0, translate: '0 56px' }, { opacity: 1, translate: '0 0' }];
  const from = (x, turn = 0) => [{ opacity: 0, translate: `${x} 40px`, rotate: turn + 'deg' }, { opacity: 1, translate: '0 0', rotate: '0deg' }];
  const WHAT = [ // what moves, how, and the pause between neighbours
    ['#shop>h2,#shop>.lede,.or,#verse>h2,#verse>.lede,.pack h2,.pack>div:first-child .lede,.name h2~p,.pre h2,.pre .lede,.faq>h2,.ask>*,.more>h2,.passage>footer,.passage>p', () => RISE, 90],
    ['.set-pic img', i => [from('-80px', -5), from('-40px', 4), from('90px', 5)][i % 3], 130],
    ['.set-info>*', () => RISE, 70],
    ['.pieces>li,.row>li', () => [{ opacity: 0, translate: '0 80px', scale: .94 }, { opacity: 1, translate: '0 0', scale: 1 }], 120],
    ['.sheet', i => i % 2 ? from('70px', 7) : from('-70px', -7), 160],
    ['.steps>li,.pre .founder,.pre .rule', () => [{ opacity: 0, translate: '-48px 0' }, { opacity: 1, translate: '0 0' }], 130],
    ['.faq dl>div', () => RISE, 70],
    ['.foot>*', () => RISE, 80],
  ];
  let watcher, clean = [];
  const run = () => {
    watcher?.disconnect();
    clean.forEach(f => f()); clean = [];
    if (still.matches) return;
    const how = new Map();
    let queue = 0, last = 0;
    const show = (el, animate) => {
      const h = how.get(el);
      if (!h) return;
      how.delete(el); watcher.unobserve(el);
      el.style.opacity = '';
      if (!animate) return;
      const now = performance.now();
      queue = Math.min(280, Math.max(0, queue - (now - last))); last = now;
      el.animate(h.frames, { duration: 700, delay: queue, easing: 'cubic-bezier(.16,.9,.3,1)', fill: 'backwards' });
      queue += h.gap;
    };
    watcher = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) show(e.target, true);
      else if (e.boundingClientRect.bottom < 0) show(e.target, false); // already passed
    }), { rootMargin: '0px 0px -4% 0px' });
    WHAT.forEach(([css, frames, gap]) => document.querySelectorAll(css).forEach(el => {
      if (el.getBoundingClientRect().top < innerHeight) return; // on screen already: leave it alone
      how.set(el, { frames: frames([...el.parentElement.children].indexOf(el)), gap });
      el.style.opacity = 0;
      watcher.observe(el);
    }));
    const all = () => [...how.keys()].forEach(el => show(el, false));
    // Tabbing into something, printing, or the very end of the page must never leave it hidden.
    const focus = e => { for (const el of how.keys()) if (el.contains(e.target)) show(el, false); };
    const end = () => { if (scrollY + innerHeight > document.documentElement.scrollHeight - 4) [...how.keys()].forEach(el => { if (el.getBoundingClientRect().top < innerHeight) show(el, true); }); };
    addEventListener('focusin', focus); addEventListener('beforeprint', all); addEventListener('scroll', end, { passive: true }); still.addEventListener('change', all);
    clean.push(() => { removeEventListener('focusin', focus); removeEventListener('beforeprint', all); removeEventListener('scroll', end); still.removeEventListener('change', all); });

    // Depth: the big 28:19 and the hoodie move apart, and the metal E drifts past its words.
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    const drift = (css, trigger, a, b, start, stop) => {
      const el = document.querySelector(css);
      if (el) gsap.fromTo(el, a, { ...b, ease: 'none', scrollTrigger: { trigger, start, end: stop, scrub: .4 } });
    };
    drift('.hero .giant', '.hero', { yPercent: 0 }, { yPercent: 45 }, 'top top', 'bottom top');
    drift('.hero .stage img', '.hero', { yPercent: 0, scale: 1 }, { yPercent: -14, scale: 1.08 }, 'top top', 'bottom top');
    drift('.name>img', '#name', { yPercent: -7, scale: 1.12 }, { yPercent: 7, scale: 1.12 }, 'top bottom', 'bottom top');
  };
  run();
  addEventListener('epilego:page', run);
}
