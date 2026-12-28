{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const money = n => '$' + n;
  const ROOT = new URL('..', document.currentScript.src);

  /* ---------- bag (kept in this browser only) ---------- */
  const KEY = 'epilego-bag', MAX = 10;
  const item = id => id === SET.id ? SET : PRODUCTS.find(p => p.id === id);
  const load = () => {
    try {
      const b = JSON.parse(localStorage.getItem(KEY));
      return Array.isArray(b) ? b.filter(l => l && item(l.id) && typeof l.size === 'string' && Number.isInteger(l.qty) && l.qty > 0) : [];
    } catch { return []; }
  };
  let bag = load();
  const drawer = $('#bag'), note = $('#bag-note');

  const say = (text, label, act) => {
    note.textContent = text;
    if (!label) return;
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', act);
    note.append(' ', b);
  };

  const draw = () => {
    try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch {}
    const count = bag.reduce((n, l) => n + l.qty, 0);
    const total = bag.reduce((n, l) => n + l.qty * item(l.id).price, 0);
    $('#bag-count').textContent = count;
    $('#bag-open').setAttribute('aria-label', `Open bag, ${count} ${count === 1 ? 'item' : 'items'}`);
    $('#bag-total').textContent = money(total);
    $('#bag-ship').textContent = total > FREE_SHIPPING_OVER ? 'Your order ships free.' : `Orders over ${money(FREE_SHIPPING_OVER)} ship free.`;
    const pieces = bag.reduce((n, l) => n + l.qty * (l.id === SET.id ? PRODUCTS.length : 1), 0);
    $('#bag-min').hidden = pieces >= MIN_PIECES;
    $('#bag-empty').hidden = count > 0;
    $('#bag-foot').hidden = !count;
    $('#bag-items').replaceChildren(...bag.map((l, i) => {
      const li = document.createElement('li'), p = item(l.id);
      li.innerHTML = '<div><a></a><span class="opt"></span></div><span class="line"></span><div class="qty"><button type="button" data-d="-1">−</button><span></span><button type="button" data-d="1">+</button></div><button type="button" class="remove">Remove</button>';
      $('a', li).textContent = p.name;
      $('a', li).href = new URL(p.page, ROOT);
      $('.opt', li).textContent = l.size;
      $('.line', li).textContent = money(p.price * l.qty);
      $('.qty span', li).textContent = l.qty;
      const [less, more, remove] = $$('button', li);
      less.disabled = l.qty === 1;
      more.disabled = l.qty === MAX;
      less.setAttribute('aria-label', 'One fewer ' + p.name);
      more.setAttribute('aria-label', 'One more ' + p.name);
      remove.setAttribute('aria-label', 'Remove ' + p.name);
      li.dataset.i = i;
      return li;
    }));
    if (!note.textContent) offerSet();
  };

  // One of each piece costs more than the set, so say so.
  const offerSet = () => {
    const one = PRODUCTS.map(p => bag.find(l => l.id === p.id));
    if (one.some(l => !l)) return;
    const save = PRODUCTS.reduce((n, p) => n + p.price, 0) - SET.price;
    say(`These three make a Founding set.`, `Switch and save ${money(save)}`, () => {
      one.forEach(l => { l.qty--; });
      bag = bag.filter(l => l.qty > 0);
      note.textContent = '';
      put(SET.id, one.map((l, i) => `${PRODUCTS[i].short} ${l.size.replace('Size ', '')}`).join(', '));
      $('#bag-close').focus();
    });
  };

  const put = (id, size) => {
    const l = bag.find(x => x.id === id && x.size === size);
    if (l && l.qty >= MAX) say(`${MAX} is the most you can add of one size.`);
    else if (l) l.qty++; else bag.push({ id, size, qty: 1 });
    draw();
  };

  let removed = [];
  const offerUndo = () => {
    note.textContent = '';
    if (!removed.length) return;
    say(`Removed ${item(removed.at(-1)[1].id).name}.`, 'Undo', () => {
      const [i, l] = removed.pop();
      bag.splice(i, 0, l);
      offerUndo();
      draw();
      ($('button', note) || $('#bag-close')).focus();
    });
  };

  $('#bag-items').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = +b.closest('li').dataset.i, l = bag[i];
    note.textContent = '';
    if (b.dataset.d) {
      removed = [];
      l.qty = Math.min(MAX, Math.max(1, l.qty + +b.dataset.d));
      draw();
      const again = $(`#bag-items li:nth-child(${i + 1}) [data-d="${b.dataset.d}"]`);
      (again.disabled ? $(`#bag-items li:nth-child(${i + 1}) [data-d="${-b.dataset.d}"]`) : again).focus();
    } else {
      bag.splice(i, 1);
      removed.push([i, l]);
      offerUndo();
      draw();
      $('button', note).focus();
    }
  });
  $('#bag-open').addEventListener('click', () => { removed = []; note.textContent = ''; bag = load(); draw(); drawer.showModal(); });
  $('#bag-email')?.addEventListener('click', e => { e.preventDefault(); drawer.close(); $('#email').focus(); $('#signup').scrollIntoView({ block: 'center' }); });
  $('#bag-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
  addEventListener('storage', e => { if (e.key === KEY) { bag = load(); draw(); } });
  draw();

  /* ---------- choosing sizes ---------- */
  let adding = false;
  $$('.buy').forEach(form => {
    const msg = $('.msg', form);
    const mark = (g, bad) => { g.classList.toggle('bad', bad); $('.need', g).hidden = !bad; $$('input', g).forEach(i => bad ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); };
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (adding) return;
      const groups = $$('.sizes', form);
      const picked = groups.map(g => $('input:checked', g)?.value);
      const missing = groups.filter((g, i) => !picked[i]);
      groups.forEach(g => mark(g, missing.includes(g)));
      if (missing.length) {
        const names = missing.map(g => $('legend', g).textContent.toLowerCase());
        msg.textContent = groups.length === 1 ? 'Pick a size first.' : `Pick a size for the ${new Intl.ListFormat('en').format(names)}.`;
        $('input', missing[0]).focus({ preventScroll: true });
        form.scrollIntoView({ block: 'center' });
        return;
      }
      removed = [];
      note.textContent = '';
      bag = load();
      put(form.dataset.id, groups.length === 1 ? 'Size ' + picked[0] : PRODUCTS.map((p, i) => `${p.short} ${picked[i]}`).join(', '));
      const open = () => { adding = false; if (!drawer.open) drawer.showModal(); };
      adding = true;
      window.epilegoFly ? epilegoFly(form, open) : open(); // js/motion/bag.js: the piece flies into the bag first
    });
    const barText = form === $('.buy') && $('button.bar strong');
    form.addEventListener('change', e => {
      if (barText && $$('.sizes', form).every(g => $('input:checked', g))) barText.textContent = 'Add to bag';
      msg.textContent = ''; mark(e.target.closest('.sizes'), false); });
  });

  /* ---------- the print, phrase by phrase ---------- */
  const notes = $$('.note'), print = $('#print');
  const light = part => {
    print.dataset.on = part;
    const parts = part.split(' ');
    $$('g[data-part]', print).forEach(g => g.classList.toggle('on', parts.includes(g.dataset.part)));
    notes.forEach(n => n.classList.toggle('on', n.dataset.for === part));
  };
  const pick = () => {
    if (!print) return;
    const line = innerHeight * (innerWidth < 860 ? .72 : .5); // the note nearest this height is the one being read
    let best, d = Infinity;
    notes.forEach(n => { const r = n.getBoundingClientRect(), x = Math.abs((r.top + r.bottom) / 2 - line); if (x < d) { d = x; best = n; } });
    if (print.dataset.on !== best.dataset.for) light(best.dataset.for);
  };

  /* ---------- the ribbon marks your place ---------- */
  const ribbon = $('#ribbon'), bar = $('#bar'), setForm = $('.buy'), foot = $('.foot'), verse = $('#verse');
  if (bar?.type === 'button') bar.addEventListener('click', () => setForm.requestSubmit());
  let queued = false;
  const onScroll = () => {
    queued = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const start = Math.min(210, innerHeight * .28);
    const full = ribbon.offsetHeight, out = start + (innerHeight * .94 - start) * Math.min(1, Math.max(0, scrollY / (max || 1)));
    ribbon.style.setProperty('--up', full - out + 'px'); // how much of the cloth is still above the screen
    if (bar) {
      const f = setForm.getBoundingClientRect(), btn = $('.btn', setForm).getBoundingClientRect();
      const v = verse?.getBoundingClientRect();
      const reading = v && v.top < innerHeight * .6 && v.bottom > innerHeight * .4;
      const show = innerHeight > 500 && (!verse || scrollY > innerHeight * .8) && !reading && (btn.bottom < 0 || f.top > innerHeight - 40) && foot.getBoundingClientRect().top > innerHeight;
      bar.classList.toggle('show', show);
      bar.inert = !show;
    }
    pick();
  };
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } };
  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  onScroll();

  /* ---------- email sign-up ---------- */
  $('#signup')?.addEventListener('submit', async e => {
    e.preventDefault();
    const form = e.target, msg = $('.msg', form), email = $('#email'), btn = $('.btn', form);
    const bad = !email.value.trim() ? 'Type your email address first.' : !email.checkValidity() ? 'That email looks incomplete. It needs an @ and a domain, like you@example.com.' : '';
    bad ? email.setAttribute('aria-invalid', 'true') : email.removeAttribute('aria-invalid');
    msg.textContent = bad;
    if (bad) return email.focus();
    if (!SIGNUP_URL) { msg.textContent = 'Sign-ups aren’t connected in this preview. Your email wasn’t saved.'; return; }
    btn.disabled = true; btn.textContent = 'Sending…';
    try {
      const r = await fetch(SIGNUP_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email.value.trim() }) });
      if (!r.ok) throw 0;
      location.href = new URL('thank-you.html', ROOT);
    } catch {
      msg.textContent = 'We couldn’t add you just now. Check your connection and try again.';
      btn.disabled = false; btn.textContent = 'Email me';
    }
  });

  /* ---------- the founder code pop-up ---------- */
  const pop = $('#founder');
  if (pop) {
    const LAST = FOUNDER_CODE.length - 1;
    const store = (box, key, val) => { try { return val ? window[box].setItem(key, val) : window[box].getItem(key); } catch { return null; } };
    const input = $('#founder-contact'), msg = $('#founder-msg'), code = $('#founder-code'), done = $('#founder-done'), form = $('form', pop), list = $('ol', pop), cloth = $('.cloth', pop);
    list.replaceChildren(...[...FOUNDER_CODE].map(() => document.createElement('li')));
    cloth.style.setProperty('--n', FOUNDER_CODE.length);

    // The ribbon moves one letter at a time, so a pasted or autofilled address still reveals slowly.
    let shown = 0, want = 0, timer;
    const paint = () => {
      [...list.children].forEach((li, i) => { li.textContent = i < shown ? FOUNDER_CODE[i] : ''; li.classList.toggle('on', i < shown); });
      cloth.style.setProperty('--shown', shown);
    };
    const step = () => {
      clearTimeout(timer);
      if (shown === want) return;
      shown += Math.sign(want - shown);
      paint();
      timer = setTimeout(step, 130);
    };
    const digits = v => v.replace(/\D/g, '');
    const isPhone = v => /^[+\d\s().-]+$/.test(v);
    const progress = v => isPhone(v) ? digits(v).length / 10 : v.length / 14;
    input.addEventListener('input', () => {
      const v = input.value.trim();
      msg.textContent = '';
      input.removeAttribute('aria-invalid');
      want = v ? Math.min(LAST, Math.max(1, Math.floor(progress(v) * LAST))) : 0;
      step();
    });

    const oldCopy = () => { // for browsers that block the clipboard API; must run inside the open dialog
      const t = document.createElement('textarea');
      t.value = FOUNDER_CODE; t.readOnly = true; t.style.cssText = 'position:fixed;opacity:0;font-size:16px';
      pop.append(t); t.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      t.remove();
      return ok;
    };
    const copy = async () => {
      try { await navigator.clipboard.writeText(FOUNDER_CODE); return true; } catch { return oldCopy(); }
    };
    const told = ok => ok ? 'Copied to your clipboard.' : 'Your browser blocked copying. Press and hold the code to copy it.';

    const finish = () => {
      want = FOUNDER_CODE.length; step();
      form.hidden = true; done.hidden = false;
      code.textContent = FOUNDER_CODE;
      $('#founder-title').textContent = 'You have the founder code';
      $('#founder-lede').textContent = 'It’s tied to the email you gave us. Use that email at checkout when pre-orders open January 30.';
    };
    const send = async v => {
      if (!SIGNUP_URL) return 'Sign-ups aren’t connected in this preview, so your details weren’t saved.';
      try {
        const r = await fetch(SIGNUP_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isPhone(v) ? { phone: v } : { email: v }) });
        if (!r.ok) throw 0;
        return '';
      } catch { return 'The code is yours, but we couldn’t save your details. Try the email form at the bottom of the page.'; }
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const v = input.value.trim(), n = digits(v).length;
      const bad = !v ? 'Type your email or phone number first.'
        : isPhone(v) ? (n < 10 || n > 15 ? 'That number looks incomplete. Include the area code.' : '')
        : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email looks incomplete. It needs an @ and a domain, like you@example.com.';
      msg.textContent = bad;
      if (bad) { input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      const copying = copy(); // first, while the tap still counts as permission
      const sending = send(v);
      store('localStorage', 'epilego-founder', '1');
      finish();
      code.focus({ preventScroll: true });
      const text = told(await copying);
      msg.textContent = text;
      const problem = await sending;
      if (problem) msg.textContent = text + ' ' + problem;
    });
    $('.btn', done).addEventListener('click', async () => { msg.textContent = told(await copy()); });

    const open = () => {
      pop.showModal();
      // On phones, don't throw the keyboard over the pop-up before they've read it.
      (!done.hidden ? code : matchMedia('(pointer:fine)').matches ? input : $('#founder-title')).focus({ preventScroll: true });
    };
    pop.addEventListener('close', () => store('sessionStorage', 'epilego-founder-seen', '1'));
    $('#founder-close').addEventListener('click', () => pop.close());
    pop.addEventListener('click', e => { if (e.target === pop) pop.close(); });
    $('#founder-open').addEventListener('click', open);

    // Opens by itself once per visit, and never again once they have the code.
    if (store('localStorage', 'epilego-founder')) finish();
    else if (!store('sessionStorage', 'epilego-founder-seen') && !window.epilegoFounderSeen) open();
    window.epilegoFounderSeen = true;
  }
}
