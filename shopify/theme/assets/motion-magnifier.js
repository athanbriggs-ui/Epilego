// Product pictures: a round lens follows the mouse. Click, tap or press Enter to enlarge, and again to go back.
{
  const Z = 2;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const run = () => document.querySelectorAll('.item .pics figure').forEach(fig => {
    const base = fig.querySelector('img'), cap = fig.querySelector('figcaption');
    if (!cap || cap.querySelector('a') || fig.querySelector('.zoomer')) return; // the Founding set's pictures are links
    const btn = document.createElement('button'), lens = document.createElement('span'), big = document.createElement('img');
    btn.type = 'button'; btn.className = 'zoomer';
    btn.setAttribute('aria-label', `Enlarge the ${cap.textContent.toLowerCase()} picture`);
    btn.setAttribute('aria-pressed', 'false');
    lens.className = 'lens'; lens.setAttribute('aria-hidden', 'true');
    big.src = base.src; // the biggest version, so the lens stays sharp
    big.alt = '';
    lens.append(big); fig.append(lens, btn);
    let open = false;
    const place = e => { // the picture's own box, without its current zoom
      const f = fig.getBoundingClientRect();
      return [e.clientX - f.left - base.offsetLeft, e.clientY - f.top - base.offsetTop, e.clientX - f.left, e.clientY - f.top];
    };
    btn.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || open || still.matches) return;
      const [ix, iy, x, y] = place(e), half = lens.clientWidth / 2;
      big.style.width = base.offsetWidth + 'px'; big.style.height = base.offsetHeight + 'px';
      lens.style.transform = `translate(${x}px,${y}px)`;
      big.style.transform = `translate(${half - ix * Z}px,${half - iy * Z}px) scale(${Z})`;
      lens.classList.add('on');
    });
    btn.addEventListener('pointerleave', () => lens.classList.remove('on'));
    btn.addEventListener('click', e => {
      open = !open;
      lens.classList.remove('on');
      const [ix, iy] = e.detail ? place(e) : [base.offsetWidth / 2, base.offsetHeight / 2];
      if (open) base.style.transformOrigin = `${ix}px ${iy}px`;
      base.style.transform = open ? `scale(${Z})` : '';
      fig.classList.toggle('zoomed', open);
      btn.setAttribute('aria-pressed', open);
    });
  });
  run();
  addEventListener('epilego:page', run);
}
