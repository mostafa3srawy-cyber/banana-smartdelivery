(() => {
  'use strict';
  const rows = ((globalThis.BananaLuxorProductReferences || {}).grocery) || globalThis.BananaMasterCatalog || [];
  const tree = globalThis.BananaDeptTree || { l1: [], l2: [] };
  const l1 = tree.l1 || [];
  const l2 = tree.l2 || [];
  const deptCount = (name) => rows.filter(r => r.department === name).length;
  const pharmacyCount = (((globalThis.BananaLuxorProductReferences || {}).pharmacy) || []).length;
  const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent=text; if(cls) n.className=cls; return n; };
  const route = (kind, value) => '#markets/catalogue/'+kind+'/'+encodeURIComponent(value);
  function link(text, href, cls) { const a=el('a',text,cls); a.href=href; return a; }
  const paths = {
    '🛒':'M2 4h3l2 11h12l3-8H6m3 13h.01M18 20h.01', '🍴':'M5 3v7m3-7v7m-3 0c0 4 6 4 6 0V3m-3 10v8m11 0V3c-4 3-4 7-4 10h4',
    '☕':'M4 8h12v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V8zm12 1h3a2 2 0 0 1 0 4h-3M3 21h16M10 3v2', '🥗':'M3 13h18a9 7 0 0 1-18 0zm3-2c0-4 4-7 9-7 0 4-2 6-4 7m4 0c1-2 3-3 5-3',
    '🧴':'M9 3h6v5l3 3v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-8l3-3V3zm-3 11h12m-7-9h4m-3 12h.01', '✚':'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    '🧻':'M4 9l4-5h8l3 5m-15 0h16v11H4zm6 4h4m-4-4V4', '🍼':'M10 5V3q2-3 4 0v2m-5 0h6l1 3H8zm-1 3-2 5v6a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-6l-2-5m-9 6h4m-4 3h3',
    '🥜':'M5 19c-3-3-2-7 1-8 3-1 4-2 5-5 2-4 7-4 9 0 2 4 0 6-3 7-3 1-4 2-5 5-1 3-4 4-7 1zm2-3 2 1m6-10 2 1', '🥬':'M4 19C0 7 12 5 21 3c-1 9-4 22-17 16zm0 0 12-10m-7 5v-4m5 0h4',
    '🐟':'M3 12c4-6 10-7 15-2l4-3v10l-4-3C13 19 7 18 3 12zm5 0h.01', '🍪':'M20 12a8 8 0 1 1-9-8c0 4 3 7 9 8zM8 11h.01m5 4h.01m-5 2h.01',
    '🧃':'M7 8h11l-1 13H8zm5 0 2-5h6m-9 11h3', '🥛':'M7 7l3-4h6l3 4v14H7zm0 0h12M13 3v4m-2 6h4m-4 3h4',
    '🛍':'M5 8h14l2 13H3zm4 1V6a3 3 0 0 1 6 0v3', '🧺':'M3 10h18l-2 10H5zm4 0 5-6 5 6m-9 4 1 3m3-3v3m4-3-1 3',
    '🫧':'M7 12h10a2 2 0 0 1 2 2v4a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3v-4a2 2 0 0 1 2-2zM9 8a2 2 0 1 0-4 0 2 2 0 0 0 4 0zm7-2a2 2 0 1 0-4 0 2 2 0 0 0 4 0z',
    '🧽':'M7 3h8l3 3-3 2h-3v4l4 2v7H6v-7l3-2V8H7zm1 14h6m4-9 3 2', '❄':'M12 2v20M3 7l18 10M3 17 21 7M9 4l3 3 3-3M9 20l3-3 3 3',
    '♧':'M3 9h18v4H3zm2 4h14v8H5zm7-4v12m0-12C3 9 6 1 10 5l2 4zm0 0c9 0 6-8 2-4z', '▤':'M3 4h18v13H9l-6 4zm5 5h8m-8 4h5',
    '▣':'M6 8V3h12v5M6 17H3V8h18v9h-3M6 14h12v7H6zm10-3h2', '⚒':'M14 5a4 4 0 0 0-4 6l-6 6a2 2 0 0 0 3 3l6-6a4 4 0 0 0 6-4l-3 2-3-3z',
    '🥖':'M3 14a9 7 0 0 1 18 0v3a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3zm4-1 2-3m1 6 2-3m1 4 2-3',
    '🥓':'M3 7c3-2 6 2 9 0s6-2 9 0v4c-3 2-6-2-9 0s-6 2-9 0zm0 7c3-2 6 2 9 0s6-2 9 0v3c-3 2-6-2-9 0s-6 2-9 0z',
    '🥣':'M3 12h18a9 9 0 0 1-18 0zm6-9v5m-2 0h4', '🍫':'M4 6h16v12H4zm0 4h16M4 14h16M9 6v12m6-12v12',
    '⊞':'M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z',
  };
  function icon(mark) {
    const n=el('span',null,'home-art'); n.setAttribute('aria-hidden','true');
    const NS='http://www.w3.org/2000/svg'; const svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 24 24');
    const line=document.createElementNS(NS,'path');line.setAttribute('d',paths[mark]||paths['🛍']);svg.append(line);n.append(svg);return n;
  }
  function deptArt(src) {
    const n=el('span',null,'home-art'); const img=el('img');
    img.src=src; img.alt=''; img.width=img.height=40; img.loading='lazy'; img.decoding='async';
    n.append(img); return n;
  }
  function typeTile(item) {
    const soon=!item.href;
    const node=soon?el('button',null,'home-l1-item soon'):link('',''+item.href,'home-l1-item');
    if (soon) { node.type='button'; node.disabled=true; }
    node.append(item.svg?deptArt(item.svg):icon(item.mark),el('strong',item.name));
    if (soon) node.append(el('small','قريباً'));
    return node;
  }
  function openTree() {
    const dialog=el('dialog',null,'dept-tree-sheet');
    const head=el('div',null,'dept-tree-head');
    const title=el('h2','كل الأقسام'); title.id='dept-tree-title';
    dialog.setAttribute('aria-labelledby',title.id);
    const close=el('button','إغلاق','dept-tree-close'); close.type='button'; close.onclick=()=>dialog.close();
    head.append(title,close);
    const types=el('div',null,'home-l1 dept-tree-l1');
    for (const item of l1) types.append(typeTile(item));
    const body=el('div',null,'dept-tree-body');
    body.append(el('h3','أنواع المتاجر'),types);
    const store=el('section',null,'dept-tree-node');
    const shopHead=el('h3');
    const shopLink=link('',route('all','all'),'dept-tree-link');
    shopLink.append(icon('🛒'),el('b','سوبرماركت'),el('small',fmtCount.format(rows.length)+' منتج'));
    shopHead.append(shopLink); store.append(shopHead);
    body.append(store);
    for (const item of l2) {
      const n=deptCount(item.name);
      const sec=el('section',null,'dept-tree-node');
      const h=el('h3');
      const go=n?link('',route('category',item.name),'dept-tree-link'):el('span',null,'dept-tree-link soon');
      go.append(item.svg?deptArt(item.svg):icon(item.mark),el('b',item.name),el('small',n?fmtCount.format(n)+' منتج':'قريباً'));
      h.append(go); sec.append(h);
      if (item.subs&&n) {
        const row=el('div',null,'dept-tree-subrow');
        for (const s of item.subs) {
          const k=rows.filter(r=>r.department===item.name&&r.sub===s).length;
          if (!k) continue;
          const chip=el('span',null,'dept-tree-sub');
          const svg=item.subSvg&&item.subSvg[s];
          if (svg) chip.append(deptArt(svg));
          chip.append(el('b',s),el('small',fmtCount.format(k)));
          row.append(chip);
        }
        if (row.childElementCount) sec.append(row);
      }
      body.append(sec);
    }
    const pharmacy=el('section',null,'dept-tree-node');
    const ph=el('h3');
    const phLink=pharmacyCount?link('','#markets/pharmacy','dept-tree-link'):el('span',null,'dept-tree-link soon');
    phLink.append(icon('✚'),el('b','صيدلية'),el('small',pharmacyCount?fmtCount.format(pharmacyCount)+' منتج':'قريباً'));
    ph.append(phLink); pharmacy.append(ph);
    body.append(pharmacy);
    dialog.append(head,body);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    document.body.append(dialog); dialog.showModal();
  }
  function group(host, title, more, id) { const section=el('section',null,'home-section'); if(id) section.id=id; const head=el('div',null,'home-section-head'); head.append(el('h2',title)); if(more) head.append(link('عرض الكل',more,'home-more')); section.append(head); host.append(section); return section; }
  function image(row) { const img=el('img'); img.alt=''; img.src=row.views[0].image; img.width=img.height=1000; img.decoding='async'; return img; }
  function unavailable(name, mark) { const label=el('div',null,'home-service'); label.append(icon(mark)); const body=el('span'); body.append(el('strong',name),el('small','غير متاح حاليًا'));label.append(body);return label; }
  function start() {
    const host=document.getElementById('home-catalog'); const head=document.getElementById('home-header-actions');
    const gift=el('button',null,'home-header-icon'); gift.type='button';gift.disabled=true;gift.setAttribute('aria-label','الهدايا غير متاحة حاليًا');gift.append(icon('♧'));
    const message=link('', '#support','home-header-icon');message.setAttribute('aria-label','رسائل الدعم');message.append(icon('▤'));head.append(gift,message);
    const title=el('h1','تسوّق مع بنانا','home-sr'); title.id='home-page-title';title.tabIndex=-1; host.append(title);
    const services=el('div',null,'home-services');services.append(unavailable('طباعة','▣'),unavailable('صيانة المنزل','⚒'));host.append(services);
    const banners=el('div',null,'home-rail home-banners');
    for (const dept of ['ألبان وبيض','مشروبات','نظافة وعناية شخصية']) { const row=rows.find(r=>r.department===dept && r.views.length);if(!row)continue;const a=link('',route('category',row.department),'home-banner');const t=el('span');t.append(el('small','من كتالوج بنانا'),el('strong',row.department));a.append(t,image(row));banners.append(a); }
    group(host,'المنتجات المختارة',route('all','all')).append(banners);
    const picks=el('div',null,'home-rail home-picks');
    const picked=new Set();
    for (const row of rows) { if(!row.views.length||picked.has(row.department))continue; picked.add(row.department); picks.append(BananaMarkets.referenceCard(row)); if(picked.size===7)break; }
    group(host,'تسوّق منتجات الكتالوج',route('all','all')).append(picks);
    const brands=el('div',null,'home-rail home-brands'); for (const name of ['جهينة','دومتي','بيبسي','بيتي','نيفيا','دوف','المراعي','بانتيين']) {
      const imgRow=rows.find(r=>r.brand===name && r.views.length); if(!imgRow)continue;
      const a=link('',route('brand',name),'home-brand');a.append(image(imgRow),el('strong',name));brands.append(a);
    }
    group(host,'التسوق حسب الماركة',null).append(brands);
    const l1Row=el('div',null,'home-l1');
    for (const item of l1) l1Row.append(typeTile(item));
    group(host,'التسوق حسب النوع',null).append(l1Row);
    const tiles=el('div',null,'home-departments');
    for (const item of l2) {
      if (!deptCount(item.name)) continue;
      const a=link('',route('category',item.name),'home-department');
      a.append(item.svg?deptArt(item.svg):icon(item.mark),el('strong',item.name));
      tiles.append(a);
    }
    const more=el('button',null,'home-department home-more-tile'); more.type='button';
    more.setAttribute('aria-label','كل الأقسام');
    more.append(icon('⊞'),el('strong','المزيد'));
    more.onclick=openTree;
    tiles.append(more);
    group(host,'أقسام السوبرماركت',route('all','all'),'home-departments').append(tiles);
  }
  const clean = (s) => String(s || '').normalize('NFKD').toLowerCase().replace(/[\u064b-\u065f\u0300-\u036f]/g,'').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632));
  const collator = new Intl.Collator('ar');
  const fmtCount = new Intl.NumberFormat('ar-EG');
  const sorts = [
    ['name', 'الاسم (أ–ي)', null],
    ['brand', 'حسب البراند', null],
    ['price-asc', 'الأرخص', 'محتاج قائمة أسعار'],
    ['price-desc', 'الأغلى', 'محتاج قائمة أسعار'],
    ['popular', 'الأكثر طلبًا', 'مفيش بيانات طلبات لسه'],
  ];
  function browse(host, type, value, card) {
    let selected = rows;
    if (type === 'category') selected = rows.filter(r => r.department === value);
    else if (type === 'brand') selected = rows.filter(r => r.brand === value);
    else if (type === 'department') selected = rows.filter(r => r.department === value);
    host.append(el('h1', type === 'all' ? 'كل المنتجات' : value || 'المنتجات', 'page-title'), el('p', 'التوفر والسعر في الفرع غير مؤكدين.', 'market-catalog-note'));
    if (!selected.length) { host.append(el('p', 'لسه مفيش منتجات في القسم ده.', 'market-empty')); return; }

    const departments = [...new Set(selected.map(r => r.department).filter(Boolean))];
    const subMode = departments.length === 1;
    const chipValues = subMode ? [...new Set(selected.map(r => r.sub).filter(Boolean))] : departments;
    const brands = [...new Set(selected.map(r => r.brand).filter(Boolean))];
    const state = { dept: '', brand: '', sort: 'name' };

    const search = el('input');
    search.type = 'search'; search.placeholder = 'ابحث بالاسم أو الباركود'; search.setAttribute('aria-label', search.placeholder);
    const searchRow = el('div', null, 'market-controls'); searchRow.append(search);

    const chips = new Map();
    const chipRow = el('div', null, 'catalogue-chips');
    chipRow.setAttribute('role', 'group'); chipRow.setAttribute('aria-label', 'أقسام المنتجات');
    function chip(label, key) {
      const b = el('button', label, 'catalogue-chip'); b.type = 'button';
      b.setAttribute('aria-pressed', key === state.dept ? 'true' : 'false');
      b.onclick = () => { if (!subMode && key) { location.hash = route('category', key); return; } state.dept = key; syncSheet(); refresh(); b.scrollIntoView({ inline: 'center', block: 'nearest' }); };
      chips.set(key, b); return b;
    }
    chipRow.append(chip('الكل', ''));
    for (const d of chipValues) chipRow.append(chip(d, d));

    const count = el('p', null, 'market-catalog-count'); count.setAttribute('aria-live', 'polite');
    const clearButton = el('button', 'مسح', 'catalogue-clear'); clearButton.type = 'button'; clearButton.hidden = true;
    const badge = el('span', null, 'catalogue-badge'); badge.hidden = true;
    const filterButton = el('button', null, 'catalogue-filter-button'); filterButton.type = 'button';
    filterButton.append(el('span', 'فلتر وترتيب'), badge);
    const toolbarLeft = el('div', null, 'catalogue-toolbar-left'); toolbarLeft.append(count, clearButton);
    const toolbar = el('div', null, 'catalogue-toolbar'); toolbar.append(toolbarLeft, filterButton);

    const grid = el('div', null, 'market-product-list');
    host.append(searchRow, chipRow, toolbar, grid);

    const backdrop = el('div', null, 'catalogue-sheet-backdrop'); backdrop.hidden = true;
    const sheet = el('div', null, 'catalogue-sheet'); sheet.hidden = true;
    sheet.setAttribute('role', 'dialog'); sheet.setAttribute('aria-modal', 'true'); sheet.setAttribute('aria-label', 'فلتر وترتيب المنتجات');
    const head = el('div', null, 'catalogue-sheet-head');
    const closeButton = el('button', '✕', 'catalogue-sheet-close'); closeButton.type = 'button'; closeButton.setAttribute('aria-label', 'إغلاق الفلتر');
    head.append(el('h2', 'فلتر وترتيب'), closeButton);

    const sortWrap = el('div', null, 'catalogue-options'); sortWrap.setAttribute('role', 'radiogroup'); sortWrap.setAttribute('aria-label', 'ترتيب النتائج');
    const sortNodes = new Map();
    for (const [key, label, note] of sorts) {
      const b = el('button', null, 'catalogue-option'); b.type = 'button'; b.setAttribute('role', 'radio');
      b.append(el('span', label));
      if (note) { b.disabled = true; b.append(el('small', note)); }
      b.setAttribute('aria-checked', key === state.sort ? 'true' : 'false');
      b.onclick = () => { state.sort = key; syncSheet(); refresh(); };
      sortNodes.set(key, b); sortWrap.append(b);
    }
    const sortGroup = el('div', null, 'catalogue-group'); sortGroup.append(el('h3', 'الترتيب'), sortWrap);

    const brandWrap = el('div', null, 'catalogue-options catalogue-brands'); brandWrap.setAttribute('role', 'group'); brandWrap.setAttribute('aria-label', 'فلتر الماركة');
    const brandNodes = new Map();
    function brandChip(label, key) {
      const b = el('button', label, 'catalogue-option'); b.type = 'button';
      b.setAttribute('aria-pressed', key === state.brand ? 'true' : 'false');
      b.onclick = () => { state.brand = key; syncSheet(); refresh(); b.scrollIntoView({ inline: 'nearest', block: 'nearest' }); };
      brandNodes.set(key, b); return b;
    }
    brandWrap.append(brandChip('كل الماركات', ''));
    for (const b of brands) brandWrap.append(brandChip(b, b));
    const brandGroup = el('div', null, 'catalogue-group'); brandGroup.append(el('h3', 'الماركة'), brandWrap);

    const foot = el('div', null, 'catalogue-sheet-foot');
    const resetButton = el('button', 'مسح الكل', 'catalogue-reset'); resetButton.type = 'button';
    const applyButton = el('button', 'اعرض النتائج', 'catalogue-apply'); applyButton.type = 'button';
    foot.append(resetButton, applyButton);
    sheet.append(head, sortGroup, brandGroup, foot);
    host.append(backdrop, sheet);

    function activeCount() { return (state.dept ? 1 : 0) + (state.brand ? 1 : 0) + (state.sort !== 'name' ? 1 : 0); }
    function syncSheet() {
      for (const [k, n] of sortNodes) n.setAttribute('aria-checked', k === state.sort ? 'true' : 'false');
      for (const [k, n] of brandNodes) n.setAttribute('aria-pressed', k === state.brand ? 'true' : 'false');
      for (const [k, n] of chips) n.setAttribute('aria-pressed', k === state.dept ? 'true' : 'false');
      const active = activeCount();
      badge.textContent = fmtCount.format(active); badge.hidden = !active;
      clearButton.hidden = !(active || search.value.trim());
    }
    function reset() {
      state.dept = ''; state.brand = ''; state.sort = 'name'; search.value = '';
      refresh();
    }
    function openSheet() { backdrop.hidden = false; sheet.hidden = false; closeButton.focus({ preventScroll: true }); }
    function closeSheet() { backdrop.hidden = true; sheet.hidden = true; filterButton.focus({ preventScroll: true }); }
    filterButton.onclick = openSheet;
    closeButton.onclick = closeSheet;
    applyButton.onclick = closeSheet;
    backdrop.onclick = closeSheet;
    resetButton.onclick = reset;
    clearButton.onclick = reset;
    sheet.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeSheet(); });

    function refresh() {
      const tokens = clean(search.value).trim().split(/\s+/).filter(Boolean);
      const found = selected.filter(r => (!state.dept || (subMode ? r.sub === state.dept : r.department === state.dept)) &&
        (!state.brand || r.brand === state.brand) &&
        tokens.every(t => clean([r.name, r.catalogueName, r.size, r.barcode].join(' ')).includes(t)));
      if (state.sort === 'name') found.sort((a, b) => collator.compare(a.name, b.name));
      else if (state.sort === 'brand') found.sort((a, b) => collator.compare(a.brand || '', b.brand || '') || collator.compare(a.name, b.name));
      count.textContent = fmtCount.format(found.length) + ' منتج';
      grid.replaceChildren(...(found.length ? found.map(card) : [el('p', 'مفيش منتجات مطابقة للبحث.', 'market-empty')]));
      syncSheet();
    }
    search.oninput = refresh;
    refresh();
  }
  globalThis.BananaHome={start,browse};
})();
