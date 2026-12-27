{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => '$' + n;

  /* ---------- shop ---------- */
  const sizes = (p, name) => `<fieldset class="sizes"><legend>${name}</legend>${p.sizes.map(s =>
    `<label><input type="radio" name="${name}" value="${s}"><span>${s}</span></label>`).join('')}</fieldset>`;

  $('#products').innerHTML = PRODUCTS.map(p => {
    const side = p.show || 'front';
    return `<li class="product" data-id="${p.id}">
      <div class="shot">
        ${['front', 'back'].map(v => `<img src="${p[v][0]}" alt="${p[v][1]}" data-view="${v}" loading="lazy"${v === side ? '' : ' hidden'}>`).join('')}
        <div class="views" role="group" aria-label="${p.name} view">
          ${['front', 'back'].map(v => `<button type="button" data-show="${v}" aria-pressed="${v === side}">${v === 'front' ? 'Front' : 'Back'}</button>`).join('')}
        </div>
      </div>
      <h3>${p.name}</h3><p class="price">${money(p.price)}</p>
      <p class="blurb">${p.blurb}</p>
      <form novalidate>${sizes(p, p.name + ' size')}
        <button class="btn">Add to bag</button><p class="msg" role="status"></p></form>
    </li>`;
  }).join('');

  $('#set-sizes').innerHTML = PRODUCTS.map(p => sizes(p, 'Set ' + p.name.split(' ').pop().toLowerCase() + ' size')).join('');

  $$('.shot').forEach(shot => shot.addEventListener('click', e => {
    const b = e.target.closest('[data-show]');
    if (!b) return;
    $$('img', shot).forEach(i => { i.hidden = i.dataset.view !== b.dataset.show; });
    $$('[data-show]', shot).forEach(x => x.setAttribute('aria-pressed', x === b));
  }));

  /* ---------- bag (kept in this browser only) ---------- */
  const KEY = 'epilego-bag';
  let bag = [];
  try { const b = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(b)) bag = b; } catch {}
  const item = id => id === SET.id ? SET : PRODUCTS.find(p => p.id === id);
  bag = bag.filter(l => l && item(l.id) && l.qty > 0);

  const drawer = $('#bag');
  const draw = () => {
    try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {}
    const count = bag.reduce((n, l) => n + l.qty, 0);
    const total = bag.reduce((n, l) => n + l.qty * item(l.id).price, 0);
    $('#bag-count').textContent = count;
    $('#bag-total').textContent = money(total);
    $('#bag-ship').textContent = !count ? '' : total > FREE_SHIPPING_OVER ? 'Your order ships free.'
      : `Orders over ${money(FREE_SHIPPING_OVER)} ship free.`;
    $('#bag-empty').hidden = count > 0;
    $('#bag-foot').hidden = !count;
    const list = $('#bag-items');
    list.replaceChildren(...bag.map((l, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<div><strong></strong><span class="opt"></span></div><span class="line"></span><div class="qty"><button type="button" data-d="-1">−</button><span></span><button type="button" data-d="1">+</button></div>';
      const name = item(l.id).name;
      $('strong', li).textContent = name;
      $('.opt', li).textContent = l.size;
      $('.line', li).textContent = money(item(l.id).price * l.qty);
      $('.qty span', li).textContent = l.qty;
      $$('button', li).forEach(b => {
        b.dataset.i = i;
        b.setAttribute('aria-label', (b.dataset.d > 0 ? 'Add one ' : 'Remove one ') + name);
      });
      return li;
    }));
  };
  $('#bag-items').addEventListener('click', e => {
    const b = e.target.closest('[data-d]');
    if (!b) return;
    const l = bag[b.dataset.i];
    l.qty += +b.dataset.d;
    if (l.qty < 1) bag.splice(b.dataset.i, 1);
    draw();
    ($(`#bag-items [data-i="${b.dataset.i}"][data-d="${b.dataset.d}"]`) || $('#bag-close')).focus();
  });
  const add = (id, size) => {
    const l = bag.find(x => x.id === id && x.size === size);
    l ? l.qty++ : bag.push({ id, size, qty: 1 });
    draw();
    drawer.showModal();
  };
  $('#bag-open').addEventListener('click', () => drawer.showModal());
  $('#bag-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });

  const picks = form => $$('.sizes', form).map(f => $('input:checked', f)?.value);
  $$('.product form').forEach(form => form.addEventListener('submit', e => {
    e.preventDefault();
    const [size] = picks(form);
    $('.msg', form).textContent = size ? '' : 'Pick a size first.';
    if (size) add(form.closest('.product').dataset.id, 'Size ' + size);
  }));
  $('#set-form').addEventListener('submit', e => {
    e.preventDefault();
    const [tee, hoodie, sweats] = picks(e.target);
    const ok = tee && hoodie && sweats;
    $('.msg', e.target).textContent = ok ? '' : 'Pick a size for all three pieces.';
    if (ok) add(SET.id, `Tee ${tee}, hoodie ${hoodie}, sweats ${sweats}`);
  });
  document.addEventListener('change', e => { const m = e.target.closest('form') && $('.msg', e.target.closest('form')); if (m) m.textContent = ''; });
  draw();

  /* ---------- the print, phrase by phrase ---------- */
  const notes = $$('.note'), print = $('#print');
  const light = part => {
    print.dataset.on = part;
    $$('g[data-part]', print).forEach(g => g.classList.toggle('on', g.dataset.part.split(' ').some(p => part.split(' ').includes(p))));
    notes.forEach(n => n.classList.toggle('on', n.dataset.for === part));
  };
  const pick = () => {
    // the note whose middle sits closest to the reading line
    const line = innerHeight * (innerWidth < 860 ? .72 : .5);
    let best = notes[0], d = Infinity;
    notes.forEach(n => { const r = n.getBoundingClientRect(), x = Math.abs((r.top + r.bottom) / 2 - line); if (x < d) { d = x; best = n; } });
    if (print.dataset.on !== best.dataset.for) light(best.dataset.for);
  };

  /* ---------- the ribbon marks your place ---------- */
  const ribbon = $('#ribbon');
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const start = Math.min(210, innerHeight * .28);
    ribbon.style.height = start + (innerHeight * .94 - start) * Math.min(1, Math.max(0, scrollY / (max || 1))) + 'px';
    pick();
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  onScroll();

  /* ---------- sign-up: not connected until the store is live ---------- */
  $('#signup').addEventListener('submit', e => {
    e.preventDefault();
    $('.msg', e.target).textContent = 'This is a preview, so sign-ups aren’t connected yet. Nothing was saved.';
  });
}
