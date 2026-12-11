/* Catalogue basket: the reference catalogue carries no prices, so the basket
   counts pieces and says the price comes from the branch. It is deliberately
   separate from the priced shop cart. */
(() => {
  'use strict';
  const KEY = 'banana.catalogueCart.v1';
  const fmt = new Intl.NumberFormat('ar-EG');
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };

  function catalogue() {
    return ((globalThis.BananaLuxorProductReferences || {}).grocery) || [];
  }
  function read() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
      const out = {};
      for (const [id, qty] of Object.entries(raw || {})) {
        if (typeof id === 'string' && Number.isSafeInteger(qty) && qty > 0 && qty < 100) out[id] = qty;
      }
      return out;
    } catch { return {}; }
  }
  function write(cart) {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* private mode: basket stays in memory */ }
    sync();
  }
  function count() { return Object.values(read()).reduce((sum, qty) => sum + qty, 0); }
  function lines() {
    const cart = read();
    return catalogue().filter((row) => cart[row.id]).map((row) => ({ row, qty: cart[row.id] }));
  }
  function add(id, amount = 1) {
    const cart = read();
    cart[id] = Math.min(99, (cart[id] || 0) + amount);
    write(cart);
  }
  function setQty(id, qty) {
    const cart = read();
    if (qty <= 0) delete cart[id]; else cart[id] = Math.min(99, qty);
    write(cart);
  }
  function clear() { write({}); }

  let bar = null;
  let sheet = null;

  function ensureBar() {
    if (bar) return bar;
    bar = el('div', null, 'catalogue-cartbar');
    bar.hidden = true;
    const open = el('button', null, 'catalogue-cartbar-open');
    open.type = 'button';
    open.setAttribute('aria-label', 'افتح سلة الكتالوج');
    bar.append(open);
    open.onclick = openSheet;
    document.body.append(bar);
    return bar;
  }

  function ensureSheet() {
    if (sheet) return sheet;
    sheet = el('dialog', null, 'catalogue-cart-sheet');
    document.body.append(sheet);
    sheet.addEventListener('close', () => sheet.remove());
    return sheet;
  }

  function openSheet() {
    const dialog = ensureSheet();
    dialog.replaceChildren();
    const head = el('div', null, 'catalogue-cart-head');
    const headIcon = el('img', null, 'catalogue-cart-icon');
    headIcon.src = 'assets/brand/icon-basket.svg';
    headIcon.alt = '';
    const title = el('h2', 'سلة الكتالوج');
    title.id = 'catalogue-cart-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const close = el('button', 'إغلاق', 'catalogue-cart-close');
    close.type = 'button';
    close.onclick = () => dialog.close();
    head.append(headIcon, title, close);
    dialog.append(head);
    const rows = lines();
    const list = el('div', null, 'catalogue-cart-list');
    if (!rows.length) list.append(el('p', 'السلة فاضية. اضغط «أضف» على أي منتج في الكتالوج.', 'market-empty'));
    for (const { row, qty } of rows) {
      const line = el('div', null, 'catalogue-cart-line');
      const thumb = el('span', null, 'catalogue-cart-thumb');
      if (row.views && row.views.length) {
        const img = el('img'); img.src = row.views[0].image; img.alt = ''; img.width = img.height = 64; img.loading = 'lazy';
        thumb.append(img);
      }
      const body = el('span', null, 'catalogue-cart-body');
      body.append(el('strong', row.name));
      if (row.size) body.append(el('small', row.size));
      const steps = el('span', null, 'catalogue-cart-steps');
      const minus = el('button', '−', 'catalogue-cart-step'); minus.type = 'button';
      minus.setAttribute('aria-label', 'قلل ' + row.name);
      minus.onclick = () => { setQty(row.id, qty - 1); openSheet(); };
      const value = el('b', fmt.format(qty));
      const plus = el('button', '+', 'catalogue-cart-step'); plus.type = 'button';
      plus.setAttribute('aria-label', 'زود ' + row.name);
      plus.onclick = () => { setQty(row.id, qty + 1); openSheet(); };
      steps.append(minus, value, plus);
      line.append(thumb, body, steps);
      list.append(line);
    }
    dialog.append(list);
    const note = el('p', 'السعر عند الفرع. الكتالوج مرجعي ومفيش أسعار أونلاين، فالطلب بيتأكد مع الفرع قبل التحضير.', 'catalogue-cart-note');
    const foot = el('div', null, 'catalogue-cart-foot');
    const total = el('span', null, 'catalogue-cart-total');
    total.append(el('b', fmt.format(count())), el('small', 'صنف · السعر عند الفرع'));
    const wipe = el('button', 'مسح السلة', 'catalogue-cart-clear'); wipe.type = 'button';
    wipe.disabled = !rows.length;
    wipe.onclick = () => { clear(); openSheet(); };
    foot.append(total, wipe);
    dialog.append(note, foot);
    dialog.showModal();
  }

  function sync() {
    const n = count();
    const b = ensureBar();
    const onCartPage = (location.hash || '').startsWith('#cart');
    b.hidden = n === 0 || onCartPage;
    if (b.hidden) return;
    const open = b.querySelector('.catalogue-cartbar-open');
    open.replaceChildren();
    const barIcon = el('img', null, 'catalogue-cartbar-icon');
    barIcon.src = 'assets/brand/icon-basket-light.svg';
    barIcon.alt = '';
    open.append(barIcon, el('span', fmt.format(n) + ' صنف في السلة'), el('small', 'السعر عند الفرع'), el('b', 'اعرض السلة'));
  }

  function button(row) {
    const b = el('button', 'أضف', 'catalogue-add');
    b.type = 'button';
    b.setAttribute('aria-label', 'أضف ' + row.name + ' للسلة');
    b.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      add(row.id, 1);
      b.textContent = 'في السلة ✓';
      b.classList.add('added');
      setTimeout(() => { b.textContent = 'أضف'; b.classList.remove('added'); }, 1400);
    };
    return b;
  }

  window.addEventListener('hashchange', sync);
  document.addEventListener('DOMContentLoaded', sync);
  if (document.readyState !== 'loading') sync();

  globalThis.BananaCart = { add, setQty, count, lines, clear, button, sync, open: openSheet };
})();
