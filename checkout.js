/* Checkout for the merchant basket: sends the priced cart to the Banana server
   (POST /api/orders) and shows the order code. No signup: name, mobile, address. */
(() => {
  'use strict';
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
  const box = document.querySelector('#checkout');
  if (!box) return;
  const state = { open: false, busy: false, lastKey: '', result: null };

  function shop() { return window.BananaRealProducts && window.BananaRealProducts.shop; }
  function origin() { return window.BananaService ? window.BananaService.origin() : ''; }
  function phone(value) {
    const digits = String(value || '').replace(/[^0-9]/g, '');
    if (/^01[0125][0-9]{8}$/.test(digits)) return '+20' + digits.slice(1);
    if (/^201[0125][0-9]{8}$/.test(digits)) return '+' + digits;
    return '';
  }
  function money(value) { return Number(value).toLocaleString('ar-EG', { maximumFractionDigits: 2 }); }

  function groups(quote) {
    const map = new Map();
    for (const row of quote.rows) {
      if (row.item.type !== 'merchant') continue;
      const store = row.item.store;
      if (!map.has(store.id)) map.set(store.id, { store, items: [], total: 0 });
      const group = map.get(store.id);
      group.items.push({ productId: row.item.id, count: row.count, name: row.item.name });
      group.total += row.total;
    }
    return [...map.values()];
  }

  function renderDone() {
    box.hidden = false;
    box.replaceChildren();
    const done = el('div', null, 'checkout-done');
    done.append(el('h2', 'اتسجل طلبك ✅'));
    for (const row of state.result.codes) {
      done.append(el('p', row.store + ' · كود الأوردر ' + row.code + ' · ' + money(row.total) + ' ج.م', 'checkout-code'));
    }
    done.append(el('p', 'المتجر هيأكد الطلب. احتفظ بكود الأوردر للمتابعة — الدفع كاش عند التسليم.', 'checkout-hint'));
    const again = el('button', 'اطلب حاجة تانية', 'checkout-submit');
    again.type = 'button';
    again.onclick = () => { state.result = null; state.lastKey = ''; render(); };
    done.append(again);
    box.append(done);
  }

  function render() {
    if (state.result) { renderDone(); return; }
    const api = shop();
    const quote = api ? api.quote() : null;
    if (!api || !quote || !quote.count || !origin()) {
      box.hidden = true;
      box.replaceChildren();
      state.lastKey = '';
      return;
    }
    const key = JSON.stringify(quote.rows.map((row) => [row.item.id, row.count])) + origin();
    if (key === state.lastKey && box.hidden === false) return;
    state.lastKey = key;
    const storeGroups = groups(quote);
    box.replaceChildren();
    box.hidden = false;

    const title = el('h2', 'تأكيد الطلب');
    const hint = el('p', 'مفيش دفع أونلاين — بتدفع كاش للمندوب وقت التسليم.', 'checkout-hint');
    box.append(title, hint);

    if (storeGroups.length > 1) {
      box.append(el('p', 'السلة فيها منتجات من ' + storeGroups.length + ' متاجر — هيتعمل أوردر منفصل لكل متجر.', 'checkout-note'));
    }
    for (const group of storeGroups) {
      const line = el('p', group.store.name + ' · ' + money(group.total) + ' ج.م + توصيل ' + money(group.store.fee || 0), 'checkout-store');
      box.append(line);
    }

    const form = el('form', null, 'checkout-form');
    const fields = [
      ['name', 'الاسم', 'text', 'اسمك الكريم'],
      ['phone', 'الموبايل', 'tel', '01xxxxxxxxx'],
      ['address', 'العنوان', 'text', 'الشارع، العلامة المميزة، الدور'],
    ];
    for (const [name, label, type, placeholder] of fields) {
      const wrap = el('label', label);
      const input = document.createElement('input');
      input.name = name;
      input.type = type;
      input.placeholder = placeholder;
      input.required = true;
      if (type === 'tel') input.inputMode = 'tel';
      wrap.append(input);
      form.append(wrap);
    }
    const note = el('label', 'ملاحظات (اختياري)');
    const noteInput = document.createElement('textarea');
    noteInput.name = 'note';
    noteInput.rows = 2;
    noteInput.maxLength = 300;
    note.append(noteInput);
    form.append(note);

    const submit = el('button', 'تأكيد الطلب', 'checkout-submit');
    submit.type = 'submit';
    const status = el('p', null, 'checkout-status');
    status.hidden = true;
    form.append(submit, status);
    box.append(form);

    form.onsubmit = async (event) => {
      event.preventDefault();
      if (state.busy) return;
      const data = new FormData(form);
      const mobile = phone(data.get('phone'));
      if (!mobile) {
        status.textContent = 'اكتب رقم موبايل مصري صحيح (مثال 01012345678).';
        status.hidden = false;
        return;
      }
      const address = String(data.get('address') || '').trim();
      if (address.length < 6) {
        status.textContent = 'اكتب عنوان واضح شوية (الشارع والعلامة المميزة).';
        status.hidden = false;
        return;
      }
      state.busy = true;
      submit.disabled = true;
      status.textContent = 'بنبعت الطلب…';
      status.hidden = false;
      try {
        const codes = [];
        for (const group of storeGroups) {
          const payload = await window.BananaService.request('/api/orders', {
            method: 'POST',
            body: {
              storeId: group.store.id,
              items: group.items.map(({ productId, count }) => ({ productId, count })),
              name: String(data.get('name') || '').trim().slice(0, 80),
              phone: mobile,
              address: address.slice(0, 300),
              note: String(data.get('note') || '').trim().slice(0, 300),
            },
          });
          codes.push({ code: payload.order.code, total: payload.order.total, store: payload.order.storeName });
        }
        for (const row of api.quote().rows) api.updateQuantity(row.item.key, -row.count);
        window.dispatchEvent(new Event('banana-basket'));
        state.result = { codes };
        state.lastKey = '';
        renderDone();
        window.dispatchEvent(new Event('banana-orders-changed'));
      } catch (error) {
        status.textContent = error && error.status === 400 ? 'راجع بيانات الطلب: ' + (error.message || '') : 'مش عارف أبعت الطلب دلوقتي. جرب تاني.';
        status.hidden = false;
      } finally {
        state.busy = false;
        submit.disabled = false;
      }
    };
  }

  for (const name of ['banana-basket', 'banana-catalog']) window.addEventListener(name, render);
  window.addEventListener('hashchange', render);
  setInterval(render, 1500);
  render();
  window.BananaCheckout = { render };
})();
