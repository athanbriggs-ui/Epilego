{
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const { set: SET, pieces: PIECES, currency, freeOver, minPieces, urls, founderCode: FOUNDER_CODE, founderPercent } = window.EPILEGO; // snippets/config.liquid
  const money = cents => new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: cents % 100 ? 2 : 0 }).format(cents / 100);

  /* ---------- bag: Shopify's own cart ---------- */
  const MAX = 10, OFFLINE = 'We couldn’t reach the shop. Check your connection and try again.';
  const drawer = $('#bag'), note = $('#bag-note');
  let cart = null, hasCode = false;
  try { hasCode = !!FOUNDER_CODE && !!localStorage.getItem('epilego-founder'); } catch {}

  const api = async (path, body) => {
    let r;
    try { r = await fetch(urls.root + path, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) } : { headers: { Accept: 'application/json' } }); }
    catch { throw new Error(OFFLINE); }
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.description || data.message || OFFLINE);
    return data;
  };
  const refresh = async () => { cart = await api('cart.js'); draw(); };

  const say = (text, label, act) => {
    note.textContent = text;
    if (!label) return;
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.addEventListener('click', act);
    note.append(' ', b);
  };

  const choice = l => (l.options_with_values || []).filter(o => o.value !== 'Default Title').map(o => `${o.name} ${o.value}`).join(', ');
  const count = n => { $('#bag-count').textContent = n; $('#bag-open').setAttribute('aria-label', `Open bag, ${n} ${n === 1 ? 'item' : 'items'}`); };

  const draw = () => {
    const pieces = cart.items.reduce((n, l) => n + l.quantity * (l.handle === SET?.handle ? 3 : 1), 0);
    count(cart.item_count);
    $('#bag-total').textContent = money(cart.total_price);
    // Carries the code to checkout. Shopify still checks the email there before it takes anything off.
    const off = $('#bag-founder');
    off.hidden = !hasCode || !founderPercent;
    off.textContent = `${money(Math.round(cart.total_price * (100 - founderPercent) / 100))} with ${FOUNDER_CODE}, when you check out with the email you signed up with.`;
    if ($('#bag-code')) $('#bag-code').disabled = !hasCode;
    $('#bag-ship').textContent = cart.total_price > freeOver ? 'Your order ships free.' : `Orders over ${money(freeOver)} ship free.`;
    $('#bag-min').hidden = pieces >= minPieces;
    $('#bag-go')?.setAttribute('aria-disabled', pieces < minPieces);
    $('#bag-empty').hidden = cart.item_count > 0;
    $('#bag-foot').hidden = !cart.item_count;
    $('#bag-items').replaceChildren(...cart.items.map((l, i) => {
      const li = document.createElement('li');
      li.innerHTML = '<div><a></a><span class="opt"></span></div><span class="line"></span><div class="qty"><button type="button" data-d="-1">−</button><span></span><button type="button" data-d="1">+</button></div><button type="button" class="remove">Remove</button>';
      $('a', li).textContent = l.product_title;
      $('a', li).href = l.url;
      $('.opt', li).textContent = choice(l);
      $('.line', li).textContent = money(l.final_line_price);
      $('.qty span', li).textContent = l.quantity;
      const [less, more, remove] = $$('button', li);
      less.disabled = l.quantity === 1;
      more.disabled = l.quantity >= MAX;
      less.setAttribute('aria-label', 'One fewer ' + l.product_title);
      more.setAttribute('aria-label', 'One more ' + l.product_title);
      remove.setAttribute('aria-label', 'Remove ' + l.product_title);
      li.dataset.i = i;
      return li;
    }));
    if (!note.textContent) offerSet();
  };

  // One of each piece costs more than the set, so say so.
  const offerSet = () => {
    if (!SET || PIECES.length < 3) return;
    const one = PIECES.map(p => cart.items.find(l => l.handle === p.handle));
    if (one.some(l => !l)) return;
    const sizes = one.map(l => l.options_with_values[0].value);
    const v = SET.variants.find(v => v.available && v.options.every((o, i) => o === sizes[i]));
    const save = PIECES.reduce((n, p) => n + p.price, 0) - SET.price;
    if (!v || save <= 0) return;
    say('These three make a Founding set.', `Switch and save ${money(save)}`, () => change(async () => {
      await api('cart/add.js', { items: [{ id: v.id, quantity: 1 }] });
      await api('cart/update.js', { updates: Object.fromEntries(one.map(l => [l.key, l.quantity - 1])) });
      note.textContent = '';
      await refresh();
      $('#bag-close').focus();
    }));
  };

  // One change at a time, so quick taps can't race each other.
  let busy = false;
  const change = async work => {
    if (busy) return;
    busy = true;
    drawer.setAttribute('aria-busy', 'true');
    try { await work(); } catch (e) { note.textContent = e.message; await refresh().catch(() => {}); }
    drawer.removeAttribute('aria-busy');
    busy = false;
  };

  $('#bag-items').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = +b.closest('li').dataset.i, l = cart.items[i];
    change(async () => {
      note.textContent = '';
      const quantity = b.dataset.d ? Math.min(MAX, Math.max(1, l.quantity + +b.dataset.d)) : 0;
      await api('cart/change.js', { id: l.key, quantity });
      if (quantity) {
        await refresh();
        const again = $(`#bag-items li:nth-child(${i + 1}) [data-d="${b.dataset.d}"]`);
        (again?.disabled ? $(`#bag-items li:nth-child(${i + 1}) [data-d="${-b.dataset.d}"]`) : again)?.focus();
      } else {
        say(`Removed ${l.product_title}.`, 'Undo', () => change(async () => {
          await api('cart/add.js', { items: [{ id: l.variant_id, quantity: l.quantity }] });
          note.textContent = '';
          await refresh();
          $('#bag-close').focus();
        }));
        await refresh();
        $('button', note).focus();
      }
    });
  });
  $('#bag-open').addEventListener('click', () => { note.textContent = ''; if (cart) draw(); drawer.showModal(); refresh().catch(e => { note.textContent = e.message; }); });
  $('#bag-email')?.addEventListener('click', e => { e.preventDefault(); drawer.close(); $('#email').focus(); $('#signup').scrollIntoView({ block: 'center' }); });
  $('#bag-close').addEventListener('click', () => drawer.close());
  drawer.addEventListener('click', e => { if (e.target === drawer) drawer.close(); });
  $('#bag-go')?.addEventListener('click', e => { if (e.currentTarget.getAttribute('aria-disabled') === 'true') e.preventDefault(); });
  addEventListener('pageshow', e => { if (e.persisted) refresh().catch(() => {}); });
  refresh().catch(() => {});

  /* ---------- choosing sizes ---------- */
  let adding = false;
  $$('.buy').forEach(form => {
    const msg = $('.msg', form), variants = JSON.parse($('script', form)?.textContent || '[]');
    const mark = (g, bad) => { g.classList.toggle('bad', bad); $('.need', g).hidden = !bad; $$('input', g).forEach(i => bad ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid')); };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      if (adding) return;
      const groups = $$('.sizes', form);
      const picked = groups.map(g => $('input:checked', g)?.value);
      const missing = groups.filter((g, i) => !picked[i]);
      groups.forEach(g => mark(g, missing.includes(g)));
      if (missing.length) {
        const names = missing.map(g => $('legend', g).textContent.trim().toLowerCase());
        msg.textContent = groups.length === 1 ? 'Pick a size first.' : `Pick a size for the ${new Intl.ListFormat('en').format(names)}.`;
        $('input', missing[0]).focus({ preventScroll: true });
        form.scrollIntoView({ block: 'center' });
        return;
      }
      const v = variants.find(v => picked.every((p, i) => p === v.options[i]));
      if (!v?.available) { msg.textContent = groups.length === 1 ? 'That size is sold out.' : 'Those sizes are sold out together. Try another mix.'; return; }
      adding = true;
      msg.textContent = '';
      note.textContent = '';
      let problem = '';
      const saving = api('cart/add.js', { items: [{ id: v.id, quantity: 1 }] }).then(refresh).catch(err => { problem = err.message; });
      const open = async () => {
        await saving;
        adding = false;
        if (problem) msg.textContent = problem; else if (!drawer.open) drawer.showModal();
      };
      window.epilegoFly ? epilegoFly(form, open) : open(); // motion-bag.js: the piece flies into the bag first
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

  /* ---------- email sign-up: Shopify's customer form ---------- */
  $('#signup')?.addEventListener('submit', e => {
    const msg = $('.msg', e.target), email = $('#email');
    const bad = !email.value.trim() ? 'Type your email address first.' : !email.checkValidity() ? 'That email looks incomplete. It needs an @ and a domain, like you@example.com.' : '';
    bad ? email.setAttribute('aria-invalid', 'true') : email.removeAttribute('aria-invalid');
    msg.textContent = bad;
    if (bad) { e.preventDefault(); email.focus(); }
  });

  /* ---------- the founder code pop-up ---------- */
  const pop = $('#founder');
  if (pop && FOUNDER_CODE) {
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
    const progress = v => v.length / 14;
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
      hasCode = true;
      if (cart) draw();
      $$('.with-code').forEach(p => { $('span', p).textContent = $('span', p).textContent.replace('the founder code', 'your founder code'); $('button', p)?.remove(); });
      form.hidden = true; done.hidden = false;
      code.textContent = FOUNDER_CODE;
      $('#founder-title').textContent = 'You have the founder code';
      $('#founder-lede').textContent = window.EPILEGO.founderNote;
    };
    // Shopify saves the address as a subscriber. Sometimes it wants an "are you human" check first, which needs a page of its own.
    const send = async () => {
      try {
        const r = await fetch(form.action, { method: 'POST', body: new FormData(form) });
        if (/challenge/.test(r.url)) {
          const b = Object.assign(document.createElement('button'), { type: 'button', className: 'txt', textContent: 'Finish signing up' });
          b.addEventListener('click', () => HTMLFormElement.prototype.submit.call(form));
          return b;
        }
        if (!r.ok || !/customer_posted=true/.test(r.url)) throw 0;
        return '';
      } catch { return 'The code is yours, but we couldn’t save your email. Try the form at the bottom of the page.'; }
    };
    form.addEventListener('submit', async e => {
      e.preventDefault();
      const v = input.value.trim();
      const bad = !v ? 'Type your email first.'
        : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'That email looks incomplete. It needs an @ and a domain, like you@example.com.';
      msg.textContent = bad;
      if (bad) { input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      const copying = copy(); // first, while the tap still counts as permission
      const sending = send();
      store('localStorage', 'epilego-founder', '1');
      finish();
      code.focus({ preventScroll: true });
      const text = told(await copying);
      msg.textContent = text;
      const problem = await sending;
      if (problem) msg.append(' ', problem);
    });
    $('button', done).addEventListener('click', async () => { msg.textContent = told(await copy()); });

    const open = () => {
      pop.showModal();
      // On phones, don't throw the keyboard over the pop-up before they've read it.
      (!done.hidden ? code : matchMedia('(pointer:fine)').matches ? input : $('#founder-title')).focus({ preventScroll: true });
    };
    pop.addEventListener('close', () => store('sessionStorage', 'epilego-founder-seen', '1'));
    $('#founder-close').addEventListener('click', () => pop.close());
    pop.addEventListener('click', e => { if (e.target === pop) pop.close(); });
    $('#founder-open').addEventListener('click', open);
    $$('.get-code').forEach(b => b.addEventListener('click', open));
    // On a page with sizes, go to them. Anywhere else the link goes to the set.
    $('#founder-next').addEventListener('click', e => {
      const sizes = $('.buy');
      if (!sizes) return;
      e.preventDefault();
      pop.close();
      sizes.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
      $('input,button', sizes)?.focus({ preventScroll: true });
    });

    // Opens by itself once per visit, and never again once they have the code.
    if (store('localStorage', 'epilego-founder')) finish();
    else if (!store('sessionStorage', 'epilego-founder-seen') && !window.Shopify?.designMode && !pop.dataset.quiet) open();
  }
}
