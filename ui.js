(function () {
  'use strict';

  const { homeCategories, featured } = BananaCatalog;
  const logic = BananaLogic;
  const money = logic.formatMoney;
  const number = new Intl.NumberFormat('ar-EG');
  const date = new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium' });
  const demoLocations = {
    luxor: 'الأقصر، الأقصر',
    karnak: 'الكرنك، الأقصر',
    esna: 'إسنا، الأقصر',
    armant: 'أرمنت، الأقصر',
    qurna: 'القرنة، الأقصر',
    adaisat: 'العديسات، الأقصر',
    bayadiya: 'البياضية، الأقصر',
    maadi: 'المعادي، القاهرة',
    zamalek: 'الزمالك، القاهرة',
  };
  const governorates = [
    { name: 'الأقصر', zones: ['luxor', 'karnak', 'esna', 'armant', 'qurna', 'adaisat', 'bayadiya'] },
    { name: 'القاهرة', zones: ['maadi', 'zamalek'] },
  ];
  const steps = ['تم التأكيد', 'قيد التجهيز', 'في الطريق', 'تم التسليم'];
  const storeSteps = ['اتأكد الطلب', 'قيد التجهيز', 'تم الاستلام من المتجر', 'تم التسليم'];
  const actions = ['ابدأ التجهيز (محاكاة)', 'ابدأ التوصيل (محاكاة)', 'أكد التسليم (محاكاة)'];
  const photos = new Set(featured.map(({ id }) => id));
  const views = new Set(['home', 'search', 'cart', 'orders', 'assistant', 'profile', 'tracking', 'support', 'markets']);
  const orderCode = /^BN-[A-Z0-9]{6}$/;
  const storageKey = 'banana-demo-v1';
  const localeKey = 'banana-assistant-locale-v1';
  const locales = new Map([
    ['auto', 'تلقائي حسب لغة رسالتك'],
    ['ar-EG', 'العربية · مصري'], ['ar-SA', 'العربية · خليجي'],
    ['ar-LB', 'العربية · شامي'], ['ar-MA', 'العربية · مغربي'],
    ['en-US', 'English'], ['fr-FR', 'Français'], ['es-ES', 'Español'],
    ['de-DE', 'Deutsch'], ['hi-IN', 'हिन्दी'], ['ur-PK', 'اردو'],
  ]);
  const categoryArt = new Set(['restaurant', 'grocery', 'produce', 'daily']);
  const brandIcons = {
    search: 'search', bag: 'cart', truck: 'truck', box: 'box', pin: 'pin',
    restaurant: 'restaurant', grocery: 'basket', produce: 'produce', daily: 'box'
  };
  const $ = (selector) => document.querySelector(selector);
  const sheet = $('#sheet');
  const intro = $('#brand-intro');
  const input = $('#query');
  const toast = $('#toast');
  let data = loadData();
  let view = '';
  let marketPath = '';
  let trackingOrderId = '';
  let supportRoute = '';
  let trackingDemo = false;
  let liveTracking;
  let category = 'all';
  let calorieLimit = null;
  let showAll = false;
  let deliveryMode = 'separate';
  let celebratingOrderId;
  let returnFocus;
  let toastTimer;
  let devicePosition = null;
  let deviceLocationMessage = '';
  let requestingLocation = false;
  let preferredLocale = loadLocale();

  const icon = (name, extraClass = '') => brandIcons[name]
    ? `<img class="brief-icon ${extraClass}" src="assets/brand/icon-${brandIcons[name]}.png" alt="">`
    : `<svg class="icon ${extraClass}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const pressed = (value) => String(Boolean(value));

  function loadLocale() {
    try {
      const saved = localStorage.getItem(localeKey);
      return locales.has(saved) ? saved : 'ar-EG';
    } catch {
      return 'ar-EG';
    }
  }

  // بنانا عربية على طول. «تلقائي» بيخلّي المساعد يرد بلغة رسالة المستخدم،
  // لكن لغة الواجهة تفضل عربي مهما كانت لغة الجهاز.
  function getLocale() {
    if (preferredLocale !== 'auto') return preferredLocale;
    return 'ar-EG';
  }

  function loadData() {
    const empty = { cart: {}, orders: [], location: 'luxor', profile: { name: '' } };
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved || typeof saved !== 'object') return empty;
      const location = Object.hasOwn(demoLocations, saved.location) ? saved.location : empty.location;
      const orders = Array.isArray(saved.orders) ? saved.orders.filter(validOrder) : [];
      return { cart: logic.sanitizeCart(saved.cart), location, orders, profile: { name: profileName(saved.profile?.name) } };
    } catch {
      return empty;
    }
  }

  function profileName(value) {
    return typeof value === 'string' ? value.trim().slice(0, 40) : '';
  }

  function validOrder(order) {
    return order && typeof order.id === 'string' && orderCode.test(order.id) &&
      Object.hasOwn(demoLocations, order.location) && ['separate', 'bundle'].includes(order.mode) &&
      Number.isSafeInteger(order.stage) && order.stage >= 0 && order.stage < steps.length &&
      Number.isFinite(order.total) && Number.isFinite(order.createdAt) &&
      !Number.isNaN(new Date(order.createdAt).valueOf()) && Array.isArray(order.stores) &&
      order.stores.length && order.stores.every((store) => store && logic.getStore(store.id) &&
        Number.isFinite(store.subtotal) && Array.isArray(store.items) && store.items.length &&
        store.items.every((item) => item && logic.getProduct(item.id) &&
          Number.isSafeInteger(item.quantity) && item.quantity > 0));
  }

  function saveData() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  }

  function notify(message, persisted = true) {
    toast.textContent = persisted ? message : `${message} · الحفظ متاح للجلسة الحالية فقط`;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2400);
  }

  function changeView(next, focus = true) {
    const [, routeOrder, routeReason] = location.hash.split('/');
    const nextOrderId = next === 'tracking' ? routeOrder || '' : '';
    const nextSupport = next === 'support' ? `${routeOrder || ''}/${routeReason || ''}` : '';
    if (view === next && (next !== 'markets' || marketPath === location.hash) && trackingOrderId === nextOrderId && supportRoute === nextSupport) return;
    const starting = view === '';
    if (view === 'assistant' && next !== 'assistant') assistant.onLeave();
    if (view === 'support') support.onLeave();
    liveTracking?.destroy();
    liveTracking = undefined;
    trackingDemo = false;
    view = next;
    marketPath = location.hash;
    $('#markets-view').hidden = next !== 'markets';
    if (next === 'markets') BananaMarkets.open(location.hash,devicePosition,setDevicePosition);
    trackingOrderId = nextOrderId;
    supportRoute = nextSupport;
    if (sheet.open) sheet.close();
    if (view !== 'home' && intro.open) intro.close();
    $('#browse-view').hidden = view !== 'home' && view !== 'search';
    $('#hero').hidden = true;
    $('#home-catalog').hidden = view !== 'home';
    $('#home-header-actions').hidden = view !== 'home';
    $('#categories').hidden = view === 'home';
    $('#search-form').hidden = view !== 'search';
    if (view !== 'search') $('#nutrition-filter').hidden = true;
    $('#real-section').hidden = next !== 'search';
    $('#products').closest('section').hidden = next !== 'search';
    $('#search-title').hidden = view !== 'search';
    $('#cart-view').hidden = view !== 'cart';
    $('#orders-view').hidden = view !== 'orders';
    $('#assistant-view').hidden = view !== 'assistant';
    $('#support-view').hidden = view !== 'support';
    $('#profile-view').hidden = view !== 'profile';
    $('#tracking-view').hidden = view !== 'tracking';
    if (!starting) {
      const panel = $(view === 'home' || view === 'search' ? '#browse-view' : `#${view}-view`);
      panel.classList.remove('view-arrival');
      window.requestAnimationFrame(() => panel.classList.add('view-arrival'));
    }
    for (const link of document.querySelectorAll('[data-view]')) {
      if (link.dataset.view === view) link.setAttribute('aria-current', 'page');
      else if (view === 'markets' && link.dataset.view === 'home' && link.closest('nav')) link.setAttribute('aria-current','location');
      else if ((view === 'tracking' || view === 'support') && link.dataset.view === 'orders' && link.closest('nav')) {
        link.setAttribute('aria-current', 'location');
      }
      else link.removeAttribute('aria-current');
    }
    render();
    if (view === 'assistant') assistant.onEnter();
    if (view === 'support') {
      support.open(orderCode.test(routeOrder) ? routeOrder : undefined, routeReason === 'damaged' ? 'damaged' : 'missing');
    }
    if (!starting) window.scrollTo(0, 0);
    if (focus && !starting) {
      const title = {
        markets:'#market-content', home: '#home-page-title', search: '#search-title', cart: '#cart-title', orders: '#orders-title',
        profile: '#profile-title', assistant: '#assistant-content', tracking: '#tracking-title', support: '#support-content'
      };
      $(title[view]).focus({ preventScroll: true });
    }
  }

  function readView() {
    const name = location.hash.slice(1).split('/')[0];
    return views.has(name) ? name : 'home';
  }

  function navigate(next, orderId, reason) {
    let route = next;
    if (next === 'tracking' && orderCode.test(orderId)) route = `tracking/${orderId}`;
    if (next === 'support' && orderCode.test(orderId)) route = `support/${orderId}/${reason === 'damaged' ? 'damaged' : 'missing'}`;
    if (location.hash !== `#${route}`) location.hash = route;
    changeView(next);
  }

  function render() {
    renderHeader();
    if (view === 'home' || view === 'search') renderBrowse();
    if (view === 'cart') renderCart();
    if (view === 'orders') renderOrders();
    if (view === 'profile') renderProfile();
    if (view === 'tracking') renderTracking();
  }

  function renderHeader() {
    const count = logic.quote(data.cart).count + BananaRealProducts.shop.quote().count;
    for (const badge of document.querySelectorAll('[data-cart-count]')) {
      badge.hidden = count === 0;
      badge.textContent = number.format(count);
    }
    document.documentElement.dataset.zone = data.location;
    $('#location-name').textContent = view === 'markets' && devicePosition ? 'موقعك الحالي' : demoLocations[data.location];
  }

  function renderBrowse() {
    const query = input.value.trim();
    const filtering = Boolean(query || category !== 'all' || calorieLimit);
    const isFeatured = view === 'home' && !showAll && !filtering;
    $('#clear-search').hidden = input.value.length === 0;
    $('#filter-toggle').toggleAttribute('data-active', Boolean(calorieLimit));
    for (const button of $('#nutrition-options').children) {
      button.setAttribute('aria-pressed', pressed(Number(button.dataset.value) === (calorieLimit ?? 0)));
    }
    for (const button of $('#category-list').children) {
      button.setAttribute('aria-pressed', pressed(button.dataset.value === category));
    }

    BananaRealProducts.render({query, category, maxKcal: calorieLimit});
    const items = isFeatured ? featured : logic.search(query, { category, maxKcal: calorieLimit });
    $('#products-title').textContent = isFeatured ? 'مختارات تجريبية'
      : query || calorieLimit ? 'نتائج البحث'
      : category === 'all' ? 'كل المنتجات' : logic.getCategory(category).name;
    $('#products-count').textContent = isFeatured ? '' : `${number.format(items.length)} منتج`;
    $('#products').innerHTML = items.length ? items.map(productCard).join('')
      : empty('search', 'ملقيناش نتائج', 'جرّب كلمة تانية أو غيّر الفلاتر.', 'إعادة ضبط البحث', 'reset');
  }

  function productCard(product, index) {
    const store = logic.getStore(product.storeId);
    const { id, color } = logic.getProductCategory(product);
    const nutrition = product.nutrition
      ? `<span class="image-pop">${number.format(product.nutrition.kcal)} س.ح تقديري</span>` : '';
    const photo = photos.has(product.id)
      ? `<img src="assets/${product.id}.webp" alt="" ${index > 2 ? 'loading="lazy"' : ''}>` : '';
    return `<article class="product-card" data-card="${product.id}" style="--delay:${Math.min(index, 6) * 32}ms;--tile:${color}">
      <button class="product-image" type="button" data-action="detail" data-value="${product.id}" aria-label="تفاصيل ${product.name}">
        ${categoryGlyph(id, 'product-glyph')}${photo}${nutrition}
      </button>
      <div class="card-body">
        <div class="card-store"><span>${store.name}</span><span class="card-eta" title="وقت تقديري للتجربة">${icon('clock')}${store.eta}</span></div>
        <button class="card-title" type="button" data-action="detail" data-value="${product.id}">${product.name}</button>
        <p class="card-description">${product.description}</p>
        <div class="card-bottom"><span class="price">${money(product.price)}</span>
          <button class="add-button" type="button" data-action="add" data-value="${product.id}"${data.cart[product.id] ? ' data-quantity' : ''} aria-label="أضف ${product.name} للسلة">${addLabel(product.id)}</button>
        </div>
      </div>
    </article>`;
  }

  function addLabel(id) {
    const quantity = data.cart[id];
    return `${icon('plus')}${quantity ? `<span aria-label="الكمية في السلة">${number.format(quantity)}</span>` : ''}`;
  }

  function empty(symbol, title, description, label, action) {
    return `<div class="empty-state">
      ${symbol === 'receipt' ? `<div class="empty-illustration">${BananaAnime.render('customer', 'compact')}</div>` : `<span class="empty-icon">${icon(symbol)}</span>`}
      <h3>${title}</h3><p>${description}</p>
      <button class="button button-dark" type="button" data-action="${action}">${label}</button>
    </div>`;
  }

  function renderCart() {
    const quote = logic.quote(data.cart, deliveryMode);
    deliveryMode = quote.mode;
    if (!quote.count) {
      $('#cart-content').innerHTML = BananaRealProducts.shop.quote().count ? '' : empty('bag', 'السلة فاضية', 'ضيف منتجات من أي متجر وهتلاقيها هنا في سلة واحدة.', 'تصفح المنتجات', 'home');
      return;
    }
    const option = (mode, symbol, label, description, fee, available) => `
      <button type="button" class="delivery-option" data-action="mode" data-value="${mode}" aria-pressed="${pressed(quote.mode === mode)}"${available ? '' : ' disabled'}>
        ${icon(symbol)}<span><strong>${label}</strong><small>${description}</small></span>
        ${fee === null ? '' : `<strong>${money(fee)}</strong>`}
      </button>`;
    $('#cart-content').innerHTML = `
      <div class="cart-layout">
        <div class="group-list">${quote.groups.map(cartGroup).join('')}</div>
        <div class="cart-side">
          <section class="panel" aria-labelledby="delivery-title">
            <h2 id="delivery-title">طريقة التوصيل</h2>
            ${option('separate', 'box', 'توصيل منفصل', 'كل متجر يوصل طلبه لوحده.', quote.separateFee, true)}
            ${option('bundle', 'truck', 'توصيل مجمّع', quote.bundleEligible ? 'استلام من المتاجر في توصيل واحد.' : quote.bundleReason, quote.bundleFee, quote.bundleEligible)}
          </section>
          <section class="panel" aria-labelledby="summary-title">
            <h2 id="summary-title">ملخص الطلب</h2>
            ${feeRow('المنتجات', quote.subtotal)}
            ${feeRow('التوصيل', quote.deliveryFee)}
            ${feeRow('رسوم الخدمة', quote.serviceFee)}
            ${feeRow('الإجمالي', quote.total, true)}
            <button type="button" class="button button-yellow full-width" data-action="checkout">راجع الطلب التجريبي ${icon('arrow')}</button>
          </section>
        </div>
      </div>`;
  }

  function cartGroup({ store, items, subtotal }) {
    return `<section class="panel" aria-labelledby="store-${store.id}">
      <div class="store-header"><h2 id="store-${store.id}">${store.name}</h2><span>${money(subtotal)}</span></div>
      ${items.map(({ product, quantity, total }) => {
        const { id, color } = logic.getProductCategory(product);
        return `
        <div class="cart-line">
          <div class="line-product">
            <span class="mini-icon" aria-hidden="true" style="--tile:${color}">${categoryGlyph(id)}</span>
            <div><h3>${product.name}</h3><small>${money(total)}</small></div>
          </div>
          <div class="stepper" aria-label="كمية ${product.name}">
            <button type="button" data-action="less" data-value="${product.id}" aria-label="قلّل كمية ${product.name}">${icon('minus')}</button>
            <span>${number.format(quantity)}</span>
            <button type="button" data-action="more" data-value="${product.id}" aria-label="زوّد كمية ${product.name}">${icon('plus')}</button>
          </div>
        </div>`;
      }).join('')}
    </section>`;
  }

  function feeRow(label, amount, total = false) {
    return `<div class="fee-row${total ? ' fee-total' : ''}"><span>${label}</span><span>${money(amount)}</span></div>`;
  }

  function renderOrders() {
    const cards = data.orders.map((order) => {
      const live = BananaLiveTracking.orderStatus(order.id);
      const stage = live?.stage ?? order.stage;
      return `
      <article class="panel order-card" aria-labelledby="order-${order.id}">
        <header>
          <div><h2 id="order-${order.id}">طلب <bdi>${order.id}</bdi></h2>
            <small>${date.format(order.createdAt)} · ${demoLocations[order.location]}</small></div>
          <span class="order-status${order.id === celebratingOrderId ? ' celebrating' : ''}">${live?.label || steps[stage]}</span>
        </header>
        <ol class="order-steps" aria-label="مراحل الطلب">
          ${steps.map((step, index) => `<li${index <= stage ? ' class="complete"' : ''}${index === stage ? ' aria-current="step"' : ''}>${step}</li>`).join('')}
        </ol>
        ${order.stores.map((store) => `
          <div class="order-store">
            <div><b>${logic.getStore(store.id).name}</b><br>
              <small>${store.items.map((item) => `${number.format(item.quantity)} × ${logic.getProduct(item.id).name}`).join('، ')}</small>
            </div>
            <div class="order-store-summary"><span>${money(store.subtotal)}</span>${live ? '' : `<small>${storeSteps[stage]}</small>`}</div>
          </div>`).join('')}
        ${feeRow(order.mode === 'bundle' ? 'الإجمالي · توصيل مجمّع' : 'الإجمالي · توصيل منفصل', order.total, true)}
        <div class="order-actions">
          <button type="button" class="button button-yellow" data-action="track" data-value="${order.id}">${icon('pin')} تتبع على الخريطة</button>
          ${stage === 3 ? `<button type="button" class="button button-outline" data-action="support" data-value="${order.id}">مشكلة في الطلب</button>` : ''}
          ${live ? '' : advanceButton(order)}
        </div>
      </article>`;
    });
    $('#order-content').innerHTML = cards.length ? `<div class="order-list">${cards.join('')}</div>`
      : empty('receipt', 'لسه مفيش طلبات', 'بعد تأكيد طلب تجريبي تقدر تتابع مراحله من هنا.', 'تصفح المنتجات', 'home');
    celebratingOrderId = undefined;
  }

  function advanceButton(order) {
    return order.stage < steps.length - 1
      ? `<button type="button" class="button button-outline" data-action="advance" data-value="${order.id}">${actions[order.stage]}</button>`
      : '';
  }

  function renderTracking(previousStage) {
    const content = $('#tracking-content');
    liveTracking?.destroy();
    liveTracking = undefined;
    const order = data.orders.find(({ id }) => id === trackingOrderId);
    if (!order) {
      content.innerHTML = empty('truck', 'الطلب مش موجود', 'اختار طلب محفوظ من قائمة طلباتك عشان تتابعه.', 'طلباتي', 'open-orders');
      return;
    }
    if (!trackingDemo) {
      const live = BananaLiveTracking.orderStatus(order.id);
      const statusLabel = live?.label || steps[order.stage];
      const stores = order.stores.length === 1 ? 'متجر واحد' : `${number.format(order.stores.length)} متاجر`;
      content.innerHTML = `
        <div class="tracking-layout">
          <section class="panel tracking-order" aria-label="ملخص الطلب">
            <div>
              <h2>طلب <bdi>${order.id}</bdi></h2>
              <p class="note">${demoLocations[order.location]} · ${stores} · ${money(order.total)}</p>
              <span class="order-status">${statusLabel}</span>
            </div>
            <button class="text-button" type="button" data-action="support" data-value="${order.id}">دعم الطلب</button>
          </section>
          <div id="live-order-map"></div>
        </div>`;
      liveTracking = BananaLiveTracking.mount($('#live-order-map'), {
        orderId: order.id,
        region: order.location,
        onStatus: (status) => {
          if (status === 'delivered' && order.stage !== 3) {
            order.stage = 3;
            saveData();
          }
        },
        onSetup: () => openConnectionSettings($('#live-order-map .live-setup')),
        onDemo: () => {
          trackingDemo = true;
          renderTracking();
          $('#tracking-title').focus({ preventScroll: true });
        },
      });
      return;
    }
    content.innerHTML = `
      <div class="tracking-layout">
        <section class="panel tracking-order" aria-label="ملخص الطلب">
          <div><h2>طلب <bdi>${order.id}</bdi></h2>
            <p class="note">${demoLocations[order.location]} · طلب تجريبي</p>
            <span class="order-status${order.id === celebratingOrderId ? ' celebrating' : ''}">${steps[order.stage]}</span>
          </div>
          <div class="tracking-anime">${BananaAnime.render('courier', 'compact')}</div>
        </section>
        ${BananaTracking.render(order, { previousStage })}
        <div class="order-actions">${advanceButton(order)}
          <button class="button button-outline" type="button" data-action="show-live">ارجع للتتبع الحي</button>
        </div>
      </div>`;
    BananaTracking.animateRoutes(content);
    celebratingOrderId = undefined;
  }

  function renderProfile() {
    $('#profile-name-title').textContent = data.profile.name ? `أهلًا، ${data.profile.name}!` : 'أهلًا بيك!';
    $('#dashboard-region').textContent = demoLocations[data.location];
    const serviceOrigin = BananaService.origin();
    $('#profile-connection-state').textContent = serviceOrigin || 'اربط خادم التتبع ومخزون المتاجر والأسئلة العامة.';
    const completed = data.orders.filter((order) =>
      (BananaLiveTracking.orderStatus(order.id)?.stage ?? order.stage) === steps.length - 1).length;
    const metrics = [
      ['كل الطلبات', data.orders.length],
      ['قيد التنفيذ', data.orders.length - completed],
      ['تم التسليم', completed]
    ];
    $('#dashboard-stats').innerHTML = metrics.map(([label, count]) =>
      `<div class="panel dashboard-stat"><b>${number.format(count)}</b><span>${label}</span></div>`).join('');
    $('#dashboard-orders').innerHTML = data.orders.length ? data.orders.slice(0, 3).map((order) => `
      <button class="dashboard-order" type="button" data-action="track" data-value="${order.id}">
        ${icon('truck')}<span><bdi>${order.id}</bdi><small>${BananaLiveTracking.orderStatus(order.id)?.label || steps[order.stage]}</small></span>
        <span>${money(order.total)}</span>${icon('arrow')}
      </button>`).join('') : '<p class="note">لسه مفيش طلبات. أول طلب هتلاقيه هنا.</p>';
    renderDevicePosition();
  }

  function renderDevicePosition() {
    const panels = document.querySelectorAll('#profile-device, #sheet-device');
    for (const panel of panels) {
      panel.innerHTML = `
        <div class="device-location-heading">${icon('locate')} <h3>موقع الجهاز</h3></div>
        ${devicePosition ? `
          <p class="device-coordinates" dir="ltr">${devicePosition.latitude.toFixed(5)}, ${devicePosition.longitude.toFixed(5)}</p>
          <p class="note">الدقة التقريبية ${number.format(Math.round(devicePosition.accuracy))} متر · متاح خلال الجلسة</p>`
          : '<p class="note">حدّد موقعك الحالي بإذن الجهاز. يفضل متاح في الجلسة دي فقط.</p>'}
        ${deviceLocationMessage ? '<p class="device-feedback"></p>' : ''}
        <div class="device-location-actions">
          <button class="button button-outline" type="button" data-action="device-location"${requestingLocation ? ' disabled' : ''}>
            ${requestingLocation ? 'جاري تحديد موقعك…' : devicePosition ? 'حدّث موقعي' : 'حدّد موقعي'}
          </button>
          ${devicePosition && !requestingLocation ? '<button class="text-button" type="button" data-action="forget-location">امسح موقعي</button>' : ''}
        </div>`;
      if (deviceLocationMessage) panel.querySelector('.device-feedback').textContent = deviceLocationMessage;
    }
  }

  function setDevicePosition(position) {
    devicePosition = position;
    BananaRealProducts.setPosition(position);
    BananaMarkets.positionChanged(position);
    renderHeader();
  }

  async function requestDevicePosition() {
    if (requestingLocation) return;
    requestingLocation = true;
    deviceLocationMessage = '';
    renderDevicePosition();
    try {
      setDevicePosition(await BananaTracking.getCurrentLocation());
    } catch (error) {
      setDevicePosition(null);
      deviceLocationMessage = BananaTracking.locationError(error);
    } finally {
      requestingLocation = false;
      renderDevicePosition();
    }
  }

  function openProfileEditor(trigger) {
    openSheet('تعديل الاسم', `
      <form class="profile-form" id="profile-form">
        <label for="profile-name">الاسم اللي تحب نناديك بيه</label>
        <input id="profile-name" type="text" maxlength="40" autocomplete="given-name" dir="auto">
        <button type="submit" class="button button-yellow full-width">احفظ الاسم</button>
      </form>`, trigger);
    $('#profile-name').value = data.profile.name;
    $('#profile-name').focus();
  }

  function openConnectionSettings(trigger) {
    openSheet('إعداد خادم بنانا', `
      <form class="profile-form connection-form" id="connection-form">
        <label for="service-address">عنوان الخادم</label>
        <input id="service-address" type="url" inputmode="url" autocomplete="url" spellcheck="false" dir="ltr" placeholder="https://…">
        <p class="note">يُستخدم للتتبع ودعم الطلبات ومخزون المتاجر. اكتب عنوان HTTPS للخادم.</p>
        <label for="service-code">رمز خدمة الأسئلة العامة (اختياري)</label>
        <input id="service-code" type="password" maxlength="128" autocomplete="off" dir="ltr">
        <p class="note">الرمز يفضل متاح في الجلسة دي فقط.</p>
        <p id="connection-error" class="device-feedback" role="alert"></p>
        <button type="submit" class="button button-yellow full-width">احفظ الربط</button>
      </form>`, trigger);
    $('#service-address').value = BananaService.origin();
  }

  function openSheet(title, markup, trigger) {
    $('#sheet-title').textContent = title;
    $('#sheet-body').innerHTML = markup;
    returnFocus = trigger;
    if (!sheet.open) sheet.showModal();
  }

  function openDetails(id, trigger) {
    const product = logic.getProduct(id);
    const nutrition = product.nutrition;
    const nutrients = nutrition ? [
      [nutrition.kcal, 'سعرة حرارية'], [nutrition.protein, 'بروتين (جم)'],
      [nutrition.carbs, 'كربوهيدرات (جم)'], [nutrition.fat, 'دهون (جم)']
    ] : [];
    openSheet(product.name, `
      <p class="sheet-copy">${logic.getStore(product.storeId).name} · ${product.description}</p>
      ${nutrition ? `<p class="note">الحصة: ${nutrition.portion}</p>
        <ul class="nutrition-grid">${nutrients.map(([value, label]) => `<li><b>${number.format(value)}</b>${label}</li>`).join('')}</ul>
        <p class="note">الأرقام تقديرية للعرض التجريبي.</p>` : ''}
      <button class="button button-yellow full-width" type="button" data-action="add" data-value="${id}">أضف للسلة · ${money(product.price)} ${icon('plus')}</button>
    `, trigger);
  }

  function openLocations(trigger) {
    if (view === 'markets') {
      openSheet('موقع التوصيل', '<div class="device-location" id="sheet-device" aria-live="polite"></div>', trigger);
      renderDevicePosition();
      return;
    }
    openSheet('عنوان التوصيل', `
      <p class="sheet-copy">اختار محافظة ومنطقة لتجربة الطلب بعنوان افتراضي.</p>
      ${governorates.map((gov) => `
        <p class="sheet-group">محافظة ${gov.name}</p>
        ${gov.zones.map((id) => `
        <button type="button" class="delivery-option sheet-location" aria-pressed="${pressed(data.location === id)}" data-action="choose-location" data-value="${id}">
          ${icon('pin')}<span><strong>${demoLocations[id]}</strong></span>${data.location === id ? icon('check') : ''}
        </button>`).join('')}`).join('')}
      <div class="device-location" id="sheet-device" aria-live="polite"></div>
    `, trigger);
    renderDevicePosition();
  }

  function openCheckout(trigger) {
    const quote = logic.quote(data.cart, deliveryMode);
    if (!quote.count) return;
    openSheet('مراجعة الطلب', `
      <p class="sheet-copy">التأكيد هنا للمحاكاة فقط. مفيش دفع أو توصيل فعلي.</p>
      <div class="fee-row"><span>عنوان التوصيل</span><span>${demoLocations[data.location]}</span></div>
      <div class="fee-row"><span>عدد المتاجر</span><span>${number.format(quote.groups.length)}</span></div>
      <div class="fee-row"><span>التوصيل</span><span>${quote.mode === 'bundle' ? 'مجمّع' : 'منفصل'}</span></div>
      ${feeRow('الإجمالي', quote.total, true)}
      <button type="button" class="button button-yellow full-width" data-action="confirm">تأكيد الطلب التجريبي ${icon('check')}</button>
    `, trigger);
  }

  function confirmOrder() {
    const quote = logic.quote(data.cart, deliveryMode);
    if (!quote.count) return;
    let code;
    do {
      code = 'BN-' + Math.floor(Math.random() * 36 ** 6).toString(36).toUpperCase().padStart(6, '0');
    } while (data.orders.some(({ id }) => id === code));
    const order = {
      id: code,
      createdAt: Date.now(),
      location: data.location,
      mode: quote.mode,
      total: quote.total,
      stage: 0,
      stores: quote.groups.map(({ store, subtotal, items }) => ({
        id: store.id, subtotal, items: items.map(({ product, quantity }) => ({ id: product.id, quantity }))
      }))
    };
    data = { ...data, cart: {}, orders: [order, ...data.orders] };
    celebratingOrderId = order.id;
    const saved = saveData();
    sheet.close();
    navigate('orders');
    notify('تم تأكيد طلبك التجريبي', saved);
  }

  function updateCart(id, amount, control) {
    const product = logic.getProduct(id);
    if (!product) return;
    data.cart = logic.addToCart(data.cart, id, amount);
    const saved = saveData();
    renderHeader();
    if (view === 'cart') {
      renderCart();
      if (data.cart[id]) {
        if (control) $(`[data-action="${control.dataset.action}"][data-value="${id}"]`)?.focus({ preventScroll: true });
      } else {
        ($('#cart-content button') || $('#cart-title')).focus({ preventScroll: true });
      }
    } else {
      const button = $(`[data-action="add"][data-value="${id}"]`);
      if (button) {
        button.innerHTML = addLabel(id);
        button.toggleAttribute('data-quantity', Boolean(data.cart[id]));
      }
      if (sheet.open) sheet.close();
    }
    if (amount > 0 && view !== 'cart') notify(`اتضاف ${product.name} للسلة`, saved);
    else if (!saved) notify('تم تحديث السلة', false);
  }

  function scrollToPart(selector, focus = true) {
    const element = $(selector);
    element.scrollIntoView({ block: 'start' });
    if (focus) element.focus({ preventScroll: true });
  }

  function resetSearch() {
    input.value = '';
    category = 'all';
    calorieLimit = null;
    renderBrowse();
    input.focus({ preventScroll: true });
  }

  function categoryGlyph(id, className) {
    if (id === 'pharmacy') return icon('pharmacy', className);
    return icon(brandIcons[id] ? id : 'restaurant', className);
  }

  function supportOrders() {
    return data.orders.map((order) => {
      const live = BananaLiveTracking.orderStatus(order.id);
      return live ? { ...order, stage: live.stage, liveStatus: live.label } : order;
    });
  }

  function assistantContext() {
    return {
      cart: data.cart, orders: supportOrders(), deliveryMode, query: input.value.trim(), category, maxKcal: calorieLimit,
      locale: preferredLocale === 'auto' ? undefined : preferredLocale,
    };
  }

  function supportOrder(id) {
    return supportOrders().find(({ id: orderId }) => orderId === id);
  }

  function openTracking(orderId) {
    if (supportOrder(orderId)) navigate('tracking', orderId);
    else navigate('orders');
  }

  function openSupport(orderId, reason) {
    navigate('support', orderId, reason);
  }

  function openAssistantView(panel) {
    if (panel === 'location') {
      navigate('profile');
      scrollToPart('#profile-location-title');
    } else if (panel === 'connection') {
      navigate('profile');
      scrollToPart('#profile-connection-title');
      openConnectionSettings($('#profile-connection button'));
    } else if (views.has(panel)) {
      navigate(panel);
    }
  }

  function showAssistantProducts(result) {
    input.value = typeof result.query === 'string' ? result.query.slice(0, 160) : '';
    category = logic.getCategory(result.category) ? result.category : 'all';
    calorieLimit = [350, 550, 750].includes(result.maxKcal) ? result.maxKcal : null;
    showAll = true;
    navigate('search');
    if (view === 'home') navigate('search');
    scrollToPart('#products-title');
  }

  function addAssistantProducts(id, quantity) {
    if (!logic.getProduct(id) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > 99) return false;
    updateCart(id, quantity);
    return true;
  }

  const assistant = BananaAssistantUI.mount($('#assistant-content'), {
    getContext: assistantContext, openView: openAssistantView, showProducts: showAssistantProducts, addProducts: addAssistantProducts,
    connectionOptions: BananaService.connectionOptions, getInventory: BananaService.getInventory, askGeneral: BananaService.askGeneral,
    openTracking, openSupport, getLocale,
  });
  const support = BananaSupportUI.mount($('#support-content'), {
    getOrders: supportOrders, getLocale,
    getContext: (id) => ({ order: supportOrder(id), locale: getLocale() }),
    getSupportOrder: (id, options) => BananaSupportService.getOrder(supportOrder(id), options),
    submitClaim: (id, payload, options) => BananaSupportService.submitClaim(supportOrder(id), payload, options),
    openTracking, openConnection: () => openAssistantView('connection'), openOrders: () => navigate('orders'),
  });
  const localeSelect = $('#support-locale');
  for (const [tag, label] of locales) localeSelect.add(new Option(label, tag));
  localeSelect.value = preferredLocale;
  localeSelect.addEventListener('change', () => {
    preferredLocale = locales.has(localeSelect.value) ? localeSelect.value : 'auto';
    try {
      localStorage.setItem(localeKey, preferredLocale);
    } catch {
      // Language is still available for the current app session.
    }
  });
  BananaHome.start();
  $('#profile-anime').innerHTML = BananaAnime.render('customer', 'compact');
  $('#category-list').innerHTML = homeCategories.map(({ id, color, name }) => `
    <button type="button" class="category" data-action="category" data-value="${id}" style="--tile:${color}" aria-pressed="false">
      <span class="category-icon" aria-hidden="true">${categoryArt.has(id) ?
        `<img class="category-art" src="assets/brand/${id}.webp" alt="">` : categoryGlyph(id)}</span><span>${name}</span>
    </button>`).join('');
  $('#nutrition-options').innerHTML = [0, 350, 550, 750].map((maximum) => `
    <button type="button" data-action="limit" data-value="${maximum}" aria-pressed="false">${maximum ? `حتى ${number.format(maximum)} سعرة` : 'الكل'}</button>`).join('');

  input.addEventListener('input', renderBrowse);
  $('#search-form').addEventListener('submit', (event) => {
    event.preventDefault();
    input.blur();
    scrollToPart('#products-title');
  });
  window.addEventListener('banana-basket', () => { renderHeader(); if (view === 'cart') renderCart(); });
  window.addEventListener('hashchange', () => changeView(readView()));
  sheet.addEventListener('close', () => {
    if (returnFocus?.isConnected && !returnFocus.closest('[hidden]')) returnFocus.focus({ preventScroll: true });
    returnFocus = undefined;
  });
  sheet.addEventListener('click', (event) => {
    if (event.target !== sheet) return;
    const bounds = sheet.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) sheet.close();
  });
  sheet.addEventListener('submit', (event) => {
    if (event.target.id === 'connection-form') {
      event.preventDefault();
      try {
        const saved = BananaService.configure($('#service-address').value, $('#service-code').value);
        BananaRealProducts.refresh();
        if (view === 'profile') renderProfile();
        liveTracking?.refresh();
        sheet.close();
        notify('تم تحديث إعداد الربط', saved);
      } catch (error) {
        $('#connection-error').textContent = error.message;
      }
      return;
    }
    if (event.target.id !== 'profile-form') return;
    event.preventDefault();
    data.profile.name = profileName($('#profile-name').value);
    const saved = saveData();
    renderProfile();
    sheet.close();
    notify('تم تحديث الاسم', saved);
  });

  document.addEventListener('click', (event) => {
    const control = event.target.closest('[data-view], [data-action]');
    if (!control) return;
    if (control.dataset.view) {
      event.preventDefault();
      navigate(control.dataset.view);
      return;
    }
    const { action, value } = control.dataset;
    switch (action) {
      case 'home':
        navigate('home');
        break;
      case 'browse':
        scrollToPart('#category-title');
        break;
      case 'all':
        location.hash = 'markets/all';
        break;
      case 'category':
        location.hash = 'markets/'+encodeURIComponent(value);
        break;
      case 'filters': {
        const filter = $('#nutrition-filter');
        filter.hidden = !filter.hidden;
        control.setAttribute('aria-expanded', pressed(!filter.hidden));
        break;
      }
      case 'limit':
        calorieLimit = Number(value) || null;
        renderBrowse();
        break;
      case 'reset':
        resetSearch();
        break;
      case 'clear-search':
        input.value = '';
        input.focus();
        renderBrowse();
        break;
      case 'detail':
        openDetails(value, control);
        break;
      case 'add':
      case 'more':
      case 'less':
        updateCart(value, action === 'less' ? -1 : 1, control);
        break;
      case 'mode':
        deliveryMode = value;
        renderCart();
        $(`[data-action="mode"][data-value="${value}"]`).focus({ preventScroll: true });
        break;
      case 'location':
        openLocations(control);
        break;
      case 'edit-profile':
        openProfileEditor(control);
        break;
      case 'connection':
        openConnectionSettings(control);
        break;
      case 'device-location':
        requestDevicePosition();
        break;
      case 'forget-location':
        setDevicePosition(null);
        deviceLocationMessage = '';
        renderDevicePosition();
        break;
      case 'choose-location':
        if (Object.hasOwn(demoLocations, value)) {
          data.location = value;
          const saved = saveData();
          renderHeader();
          if (view === 'profile') renderProfile();
          sheet.close();
          notify(`عنوان التوصيل: ${demoLocations[value]}`, saved);
        }
        break;
      case 'checkout':
        openCheckout(control);
        break;
      case 'confirm':
        confirmOrder();
        break;
      case 'track':
        openTracking(value);
        break;
      case 'support':
        openSupport(value);
        break;
      case 'show-live':
        trackingDemo = false;
        renderTracking();
        $('#tracking-title').focus({ preventScroll: true });
        break;
      case 'open-orders':
        navigate('orders');
        break;
      case 'advance': {
        const order = data.orders.find(({ id }) => id === value);
        if (!order || order.stage >= steps.length - 1) break;
        const previousStage = order.stage++;
        if (order.stage === steps.length - 1) celebratingOrderId = order.id;
        const saved = saveData();
        if (view === 'tracking') renderTracking(previousStage);
        else renderOrders();
        const focusTarget = $(`#${view}-view [data-action="advance"][data-value="${value}"]`) ||
          $(view === 'tracking' ? '#tracking-title' : '#orders-title');
        focusTarget.focus({ preventScroll: true });
        notify(steps[order.stage], saved);
        break;
      }
      case 'close':
        sheet.close();
        break;
      case 'skip-intro':
        intro.close();
        break;
    }
  });

  changeView(readView(), false);

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function motionIsReduced() {
    return reducedMotion.matches || document.documentElement.classList.contains('native-reduced-motion') ||
      document.documentElement.hasAttribute('data-reduce-motion');
  }

  function finishLaunchSurface() {
    document.documentElement.classList.remove('launch-pending');
    $('meta[name="theme-color"]').content = '#fff2c8';
    if (window.BananaDevice) {
      window.BananaDevice.request('launchSurface', { active: false }).catch(() => {});
    }
  }

  function showBrandIntro() {
    if (view !== 'home' || sheet.open || motionIsReduced()) {
      finishLaunchSurface();
      return;
    }
    const images = [...intro.querySelectorAll('img[data-src]')];
    for (const image of images) image.src = image.dataset.src;
    const lockup = intro.querySelector('.intro-lockup');
    const closeIntro = () => {
      if (intro.open) intro.close();
    };
    intro.showModal();
    document.documentElement.classList.remove('launch-pending');
    let timer = setTimeout(closeIntro, 1800);
    const syncMotion = () => {
      if (motionIsReduced()) closeIntro();
    };
    const observer = new MutationObserver(syncMotion);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-reduce-motion'] });
    reducedMotion.addEventListener('change', syncMotion);
    lockup.addEventListener('animationend', closeIntro);
    intro.addEventListener('close', () => {
      clearTimeout(timer);
      observer.disconnect();
      reducedMotion.removeEventListener('change', syncMotion);
      lockup.removeEventListener('animationend', closeIntro);
      intro.removeAttribute('data-running');
      for (const image of images) image.removeAttribute('src');
      finishLaunchSurface();
    }, { once: true });
    Promise.all(images.map((image) => image.decode())).then(() => {
      if (!intro.open) return;
      clearTimeout(timer);
      intro.setAttribute('data-running', '');
      timer = setTimeout(closeIntro, 3300);
    }).catch(closeIntro);
  }

  showBrandIntro();
})();
