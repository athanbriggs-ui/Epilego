// "The name": Greek letters settle into the English meaning, once.
// The real words stay in the page. The moving letters sit on top and are hidden from screen readers.
{
  const GREEK = 'αβγδεζηθικλμνξοπρστυφχψω';
  const run = () => {
    if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    const h = document.querySelector('#name h2'), node = h?.lastChild;
    if (!node || node.nodeType !== 3) return;
    const el = document.createElement('span'), real = document.createElement('span');
    el.className = 'scr'; real.className = 'real';
    node.replaceWith(el); real.append(node); el.append(real);
    let tw;
    const stop = () => { tw?.kill(); el.querySelectorAll('i').forEach(i => i.remove()); el.classList.remove('run'); };
    const play = () => {
      const o = el.getBoundingClientRect(), text = node.data, cells = [];
      for (let n = 0; n < text.length; n++) {
        if (!text[n].trim()) continue;
        const r = document.createRange(); r.setStart(node, n); r.setEnd(node, n + 1);
        const b = r.getBoundingClientRect(), i = document.createElement('i');
        i.setAttribute('aria-hidden', 'true');
        i.style.cssText = `left:${b.left - o.left}px;top:${b.top - o.top}px;width:${b.width}px;height:${b.height}px;line-height:${b.height}px`;
        cells.push([i, text[n], n / text.length]);
      }
      el.append(...cells.map(c => c[0]));
      el.classList.add('run');
      const s = { p: 0 };
      let last = -1;
      const draw = () => {
        const tick = Math.floor(s.p * 22);
        if (tick === last) return;
        last = tick;
        cells.forEach(([i, ch, at]) => { i.textContent = s.p > .25 + at * .7 ? ch : GREEK[Math.random() * GREEK.length | 0]; });
      };
      draw();
      tw = gsap.to(s, { p: 1, duration: 1.3, ease: 'none', onUpdate: draw, onComplete: stop });
    };
    document.fonts.ready.then(() => { if (el.isConnected) ScrollTrigger.create({ trigger: el, start: 'top 78%', once: true, onEnter: play }); });
    let w = innerWidth;
    addEventListener('resize', () => { if (innerWidth !== w) { w = innerWidth; stop(); } });
  };
  run();
  addEventListener('epilego:page', run);
}
