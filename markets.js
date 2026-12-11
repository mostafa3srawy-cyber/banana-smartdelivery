(() => {
  'use strict';
  const host = document.getElementById('market-content');
  const categories = {
    all: 'كل المتاجر',
    grocery: 'سوبرماركت',
    pharmacy: 'صيدليات',
    restaurant: 'مطاعم',
    cafe: 'كافيهات',
    hyper: 'هايبر ماركت',
    produce: 'فاكهة وخضار',
    daily: 'احتياجات يومية',
  };
  const categoryIds = {
    سوبرماركت: 'grocery',
    صيدليات: 'pharmacy',
    مطاعم: 'restaurant',
    كافيهات: 'cafe',
    'هايبر ماركت': 'hyper',
  };
  const known = new Map(BananaBrands.map((brand) => [brand.name, brand]));
  const luxor = globalThis.BananaLuxorMerged || globalThis.BananaLuxorData || { stores: [] };
  const luxorReferences = globalThis.BananaLuxorProductReferences || {};
  const luxorZones = new Set(['luxor', 'karnak', 'esna', 'armant', 'qurna', 'adaisat', 'bayadiya']);
  function currentGovernorate() {
    const zone = document.documentElement.dataset.zone || 'luxor';
    return luxorZones.has(zone) ? luxor.governorate : '';
  }
  for (const store of luxor.stores || []) {
    known.set(store.name, {
      id: store.id,
      name: store.name,
      single: true,
      phone: store.phone,
      phoneAlt: store.phoneAlt,
      phoneNote: luxor.phoneNote,
      phoneDigits: store.phoneDigits || '',
      source: store.source,
      note: store.note,
      slug: store.slug || '',
      nameEn: store.nameEn || '',
      cuisine: store.cuisine || '',
      areaShort: store.areaShort || '',
      logo: store.logo || '',
      menu: store.menu || null,
      rating: store.rating || '',
      ratingCount: store.ratingCount || '',
      website: store.website || '',
      points: [
        { id: store.id, title: store.name, area: store.area, address: store.address,
          lat: store.lat, lng: store.lng },
      ],
    });
  }
  const menus = { 'سعودي ماركت': 'seoudi', سيف: 'seif', ماكدونالدز: 'mcdonalds', كارفور: 'products' };
  const fmt = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 1 });
  const cached = new Map();
  globalThis.BananaMenus = {};
  let onPosition;
  let path = '',
    serial = 0,
    pos = null,
    attempted = false,
    locatedAt = 0,
    locating = false,
    locationNote = '',
    filter = '',
    section = '',
    page = 0;
  const el = (tag, text, cls) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  };
  function button(text, click, cls) {
    const b = el('button', text, cls);
    b.type = 'button';
    b.onclick = click;
    return b;
  }
  function url(category, name, id) {
    return '#' + ['markets', category, name, id].filter(Boolean).map(encodeURIComponent).join('/');
  }
  function distanceText(km) {
    if (!Number.isFinite(km)) return '';
    return (km < 1 ? fmt.format(Math.round(km * 1000)) + ' م' : fmt.format(km) + ' كم') + ' بخط مستقيم';
  }
  function locationControl() {
    const loc = button(
      locating ? 'جاري تحديد موقعك…' : pos ? 'حدّث موقعي' : 'حدّد موقعي',
      locate,
      'market-locate',
    );
    loc.disabled = locating;
    return loc;
  }
  function storeInitial(name) {
    const head = name.split('·')[0].trim();
    const words = head.split(/[\s/]+/u);
    const prefixes = new Set(['الصيدلية', 'الصيدليه', 'صيدلية', 'صيدليه', 'صيدليات', 'الدكتور', 'د', 'مطعم', 'مطاعم', 'سلسلة', 'هايبر', 'سوبر', 'ماركت', 'مول', 'كافيه', 'ومطعم']);
    const word = words.find((w) => !prefixes.has(w) && /\p{L}/u.test(w)) || head;
    const initial = word.replace(/^ال(?=.{2})/u, '').match(/\p{L}/u)?.[0] || 'ب';
    return initial.toUpperCase();
  }
  function logo(brand) {
    const wrap = el('span', null, 'market-logo');
    if (brand.logo) {
      const img = el('img');
      img.src = brand.logo;
      img.alt = '';
      wrap.append(img);
    } else if (brand.single) {
      wrap.classList.add('market-logo-placeholder');
      wrap.dataset.kind = brand.category;
      wrap.append(el('b', storeInitial(brand.name), 'market-initial'), el('small', 'رمز مؤقت', 'market-initial-caption'));
      wrap.firstChild.setAttribute('aria-hidden', 'true');
    } else wrap.append(el('span', brand.name.split(' ').slice(0, 2).join(' '), 'market-monogram'));
    return wrap;
  }
  function photoLink(label, href) {
    const a = el('a', label);
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function openReferenceGallery(row) {
    const photos = row.views;
    if (!photos?.length) return;
    const dialog = el('dialog', null, 'market-gallery');
    const head = el('div', null, 'market-gallery-head');
    const title = el('h2', row.name);
    title.id = 'market-gallery-title';
    dialog.setAttribute('aria-labelledby', title.id);
    const returnFocus = document.activeElement;
    const close = button('إغلاق', () => dialog.close(), 'market-gallery-close');
    head.append(title, close);
    const code = el('p', 'الباركود: ', 'market-gallery-code');
    const number = el('bdi', row.barcode); number.dir = 'ltr'; code.append(number);
    const strip = el('div', null, 'market-gallery-strip');
    strip.dir = 'ltr'; strip.tabIndex = 0;
    strip.setAttribute('aria-label', 'صور العبوة');
    const arrows = el('div', null, 'market-gallery-controls');
    const caption = el('p', null, 'market-gallery-caption');
    caption.setAttribute('aria-live', 'polite');
    let active = 0;
    const prev = button('السابق', () => go(active - 1));
    const next = button('التالي', () => go(active + 1));
    const source = photos.some((v) => v.source) ? photoLink('مصدر الصورة', photos[0].source) : null;
    const hint = photos.length > 1 ? el('small', 'اسحب على الصورة للتنقل') : null;
    function sync(index) {
      active = index;
      prev.disabled = !index;
      next.disabled = index + 1 === photos.length;
      caption.textContent = photos[index].label + ' · ' + fmt.format(index + 1) + ' من ' + fmt.format(photos.length);
      if (source) {
        if (photos[index].source) { source.href = photos[index].source; source.style.display = ''; }
        else source.style.display = 'none';
      }
    }
    function go(index) {
      index = Math.max(0, Math.min(photos.length - 1, index));
      strip.scrollTo({left: index * strip.clientWidth, behavior: 'instant'});
      sync(index);
    }
    for (const view of photos) {
      const img = el('img'); img.src = view.image; img.alt = view.label + ' · ' + row.name;
      img.width = view.width || 420; img.height = view.height || 420; img.draggable = false;
      strip.append(img);
    }
    strip.addEventListener('scroll', () => {
      if (strip.clientWidth) sync(Math.max(0, Math.min(photos.length - 1, Math.round(strip.scrollLeft / strip.clientWidth))));
    }, {passive: true});
    strip.addEventListener('keydown', (evt) => {
      if (!['ArrowLeft','ArrowRight'].includes(evt.key)) return;
      evt.preventDefault(); go(active + (evt.key === 'ArrowRight' ? 1 : -1));
    });
    arrows.append(prev, caption, next);
    const credit = el('p', null, 'market-gallery-credit');
    if (source) credit.append(source);
    dialog.append(head);
    if (row.barcode) dialog.append(code);
    dialog.append(strip);
    if (photos.length > 1) dialog.append(arrows); else dialog.append(caption);
    if (hint) dialog.append(hint);
    if (source) dialog.append(credit);
    dialog.append(el('small', 'التوفر والسعر في الفرع غير مؤكدين.'));
    dialog.addEventListener('close', () => {
      dialog.remove();
      if (returnFocus?.isConnected) returnFocus.focus({preventScroll:true});
    }, {once:true});
    document.body.append(dialog); dialog.showModal(); sync(0);
  }
  const searchKey = (value) => value.normalize('NFKD').toLowerCase()
    .replace(/[\u064b-\u065f\u0670\u0300-\u036f]/g, '')
    .replace(/[٠-٩۰-۹]/g, (c) => String(/[٠-٩]/.test(c) ? c.charCodeAt(0) - 1632 : c.charCodeAt(0) - 1776));
  function referenceCard(row) {
    const item = el('article', null, 'market-product market-reference-product');
    const view = row.views?.[0];
    if (view) {
      const image = el('img');
      image.src = view.image; image.alt = 'عبوة ' + row.name;
      image.loading = 'lazy'; image.decoding = 'async';
      image.width = view.width || 420; image.height = view.height || 420;
      const open = button('', () => openReferenceGallery(row), 'market-gallery-open');
      open.setAttribute('aria-label', 'اعرض صورة ' + row.name);
      open.append(image);
      item.append(open);
    } else {
      item.append(el('span', 'الصورة غير متاحة', 'market-no-photo'));
    }
    item.append(el('strong', row.name));
    if (row.size) item.append(el('small', row.size, 'market-pack-size'));
    if (globalThis.BananaCart && typeof row.id === 'string') item.append(globalThis.BananaCart.button(row));
    if (row.barcode) {
      const barcode = el('bdi', row.barcode); barcode.dir = 'ltr';
      const code = el('small', 'الباركود: '); code.append(barcode); item.append(code);
    }
    return item;
  }
  function storeProducts(brand, category) {
    let rows = luxorReferences[brand.category] || [];
    if (category === 'produce') rows = [];
    if (category === 'daily') rows = rows.filter((row) => row.department === 'احتياجات يومية');
    if (!rows.length) return;
    const wrap = el('section', null, 'market-reference market-store-catalog');
    const title = el('h2', 'المنتجات');
    title.id = 'luxor-catalog-title';
    wrap.setAttribute('aria-labelledby', title.id);
    const intro = el('p', 'التوفر والسعر في الفرع غير مؤكدين.', 'market-catalog-note');
    const controls = el('div', null, 'market-controls');
    const search = el('input'); search.type = 'search'; search.placeholder = 'ابحث بالاسم أو الباركود';
    search.setAttribute('aria-label', search.placeholder);
    controls.append(search);
    const deptList = [...new Set(rows.map((row) => row.department).filter(Boolean))]
      .map((name) => [name, rows.filter((row) => row.department === name).length])
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ar'));
    let dept = deptList.length ? deptList[0][0] : '';
    const deptTabs = el('div', null, 'market-dept-tabs');
    deptTabs.setAttribute('role', 'tablist');
    deptTabs.setAttribute('aria-label', 'أقسام المنتجات');
    for (const [name, n] of deptList) {
      const b = button(name + ' · ' + fmt.format(n), () => {
        dept = name;
        for (const other of deptTabs.children) {
          other.classList.toggle('on', other === b);
          other.setAttribute('aria-selected', String(other === b));
        }
        render();
      }, 'market-dept-tab');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(dept === name));
      if (dept === name) b.classList.add('on');
      deptTabs.append(b);
    }
    const count = el('p', null, 'market-catalog-count'); count.setAttribute('aria-live', 'polite');
    const grid = el('div', null, 'market-product-list');
    function render() {
      grid.replaceChildren();
      const query = search.value.trim();
      const tokens = searchKey(query).split(/\s+/).filter(Boolean);
      const matched = rows.filter((row) => (!dept || query || row.department === dept) &&
        tokens.every((part) => searchKey([row.name, row.barcode, row.catalogueName, row.size].join(' ')).includes(part)));
      count.textContent = fmt.format(matched.length) + ' منتج';
      if (!matched.length) grid.append(el('p', 'مفيش منتجات مطابقة للبحث.', 'market-empty'));
      for (const row of matched) {
        const item = referenceCard(row);
        grid.append(item);
      }
    }
    search.addEventListener('input', render);
    wrap.append(title, intro, controls, deptTabs, count, grid);
    host.append(wrap);
    render();
    return true;
  }
  async function locate() {
    if (locating) return;
    attempted = true;
    locating = true;
    pos = null;
    onPosition?.(null);
    locationNote = 'بنحدّد موقعك…';
    draw();
    try {
      pos = await BananaTracking.getCurrentLocation();
      onPosition?.(pos);
      locationNote = 'المسافات تقريبية من موقعك الحالي.';
    } catch (e) {
      locationNote =
        e?.code === 'denied'
          ? 'اسمح لبنانا باستخدام موقعك عشان نحدّد أقرب فرع.'
          : 'تعذّر تحديد موقعك. فعّل خدمة الموقع وجرّب تاني.';
    } finally {
      locating = false;
      draw();
    }
  }
  function card(group, category, isNearest) {
    const { nearest, delivery } = group;
    const a = el('a', null, 'market-card');
    a.href = url(category, group.name, (group.single || delivery.multiplier) ? nearest?.id : undefined);
    if (isNearest) a.classList.add('nearest');
    a.append(logo(group), el('strong', group.name));
    if (nearest) {
      a.append(el('small', group.areaShort || nearest.area || nearest.title));
      if (group.cuisine && group.cuisine !== categories[category]) a.append(el('small', group.cuisine, 'market-card-cuisine'));
      const dist = distanceText(delivery.distance);
      if (dist) a.append(el('small', group.single ? 'مسافة تقريبية للمنطقة: ' + dist : dist));
    }
    a.append(
      el(
        'small',
        group.single ? 'بيانات الدليل، التوصيل غير مؤكد' :
          pos ? BananaRealProducts.deliveryText(delivery) : 'حدّد موقعك لاختيار الفرع',
      ),
    );
    if (isNearest) a.append(el('span', 'الأقرب لموقعك', 'market-near'));
    return a;
  }
  function listing(groups, category) {
    const head = el('div', null, 'market-heading');
    head.append(el('h1', categories[category]));
    head.append(locationControl());
    host.append(head);
    if (locationNote) host.append(el('p', locationNote, 'market-muted'));
    if (pos && groups.some((g) => !g.single) && !groups.some((g) => !g.single && g.delivery.multiplier))
      host.append(el('p', 'مفيش فرع معروف بيوصل لموقعك في نطاق ٧ كم.', 'market-empty'));
    const areaOf = (g) => g.areaShort || (g.nearest && g.nearest.area) || '';
    const zoneCounts = new Map();
    for (const g of groups) {
      const key = areaOf(g);
      if (key) zoneCounts.set(key, (zoneCounts.get(key) || 0) + 1);
    }
    const zones = [...zoneCounts.keys()].sort((a, b) => zoneCounts.get(b) - zoneCounts.get(a) || a.localeCompare(b, 'ar'));
    const count = el('p', null, 'market-count');
    count.setAttribute('aria-live', 'polite');
    const grid = el('div', null, 'market-list');
    let zone = '';
    let kind = '';
    function render() {
      grid.replaceChildren();
      let shown = zone ? groups.filter((g) => areaOf(g).includes(zone)) : groups;
      if (kind) shown = shown.filter((g) => cuisineKind(g) === kind);
      count.textContent = fmt.format(shown.length) + ' مكان في ' + categories[category];
      if (!shown.length) grid.append(el('p', 'مفيش أماكن مسجلة في المنطقة دي حاليًا.', 'market-empty'));
      shown.forEach((g, i) =>
        grid.append(card(g, category, i === 0 && !g.single && Boolean(g.delivery.multiplier))),
      );
    }
    if (!groups.length) {
      count.textContent = 'مفيش متاجر مسجلة في القسم ده حاليًا.';
    } else if (zones.length > 1) {
      const chips = el('div', null, 'market-zone-chips');
      const chip = (label, value) => {
        const b = button(label, () => {
          zone = value;
          for (const other of chips.children) other.classList.toggle('on', other === b);
          render();
        }, 'market-zone-chip');
        if (zone === value) b.classList.add('on');
        return b;
      };
      chips.append(chip('كل المناطق', ''));
      for (const z of zones) chips.append(chip(z + ' · ' + fmt.format(zoneCounts.get(z)), z));
      host.append(chips);
    }
    if (category === 'restaurant') {
      const kindCounts = new Map();
      for (const g of groups) {
        const k = cuisineKind(g);
        kindCounts.set(k, (kindCounts.get(k) || 0) + 1);
      }
      const defs = CUISINE_TABS.filter((t) => kindCounts.get(t.id));
      if (defs.length > 1) {
        const tabs = el('div', null, 'market-cuisine-tabs');
        tabs.setAttribute('role', 'tablist');
        tabs.setAttribute('aria-label', 'أنواع المطاعم');
        const tab = (label, value) => {
          const b = button(label, () => {
            kind = value;
            for (const other of tabs.children) {
              other.classList.toggle('on', other === b);
              other.setAttribute('aria-selected', String(other === b));
            }
            render();
          }, 'market-cuisine-tab');
          b.setAttribute('role', 'tab');
          b.setAttribute('aria-selected', String(kind === value));
          if (kind === value) b.classList.add('on');
          return b;
        };
        tabs.append(tab('الكل · ' + fmt.format(groups.length), ''));
        for (const d of defs) tabs.append(tab(d.label + ' · ' + fmt.format(kindCounts.get(d.id)), d.id));
        host.append(tabs);
      }
    }
    host.append(count, grid);
    if (groups.length) render();
  }
  function loadMenu(brand) {
    if (brand.single) return Promise.resolve([]);
    if (menus[brand.name])
      return BananaEgyptIndex.load(menus[brand.name]).then((rows) =>
        brand.name === 'كارفور' ? rows.filter((row) => row.source === 'Carrefour Egypt') : rows,
      );
    if (!brand.menu) return Promise.resolve([]);
    if (!cached.has(brand.id))
      cached.set(
        brand.id,
        new Promise((resolve, reject) => {
          const script = el('script');
          script.src = 'assets/storefront/' + brand.id + '-menu.js';
          script.onload = () =>
            resolve(
              (BananaMenus[brand.id] || []).map((r) => ({
                name: r.name,
                category: r.section,
                price: r.price,
                observedAt: r.created_at,
              })),
            );
          script.onerror = () => {
            cached.delete(brand.id);
            reject(Error('menu'));
          };
          document.head.append(script);
        }),
      );
    return cached.get(brand.id);
  }
  const CUISINE_TABS = [
    { id: 'grill', label: 'مشويات' },
    { id: 'fast', label: 'فاست فود' },
    { id: 'koshary', label: 'كشري' },
    { id: 'sandwich', label: 'سندوتشات' },
    { id: 'egyptian', label: 'أكل مصري' },
    { id: 'fish', label: 'أسماك' },
    { id: 'cafe', label: 'كافيهات' },
  ];
  /* نوع الأكل من حقل cuisine، ولو الحقل فاضي بنستنبطه من اسم المكان.
     المكان اللي مالوش تصنيف واضح بيتحط «أكل مصري» (افتراض). */
  function cuisineKind(store) {
    const text = ((store.cuisine || '') + ' ' + (store.name || '')).toLowerCase();
    if (/كشري/.test(text)) return 'koshary';
    if (/سمك|أسماك|اسماك|فسيخ|بحري|جمبري|سي ?فود/.test(text)) return 'fish';
    if (/كافيه|كوفي|قهوة|كافي/.test(text)) return 'cafe';
    if (/سندوتش|ساندوتش|شاورما|طعمية|فول/.test(text)) return 'sandwich';
    if (/برجر|بيتزا|وجبات سريعة|فراخ|بروست|فاست|شاورما|دليفري|حلوان|حلويات|دونتس|باسترى|كيك/.test(text)) return 'fast';
    if (/مشوي|مشويات|كباب|جريل|باربكيو|مندي/.test(text)) return 'grill';
    return 'egyptian';
  }
  function matchesCategory(row, cat) {
    if (cat === 'produce') return /fruits|vegetables|خضار|فواكه|فاكهة/i.test(row.category || '');
    if (cat === 'daily')
      return /household|cleaning|personal care|تنظيف|عناية|منزل/i.test(row.category || '');
    return true;
  }
  function groupName(row) {
    return (row.category || 'أصناف أخرى').split(' / ')[0];
  }
  const menuLevelText = {
    published: 'منيو منشور بالأسعار',
    no_prices: 'منيو منشور بدون أسعار — الأسعار غير متاحة',
    inferred: 'منيو تقديري من الصفحة الرسمية، الأسعار غير مؤكدة',
  };
  const menuLevelNote = {
    published: 'الأسعار زي ما وردت في المصدر.',
    no_prices: 'الأصناف منشورة في المصدر، لكن الأسعار مش منشورة.',
    inferred: 'الأصناف دي متجمعة من وصف الصفحة الرسمية أو تقييمات الزوار، مش منيو رسمي منشور.',
  };
  function linkHost(href) {
    try {
      return new URL(href).hostname.replace(/^www\./, '');
    } catch {
      return 'المصدر';
    }
  }
  function menuBlock(brand) {
    const menu = brand.menu;
    const level = menuLevelText[menu.level] ? menu.level : 'inferred';
    const wrap = el('section', null, 'market-menu market-menu-' + level);
    const title = el('h2', 'المنيو');
    title.id = 'market-menu-title';
    wrap.setAttribute('aria-labelledby', title.id);
    const banner = el('div', null, 'market-menu-level');
    banner.append(el('b', menuLevelText[level]), el('span', menuLevelNote[level]));
    const count = el('p', null, 'market-menu-count');
    const search = el('input');
    search.type = 'search';
    search.placeholder = 'ابحث في المنيو';
    search.setAttribute('aria-label', search.placeholder);
    const body = el('div', null, 'market-menu-sections');
    wrap.append(title, banner);
    if (menu.note) wrap.append(el('p', menu.note, 'market-menu-note'));
    wrap.append(count, search, body);
    function render() {
      body.replaceChildren();
      const q = searchKey(search.value.trim());
      let shown = 0,
        priced = 0;
      for (const section of menu.sections) {
        const items = section.items.filter(
          (item) => !q || searchKey(item.name + ' ' + (item.nameEn || '')).includes(q),
        );
        if (!items.length) continue;
        const box = el('div', null, 'market-menu-section');
        box.append(el('h3', section.name));
        const list = el('ul', null, 'market-menu-items');
        for (const item of items) {
          shown += 1;
          const row = el('li');
          row.append(el('span', item.name, 'market-menu-name'));
          const price = Number(item.price);
          if (item.price !== null && item.price !== undefined && Number.isFinite(price)) {
            priced += 1;
            row.append(el('b', fmt.format(price) + ' ج.م', 'market-menu-price'));
          } else {
            row.append(
              el('small', level === 'published' ? 'السعر غير منشور' : 'السعر غير متاح', 'market-menu-noprice'),
            );
          }
          if (item.note) row.append(el('small', item.note, 'market-menu-item-note'));
          list.append(row);
        }
        box.append(list);
        body.append(box);
      }
      if (!shown) body.append(el('p', 'مفيش أصناف مطابقة للبحث.', 'market-empty'));
      count.textContent = level === 'published'
        ? fmt.format(shown) + ' صنف · ' + fmt.format(priced) + ' بسعر منشور'
        : fmt.format(shown) + ' صنف';
    }
    search.oninput = render;
    render();
    if (menu.sources && menu.sources.length) {
      const source = el('p', null, 'market-menu-source');
      source.append(el('span', 'المصدر: '));
      menu.sources.slice(0, 3).forEach((href, i) => {
        if (i) source.append(el('span', '·'));
        source.append(photoLink(linkHost(href), href));
      });
      wrap.append(source);
    }
    host.append(wrap);
  }
  async function storefront(brand, branch, category, ticket) {
    const top = el('div', null, 'market-banner'),
      title = el('div');
    title.append(el('small', brand.single ? categories[brand.category] : categories[category]), el('h1', brand.name));
    top.append(logo(brand), title);
    host.append(top);
    const branchBox = el('div', null, 'market-branch');
    if (branch) {
      branchBox.append(el('strong', branch.title));
      const area = (branch.area || '').trim();
      const street = (branch.address || '').trim();
      if (area) branchBox.append(el('span', area, 'market-branch-area'));
      if (street && street !== area) {
        if (/[\u0600-\u06FF]/.test(street)) branchBox.append(el('span', street, 'market-branch-area'));
        else {
          const line = el('span', street, 'market-branch-street');
          line.dir = 'ltr';
          line.lang = 'en';
          branchBox.append(line);
        }
      }
      const dist = distanceText(brand.delivery.distance);
      if (dist) branchBox.append(el('span', brand.single ? 'مسافة تقريبية للمنطقة: ' + dist : dist));
      branchBox.append(
        el(
          'strong',
          brand.single ? 'خدمة التوصيل ورسومها غير مؤكدة' : Number.isFinite(brand.delivery.distance)
            ? BananaRealProducts.deliveryText(brand.delivery)
            : 'حدّد موقعك لحساب التوصيل والمسافة',
        ),
      );
      if (brand.phone) {
        const phoneRow = el('div', null, 'market-branch-phone');
        const tel = el('a', brand.phone, 'market-branch-tel');
        tel.href = 'tel:' + (brand.phoneDigits || brand.phone);
        tel.dir = 'ltr';
        phoneRow.append(el('span', ['grocery', 'pharmacy'].includes(brand.category) ? 'تليفون الفرع' : 'تليفون المكان'), tel);
        branchBox.append(phoneRow);
        if (brand.phoneAlt)
          branchBox.append(el('span', 'أرقام إضافية: ' + brand.phoneAlt, 'market-branch-street'));
        if (brand.phoneNote) branchBox.append(el('span', brand.phoneNote, 'market-branch-note'));
        if (brand.note) branchBox.append(el('span', brand.note, 'market-branch-note'));
      }
      if (brand.rating) {
        const rating = el('span', null, 'market-branch-rating');
        rating.append(el('b', fmt.format(Number(brand.rating)) + ' من ٥'));
        rating.append(el('span', 'تقييم جوجل' + (brand.ratingCount
          ? ' · ' + fmt.format(Number(brand.ratingCount)) + ' مراجعة' : '')));
        branchBox.append(rating);
      }
      const links = el('div', null, 'market-branch-links');
      if (brand.website) links.append(photoLink('صفحة المكان', brand.website));
      if (brand.source) links.append(photoLink('مصدر البيانات', brand.source));
      if (links.childElementCount) branchBox.append(links);
    } else {
      branchBox.append(el('p', pos ? BananaRealProducts.deliveryText(brand.delivery) :
        locationNote || 'حدّد موقعك عشان نختار أقرب فرع.', 'market-muted'));
    }
    if (brand.single) {
      const shop = ['grocery', 'pharmacy'].includes(brand.category);
      const info = el('details', null, 'market-catalog-branch');
      info.append(el('summary', shop ? 'بيانات الفرع والتواصل' : 'بيانات المكان والتواصل'), branchBox, locationControl());
      if (brand.cuisine) title.append(el('small', brand.cuisine, 'market-catalog-area'));
      if (shop) {
        if (branch?.area) title.append(el('small', branch.area, 'market-catalog-area'));
        host.append(info);
        if (!storeProducts(brand, category)) host.append(el('p', 'لسه مفيش منتجات في القسم ده.', 'market-empty market-branch-empty'));
      } else {
        info.open = true;
        host.append(info);
        if (brand.menu) menuBlock(brand);
        else host.append(el('p', 'لسه مفيش منيو منشور للمكان ده.', 'market-empty market-branch-empty'));
      }
      return;
    }
    host.append(branchBox, locationControl());
    const live = BananaRealProducts.shop
      .browse({})
      .merchants.filter(
        (x) =>
          x.store.id === branch?.id &&
          (!['produce', 'daily'].includes(category) || x.category === category),
      );
    let offers, offerSearch;
    if (live.length) {
      host.append(el('h2', 'المتاح من الفرع'));
      offerSearch = el('input');
      offerSearch.type = 'search';
      offerSearch.placeholder = 'ابحث في منتجات الفرع';
      offerSearch.setAttribute('aria-label', offerSearch.placeholder);
      offers = el('div', null, 'market-product-list');
      host.append(offerSearch, offers);
      function showOffers() {
        offers.replaceChildren();
        const matches = BananaEgyptIndex.find(live, offerSearch.value);
        for (const item of matches) {
          const card = button('', () => BananaRealProducts.details(item), 'market-product');
          if (item.angles.length) {
            const image = el('img');
            image.src = BananaRealProducts.shop.image(item, item.angles[0]);
            image.loading = 'lazy';
            image.alt = '';
            card.append(image);
          }
          card.append(
            el('strong', item.name),
            el('span', BananaLogic.formatMoney(item.price)),
            el('small', item.stock ? 'متاح' : 'نفد المخزون'),
          );
          offers.append(card);
        }
        if (!matches.length) offers.append(el('p', 'مفيش أصناف مطابقة للبحث.'));
      }
      offerSearch.oninput = showOffers;
      showOffers();
    }
    const loader = el('p', 'بنحمّل منتجات ' + brand.name + '…', 'market-muted');
    host.append(loader);
    let rows;
    try {
      rows = (await loadMenu(brand)).filter((r) => matchesCategory(r, category));
    } catch {
      if (ticket === serial) loader.textContent = 'تعذّر تحميل قائمة المتجر. افتحها مرة تانية.';
      return;
    }
    if (ticket !== serial || location.hash !== path) return;
    loader.remove();
    if (!rows.length) {
      if (!live.length && branch) host.append(el('p', 'لسه مفيش منتجات منشورة للفرع ده.', 'market-empty'));
      return;
    }
    host.append(
      el('h2', category === 'restaurant' ? 'قائمة الطعام' : 'منتجات ' + brand.name),
      el('p', 'قائمة السلسلة. الأسعار حسب آخر رصد، والتوفر يتأكد من الفرع.', 'market-muted'),
    );
    const controls = el('div', null, 'market-controls'),
      search = el('input');
    search.type = 'search';
    search.value = filter;
    search.placeholder = 'ابحث داخل ' + brand.name;
    search.setAttribute('aria-label', search.placeholder);
    controls.append(search);
    host.append(controls);
    const deptCounts = new Map();
    for (const row of rows) {
      const name = groupName(row);
      deptCounts.set(name, (deptCounts.get(name) || 0) + 1);
    }
    const deptList = [...deptCounts.entries()].sort(
      (a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ar'),
    );
    if (deptList.length && !deptCounts.has(section)) section = deptList[0][0];
    const deptTabs = el('div', null, 'market-dept-tabs');
    deptTabs.setAttribute('role', 'tablist');
    deptTabs.setAttribute('aria-label', 'أقسام المتجر');
    for (const [name, n] of deptList) {
      const b = button(name + ' · ' + fmt.format(n), () => {
        section = name;
        page = 0;
        for (const other of deptTabs.children) {
          other.classList.toggle('on', other === b);
          other.setAttribute('aria-selected', String(other === b));
        }
        products();
      }, 'market-dept-tab');
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(section === name));
      if (section === name) b.classList.add('on');
      deptTabs.append(b);
    }
    if (deptList.length > 1) host.append(deptTabs);
    const count = el('small', null, 'market-muted'),
      grid = el('div', null, 'market-product-list'),
      nav = el('div', null, 'market-pages');
    host.append(count, grid, nav);
    function products() {
      const query = filter.trim();
      const found = BananaEgyptIndex.find(rows, filter).filter(
        (r) => !section || query || groupName(r) === section,
      );
      const size = 24,
        start = page * size;
      count.textContent = fmt.format(found.length) + ' صنف';
      grid.replaceChildren();
      nav.replaceChildren();
      if (!found.length) grid.append(el('p', 'مفيش أصناف مطابقة للبحث.'));
      for (const row of found.slice(start, start + size)) {
        const item = el('article', null, 'market-product');
        if (
          /^https:\/\/(?:mcprod\.seoudisupermarket\.com\/media\/catalog\/product|seif-online\.com\/storage\/seif-pharmacies\/uploads|cdn\.supercommerce\.io\/seif-pharmacies\/uploads)\//.test(
            row.image || '',
          )
        ) {
          const im = el('img');
          im.src = /^assets\/storefront\/seoudi\/[0-9]+\.webp$/.test(row.thumbnail || '')
            ? row.thumbnail
            : row.image;
          im.alt = '';
          im.loading = 'lazy';
          im.referrerPolicy = 'no-referrer';
          im.onerror = () => im.remove();
          item.append(im);
        }
        item.append(el('small', groupName(row)), el('strong', row.nameAr || row.name));
        if (
          row.price !== null &&
          row.price !== undefined &&
          row.price !== '' &&
          Number.isFinite(Number(row.price))
        )
          item.append(el('b', fmt.format(Number(row.price)) + ' ج.م'));
        grid.append(item);
      }
      for (const [label, delta] of [
        ['السابق', -1],
        ['التالي', 1],
      ]) {
        if ((delta < 0 && page > 0) || (delta > 0 && (page + 1) * size < found.length))
          nav.append(
            button(label, () => {
              page += delta;
              products();
              controls.scrollIntoView({ block: 'start' });
            }),
          );
      }
    }
    search.oninput = () => {
      filter = search.value;
      page = 0;
      products();
    };
    products();
  }
  async function draw() {
    if (!path || location.hash !== path) return;
    const ticket = ++serial;
    let parts;
    try {
      parts = path.slice(1).split('/').map(decodeURIComponent);
    } catch {
      return;
    }
    if (parts[1] === 'catalogue') {
      const back = document.querySelector('.market-back'); back.href = '#home'; back.textContent = '‹ الرئيسية';
      host.replaceChildren(); BananaHome.browse(host, parts[2], parts[3], referenceCard); return;
    }
    const category = Object.hasOwn(categories, parts[1]) ? parts[1] : 'all';
    const live = BananaRealProducts.shop.stores();
    const governorate = currentGovernorate();
    const luxorStores = (luxor.stores || []).map((s) => ({
      id: s.id,
      name: s.name,
      area: s.area,
      category: categoryIds[s.category],
      latitude: s.lat,
      longitude: s.lng,
    }));
    let stores = live;
    if (!live.length && BananaRealProducts.shop.status().status !== 'ready' && !governorate)
      stores = (await BananaEgyptIndex.load('stores')).map((r) => ({
        id: r.sku,
        name: r.name,
        area: r.area,
        category: categoryIds[r.category],
      }));
    if (governorate) stores = stores.filter((s) => (s.area || '').includes(governorate));
    if (governorate) stores = [...luxorStores, ...stores];
    if (ticket !== serial || location.hash !== path) return;
    const target = ['produce', 'daily'].includes(category) ? 'grocery' : category;
    const groups = BananaDelivery.select(stores, known, pos).filter(
        (g) => category === 'all' || g.category === target || g.category === category,
      ),
      brand = groups.find((g) => g.name === parts[2]);
    const back = document.querySelector('.market-back');
    back.href = parts[2] ? url(category) : '#home';
    back.textContent = parts[2] ? '‹ ' + categories[category] : '‹ الأقسام';
    host.replaceChildren();
    if (!parts[2]) listing(groups, category);
    else {
      if (brand) {
        const record = brand.single ? (luxor.stores || []).find((s) => s.id === brand.id) : null;
        const branch = record ? { id: record.id, title: record.name, area: record.area,
          address: record.address } : pos && brand.delivery.multiplier ? brand.nearest : null;
        const canonical = url(category, brand.name, branch?.id);
        if (!locating && canonical !== path) { location.replace(canonical); return; }
        await storefront(brand, branch, category, ticket);
      } else
        host.append(
          el('p', 'تعذّر العثور على الفرع ده. ارجع لقائمة المتاجر واختار الفرع.', 'market-empty'),
        );
    }
  }
  window.BananaMarkets = {
    referenceCard,
    positionChanged(position) {
      pos = position;
      locatedAt = position ? Date.now() : 0;
      if (!position && !locating) {
        attempted = false;
        locationNote = '';
      }
      draw();
    },
    open(hash, position, savePosition) {
      if (path !== hash) {
        filter = '';
        section = '';
        page = 0;
      }
      path = hash;
      pos = position;
      onPosition = savePosition;
      if (!currentGovernorate() && ((!pos && !attempted) || (pos && Date.now() - locatedAt > 5 * 60 * 1000))) locate();
      host.tabIndex = -1;
      draw();
      BananaRealProducts.shop.refresh();
    },
  };
  window.addEventListener('banana-catalog', () => {
    if (location.hash === path && !['INPUT', 'SELECT'].includes(document.activeElement?.tagName)) draw();
  });
})();
