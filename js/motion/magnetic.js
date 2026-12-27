// The main buttons lean toward the cursor, by 8 pixels at most. Mouse only: phones never download GSAP for this.
{
  const MAX = 8, REACH = 70, here = document.currentScript.src;
  const on = matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pulls = [];
  const run = () => {
    pulls = [...document.querySelectorAll('.hero .btn,.set .buy .btn,.info .buy .btn')].map(b => ({
      b, x: gsap.quickTo(b, 'x', { duration: .45, ease: 'power3' }), y: gsap.quickTo(b, 'y', { duration: .45, ease: 'power3' }),
    }));
  };
  const start = () => {
    run();
    addEventListener('epilego:page', run);
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const free = !document.querySelector('dialog[open]');
      pulls.forEach(({ b, x, y }) => {
        const r = b.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2 - gsap.getProperty(b, 'x')), dy = e.clientY - (r.top + r.height / 2 - gsap.getProperty(b, 'y'));
        const near = free && Math.abs(dx) < r.width / 2 + REACH && Math.abs(dy) < r.height / 2 + REACH;
        x(near ? gsap.utils.clamp(-MAX, MAX, dx * .12) : 0);
        y(near ? gsap.utils.clamp(-MAX, MAX, dy * .2) : 0);
      });
    }, { passive: true });
  };
  if (on && window.gsap) start();
  else if (on) document.head.append(Object.assign(document.createElement('script'), { src: new URL('../vendor/gsap.min.js', here), onload: start }));
}
