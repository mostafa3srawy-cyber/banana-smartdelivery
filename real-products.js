(() => {
  const labels = {front:'أمامي',back:'خلفي',left:'جانبي يسار',right:'جانبي يمين'};
  const list = document.querySelector('#real-products');
  const dialog = document.querySelector('#real-detail');
  const body = document.querySelector('#real-body');
  const shop = BananaShop.create({service:BananaService, logic:BananaLogic, references:BananaProductReferences, storage:window.localStorage, onChange:()=>{render(criteria);window.dispatchEvent(new Event("banana-catalog"));}});
  let criteria = {};
  const element = (tag, value) => {
    const node = document.createElement(tag);
    if (value) node.textContent = value;
    return node;
  };
  function photo(item, angle) {
    const img = element('img');
    img.src = shop.image(item,angle);
    img.alt = item.name + ' · ' + (angle.label || labels[angle.angle]);
    img.loading = 'lazy';
    return img;
  }
  function deliveryText(delivery) {
    if (delivery.reason === 'location') return 'حدّد موقعك لحساب التوصيل';
    if (delivery.reason === 'unselected') return 'التوصيل متاح من أقرب فرع محدد بالموقع فقط';
    if (delivery.reason || !Number.isFinite(delivery.distance)) return 'موقع الفرع غير متوفر';
    if (!delivery.multiplier) return 'خارج نطاق التوصيل (٧ كم)';
    const tier = delivery.multiplier === 2 ? 'ضعف رسوم التوصيل (أكتر من ٥ وحتى ٧ كم)' : 'رسوم التوصيل العادية (حتى ٥ كم)';
    return delivery.fee === null ? tier+' · التعريفة الأساسية غير مسجلة' : tier+' · '+BananaLogic.formatMoney(delivery.fee);
  }
  let syncDetails;
  function storeBadge(item) {
    if (item.type !== 'merchant' || !item.store?.logo) return null;
    const wrap = element('span');
    wrap.className = 'store-badge';
    const img = element('img');
    img.src = item.origin + item.store.logo;
    img.alt = item.store.name;
    img.loading = 'lazy';
    wrap.append(img, element('span', item.store.name));
    return wrap;
  }
  function details(item) {
    syncDetails = null;
    body.replaceChildren();
    const name = element('h2',item.name);
    name.id = 'real-name';
    const main = item.angles.length ? photo(item,item.angles[0]) : null;
    const views = element('div');
    views.className = 'angle-buttons';
    for (const angle of item.angles) {
      const button = element('button',angle.label || labels[angle.angle]);
      button.prepend(photo(item,angle));
      button.onclick = () => {
        main.src = shop.image(item,angle);
        main.alt = item.name + ' · ' + button.textContent;
        for (const other of views.children) other.setAttribute('aria-pressed',String(other === button));
      };
      button.setAttribute('aria-pressed',String(angle === item.angles[0]));
      views.append(button);
    }
    body.append(name);
    if (main) body.append(main,views);
    body.append(element('p',offer(item)));
    const badge = storeBadge(item);
    if (badge) body.append(badge);
    if (item.store?.description) body.append(element('small',item.store.description));
    if (item.description) body.append(element('p',item.description));
    if (item.source) {
      const ref = BananaProductReferences.find(row=>row.id === item.id);
      const credit = element('small',[item.source.dataset,item.source.author,item.source.license,ref?.source.changes].filter(Boolean).join(' · '));
      for (const [url,label] of [[item.source.url,'المصدر'],[item.source.licenseUrl,'الترخيص']]) {
        const link = element('a',label);
        link.href = url; link.target = '_blank'; link.rel = 'noopener noreferrer'; credit.append(' · ',link);
      }
      body.append(credit);
    }
    if (item.type === 'merchant') {
      const add = element('button','أضف لقائمة الشراء');
      const info = element('p');
      info.setAttribute('role','status');
      const sync = () => {
        const count = shop.count(item.key);
        const delivery = shop.deliveryFor(item);
        info.textContent = [deliveryText(delivery),count ? 'في قائمة الشراء · ' + count : ''].filter(Boolean).join(' · ');
        add.disabled = !delivery.multiplier || !shop.isCurrent(item.key) || count >= Math.min(99,item.stock);
      };
      add.onclick = () => { shop.updateQuantity(item.key,1); sync(); renderBasket(); window.dispatchEvent(new Event('banana-basket')); };
      body.append(add,info); syncDetails=sync; sync();
    }
    dialog.showModal();
  }
  function offer(item) {
    return item.type === 'reference' ? 'صور مرجعية للعبوة · مفيش عرض سعر من متجر' :
      [item.store.name,item.store.area,BananaLogic.formatMoney(item.price),item.stock ? 'متاح · '+item.stock+' في المخزون' : 'نفد المخزون'].join(' · ');
  }
  function renderBasket() {
    const wrap = document.querySelector('#merchant-basket');
    const quote = shop.quote();
    wrap.hidden = !quote.count;
    wrap.replaceChildren(element('h2','قائمة شراء المتاجر'));
    for (const {item,count,current,available,total} of quote.rows) {
      const row = element('p',item.name+' × '+count+' · '+BananaLogic.formatMoney(total));
      if (!current || (!available && shop.deliveryFor(item).multiplier)) row.append(' · '+(current?'الكمية غير متاحة':'آخر سعر محفوظ'));
      const remove = element('button','احذف وحدة');
      remove.onclick = () => { shop.updateQuantity(item.key,-1); renderBasket(); window.dispatchEvent(new Event('banana-basket')); };
      row.append(' ',remove); wrap.append(row);
    }
    wrap.append(element('strong','إجمالي المنتجات · '+BananaLogic.formatMoney(quote.subtotal)));
    for (const {name,delivery} of quote.fees) wrap.append(element('p',name+' · '+deliveryText(delivery)));
    if (quote.fees.some(({delivery})=>delivery.reason==='location')) {
      const locate=element('button','حدّد موقعي لحساب التوصيل'); locate.type='button'; locate.dataset.action='location'; wrap.append(locate);
    }
    if (quote.deliveryFee !== null) wrap.append(element('strong','الإجمالي بالتوصيل · '+BananaLogic.formatMoney(quote.subtotal + quote.deliveryFee)));
    wrap.append(
      element('p', quote.ready ? 'راجع السلة وأكّد الطلب تحت — الدفع كاش عند التسليم.' : 'كمّل بيانات السلة عشان تقدر تأكد الطلب.'));
  }
  function render(next) {
    if (dialog.open) syncDetails?.();
    renderBasket();
    criteria = next;
    const {merchants,references} = shop.browse(criteria);
    list.replaceChildren();
    const state = shop.status().status;
    document.querySelector('#real-status').textContent = state === 'error' ? 'تعذّر تحديث عروض المتاجر.' :
      state === 'loading' ? 'بنحدّث عروض المتاجر…' : merchants.length || references.length ? '' : 'مفيش منتجات مطابقة.';
    for (const item of [...merchants,...references]) {
      if (!item.angles.length) continue;
      const card = element('button');
      card.className = 'real-card';
      card.append(photo(item,item.angles[0]),element('strong',item.name),element('small',offer(item)));
      const badge = storeBadge(item);
      if (badge) card.prepend(badge);
      card.onclick = ()=>details(item);
      list.append(card);
    }
  }
  document.querySelector('#real-close').onclick = ()=>dialog.close();
  const refresh = ()=>shop.refresh({force:true});
  window.BananaRealProducts = {render,refresh,shop,details,deliveryText,setPosition(position){shop.setPosition(position); renderBasket(); if (dialog.open) syncDetails?.();}};
  refresh();
  setInterval(()=>{if (!document.hidden && (document.querySelector('#real-section').getClientRects().length || location.hash.startsWith('#markets/'))) shop.refresh();},30000);
})();
