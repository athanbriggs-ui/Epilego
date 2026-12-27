// The bag window grows out of the basket and shrinks back into it, and added pieces fly in.
// css/motion.css does the growing. Without this file the bag just opens.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = s => document.querySelector(s);
  const basket = () => $('#bag-open');
  const centre = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const seen = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.bottom > 40 && r.top < innerHeight - 40 && r.right > 40 && r.left < innerWidth - 40; };

  const hop = () => {
    const i = basket()?.querySelector('svg');
    if (i && !still.matches) i.animate([{ transform: 'none' }, { transform: 'translateY(3px) scale(1.25,.8)' }, { transform: 'translateY(-7px) scale(.92,1.14)' }, { transform: 'translateY(1px) scale(1.08,.94)' }, { transform: 'none' }], { duration: 480, easing: 'ease-out' });
  };

  // Tell each window where it comes from, just before anything opens it.
  const aim = () => {
    const bag = $('#bag'), b = basket();
    if (!bag || !b || bag.open) return;
    const [x, y] = centre(b), wide = document.documentElement.clientWidth;
    bag.style.setProperty('--ox', x - (wide - Math.min(440, wide)) + 'px');
    bag.style.setProperty('--oy', Math.max(0, y) + 'px');
  };
  document.addEventListener('click', e => {
    aim();
    const f = e.target.closest?.('#founder-open'), pop = $('#founder');
    if (!f || !pop) return;
    const [x, y] = centre(f);
    pop.style.setProperty('--fx', x - innerWidth / 2 + 'px');
    pop.style.setProperty('--fy', y - innerHeight / 2 + 'px');
    pop.style.setProperty('--fs', .1);
  }, true);

  // site.js calls this after adding to the bag, and opens the bag when it's told to.
  let flying = false;
  window.epilegoFly = (form, open) => {
    aim();
    const go = () => { flying = false; aim(); open(); };
    if (still.matches || !basket()) return go();
    const box = form.closest('.set,.item');
    let from = [...(box?.querySelectorAll('.set-pic img,.pics img') || [])].filter(seen);
    if (!form.closest('.set') && !/founding/.test(form.dataset.id)) from = from.slice(0, 1);
    let start = from.map(i => [i, i.getBoundingClientRect()]);
    if (!start.length) { // bought from the phone bar: the picture is off screen, so start at the button
      const at = [$('#bar.show'), form.querySelector('.btn')].find(b => b && seen(b)), pic = box?.querySelector('.set-pic img,.pics img');
      if (!at || !pic) return go();
      const [x, y] = centre(at);
      start = [[pic, { left: x - 45, top: y - 45, width: 90, height: 90 }]];
    }
    flying = true;
    const [bx, by] = centre(basket()), T = 520;
    start.forEach(([img, r], i) => {
      // Two boxes, one per direction, give the flight its curve.
      const across = document.createElement('div'), up = document.createElement('img');
      across.className = 'fly'; across.setAttribute('aria-hidden', 'true');
      across.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      up.src = img.currentSrc || img.src; up.alt = '';
      across.append(up); document.body.append(across);
      const dx = bx - r.left - r.width / 2, dy = by - r.top - r.height / 2, o = { duration: T, delay: i * 70, fill: 'both' };
      across.animate([{ transform: 'none' }, { transform: `translateX(${dx}px)` }], { ...o, easing: 'cubic-bezier(.5,0,.9,.6)' });
      up.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .85 }, { transform: `translateY(${dy}px) scale(${26 / Math.max(r.width, r.height)})`, opacity: 0 }], { ...o, easing: 'cubic-bezier(.3,.1,.3,1)' });
      setTimeout(() => across.remove(), T + i * 70 + 40);
    });
    const land = T + (start.length - 1) * 70 - 60;
    setTimeout(hop, land);
    setTimeout(go, land + 170);
  };

  const setUp = () => {
    const b = basket(), head = $('header.top'), count = $('#bag-count'), bag = $('#bag');
    if (!b || b.dataset.ready) return;
    b.dataset.ready = '1';
    let away = false, was = count.textContent;
    const follow = () => {
      const on = away && count.textContent !== '0';
      if (on !== b.classList.contains('follow')) { b.classList.toggle('follow', on); if (on && !still.matches) b.animate([{ scale: .4, opacity: 0 }, { scale: 1.1, opacity: 1, offset: .6 }, { scale: 1 }], { duration: 340, easing: 'ease-out' }); }
    };
    new IntersectionObserver(([e]) => { away = !e.isIntersecting; follow(); }).observe(head);
    new MutationObserver(() => {
      if (count.textContent === was) return;
      was = count.textContent; follow();
      if (!flying && !bag.open) hop();
    }).observe(count, { childList: true, characterData: true, subtree: true });
    bag.addEventListener('close', () => setTimeout(hop, 230)); // it lands back in the basket
  };
  setUp();
  addEventListener('epilego:page', setUp);
}
