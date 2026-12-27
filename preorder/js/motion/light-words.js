// The full verse lights up word by word as you scroll. The text is already in the page; only opacity changes.
{
  const run = () => {
    if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.getAll().forEach(t => { if (!t.trigger?.isConnected) t.kill(); });
    const el = document.querySelector('.quote blockquote');
    if (!el || el.dataset.lit) return;
    el.dataset.lit = '1';
    [...el.childNodes].filter(n => n.nodeType === 3).forEach(n => {
      n.replaceWith(...n.data.split(/(\s+)/).map(w => w.trim() ? Object.assign(document.createElement('span'), { textContent: w }) : w));
    });
    gsap.fromTo(el.children, { opacity: .3 }, { opacity: 1, stagger: .4, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: .3 } });
  };
  run();
  addEventListener('epilego:page', run);
}
