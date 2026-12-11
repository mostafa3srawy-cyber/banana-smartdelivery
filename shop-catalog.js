(function (root) {
  'use strict';

  const storageKey = 'banana-shop-v1';
  const pageSize = 40;
  const maxPages = 100;
  const refreshInterval = 30000;
  const idFormat = /^[A-Za-z0-9_-]{1,96}$/;
  const photoPath = /^\/api\/catalog\/photos\/[a-f0-9]{32}$/;
  const photoAngles = ['front', 'back', 'left', 'right'];
  const text = (value, limit) => typeof value === 'string' ? value.trim().slice(0, limit) : '';
  const validTime = (value) => typeof value === 'string' && Number.isFinite(Date.parse(value)) ? value : '';
  const quantity = (value) => Number.isSafeInteger(value) && value > 0 && value <= 99 ? value : 0;
  const localPhoto = /^(?:\.\/)?assets\/products-real\/[A-Za-z0-9_./-]+\.(?:jpe?g|png|webp)$/i;

  function productKey(origin, id) {
    return `merchant|${origin}|${id}`;
  }

  function normalizeMerchant(row, store, origin, logic) {
    const name = text(row?.name, 160);
    const storeName = text(store?.name, 120);
    if (!row || !store || !idFormat.test(row.id || '') || !idFormat.test(store.id || '') ||
        row.storeId !== store.id || !name || !storeName || !logic.getCategory(row.category) ||
        row.currency !== 'EGP' || !Number.isFinite(row.price) || row.price < 0 || row.price > 1000000 ||
        !Number.isSafeInteger(row.stock) || row.stock < 0) return null;
    const angles = new Map();
    for (const photo of Array.isArray(row.photos) ? row.photos : []) {
      if (photoAngles.includes(photo?.angle) && typeof photo.url === 'string' && photoPath.test(photo.url)) {
        angles.set(photo.angle, { angle: photo.angle, path: photo.url });
      }
    }
    return {
      type: 'merchant',
      key: productKey(origin, row.id),
      origin,
      id: row.id,
      name,
      description: text(row.description, 1800),
      brand: text(row.brand, 120),
      barcode: text(row.barcode, 96),
      category: row.category,
      currency: 'EGP',
      price: row.price,
      stock: row.stock,
      availability: row.stock > 0 && row.availability !== 'out_of_stock' ? 'in_stock' : 'out_of_stock',
      updatedAt: validTime(row.updatedAt),
      store: { id: store.id, name: storeName, area: text(store.area, 120),
        logo: typeof store.logo === 'string' && /^\/api\/catalog\/stores\/[A-Za-z0-9_-]{1,96}\/logo$/.test(store.logo) ? store.logo : '',
        description: text(store.description, 300) },
      angles: photoAngles.map((angle) => angles.get(angle)).filter(Boolean),
    };
  }

  function referenceProduct(record, logic) {
    if (!idFormat.test(record?.id || '') || !text(record.name, 160)) return null;
    const angles = (Array.isArray(record.angles) ? record.angles : []).slice(0, 4).flatMap((angle, index) => {
      if (!localPhoto.test(angle?.path || '') || angle.path.split('/').includes('..')) return [];
      return [{ angle: String(index), path: angle.path, label: text(angle.label, 70) }];
    });
    if (!angles.length) return null;
    return {
      type: 'reference',
      key: `reference|${record.id}`,
      id: record.id,
      name: text(record.name, 160),
      brand: text(record.brand, 120),
      barcode: text(record.barcode, 96),
      description: text(record.description, 900),
      category: logic.getCategory(record.category) ? record.category : 'grocery',
      angles,
      source: {
        dataset: text(record.source?.dataset, 120),
        author: text(record.source?.author, 120),
        license: text(record.source?.license, 120),
        licenseUrl: text(record.source?.licenseUrl, 500),
        url: text(record.source?.url, 500),
      },
    };
  }

  function create({ service, logic, references = [], storage, onChange = () => {} }) {
    const referenceList = (Array.isArray(references) ? references : []).map((item) => referenceProduct(item, logic)).filter(Boolean);
    const byReference = new Map(referenceList.map((item) => [item.key, item]));
    const snapshots = new Map();
    const cart = new Map();
    const favorites = new Set();
    let published = new Map();
    let branchList = [];
    let position = null, selectedFor = null;
    const brands = new Map((root.BananaBrands || []).map(brand => [brand.name, brand]));
    let nearestByStore = new Map();
    function setPosition(next) {
      position = next;
      selectedFor = null;
    }
    function deliveryFor(item) {
      if (!position) return {reason:'location'};
      if (state.endpoint !== service.origin() || item.origin !== state.endpoint || !['ready','loading'].includes(state.status)) return {reason:'unknown'};
      if (selectedFor !== branchList) {
        nearestByStore = new Map();
        const groups = root.BananaDelivery.select(branchList, brands, position);
        for (const group of groups) if (group.nearest) nearestByStore.set(group.nearest.id,group.delivery);
        selectedFor = branchList;
      }
      const selection = nearestByStore.get(item.store.id);
      if (selection) return selection;
      return {reason:'unselected'};
    }
    let requestState;
    let state = { status: 'idle', endpoint: '', updatedAt: '', finishedAt: 0 };

    try {
      const saved = JSON.parse(storage?.getItem(storageKey) || '{}') || {};
      for (const row of (Array.isArray(saved.snapshots) ? saved.snapshots : []).slice(0, 300)) {
        let endpoint = '';
        try {
          endpoint = service.normalizeOrigin(row?.origin);
        } catch {
          continue;
        }
        if (!endpoint) continue;
        const product = normalizeMerchant({ ...row, storeId: row.store?.id,
          photos: Array.isArray(row.angles) ? row.angles.map(({ angle, path }) => ({ angle, url: path })) : [] }, row.store, endpoint, logic);
        if (product) snapshots.set(product.key, product);
      }
      for (const key of (Array.isArray(saved.favorites) ? saved.favorites : []).slice(0, 200)) {
        if (known(key)) favorites.add(key);
      }
      for (const [key, count] of Object.entries(saved.cart || {}).slice(0, 100)) {
        if (snapshots.has(key) && quantity(count)) cart.set(key, count);
      }
    } catch {
      // Invalid or unavailable local storage leaves a usable empty shop.
    }

    function known(key) {
      return typeof key === 'string' && (byReference.has(key) || snapshots.has(key) ||
        (key.startsWith('local|') && Boolean(logic.getProduct(key.slice(6)))));
    }

    function save() {
      const retained = [...snapshots.values()].filter((item) => favorites.has(item.key) || cart.has(item.key));
      try {
        if (!storage) return false;
        storage.setItem(storageKey, JSON.stringify({ cart: Object.fromEntries(cart), favorites: [...favorites], snapshots: retained }));
        return true;
      } catch {
        return false;
      }
    }

    function find(key) {
      return (state.endpoint === service.origin() ? published.get(key) : null) || snapshots.get(key) || byReference.get(key);
    }

    function isCurrent(key) {
      return state.endpoint === service.origin() && state.status === 'ready' && published.has(key);
    }

    async function fetchPublished(endpoint, signal) {
      const stores = new Map();
      const rows = new Map();
      let offset = 0;
      let updatedAt = '';
      for (let page = 0; page < maxPages; page++) {
        const payload = await service.request(`/api/catalog?offset=${offset}&limit=${pageSize}`, { endpoint, signal });
        if (payload?.available === false) return { rows: new Map(), updatedAt: '', status: 'unavailable' };
        if (payload?.available !== true || payload.currency !== 'EGP' || !Array.isArray(payload.products) ||
            !Array.isArray(payload.stores) || payload.products.length > pageSize) throw new Error('invalid_catalog');
        updatedAt = validTime(payload.updatedAt) || updatedAt;
        for (const store of payload.stores) {
          if (idFormat.test(store?.id || '')) stores.set(store.id, store);
        }
        for (const row of payload.products) {
          if (row?.published === false) continue;
          const product = normalizeMerchant(row, stores.get(row?.storeId), endpoint, logic);
          if (product) rows.set(product.key, product);
        }
        const next = payload.nextOffset;
        if (next === null || (next === undefined && payload.products.length < pageSize)) {
          return { rows, stores:[...stores.values()], updatedAt, status: 'ready' };
        }
        if (!Number.isSafeInteger(next) || next <= offset) throw new Error('invalid_catalog_page');
        offset = next;
      }
      throw new Error('catalog_page_limit');
    }

    function refresh({ force = false } = {}) {
      const endpoint = service.origin();
      if (requestState?.endpoint === endpoint) return requestState.promise;
      if (requestState) requestState.controller.abort();
      if (!endpoint) {
        if (state.status !== 'disconnected' || state.endpoint) {
          state = { status: 'disconnected', endpoint: '', updatedAt: '', finishedAt: 0 };
          published = new Map();
          onChange();
        }
        return Promise.resolve(false);
      }
      if (!force && state.endpoint === endpoint && Date.now() - state.finishedAt < refreshInterval) {
        return Promise.resolve(state.status === 'ready');
      }
      if (state.endpoint !== endpoint) { published = new Map(); branchList = []; }
      state = { ...state, status: 'loading', endpoint };
      const controller = new AbortController();
      const current = { endpoint, controller };
      requestState = current;
      current.promise = fetchPublished(endpoint, controller.signal).then((result) => {
        if (requestState !== current || endpoint !== service.origin()) return false;
        published = result.rows;
        branchList = result.stores || [];
        state = { endpoint, status: result.status, updatedAt: result.updatedAt, finishedAt: Date.now() };
        for (const [key, item] of published) {
          if (cart.has(key) || favorites.has(key)) snapshots.set(key, item);
        }
        if (cart.size || favorites.size) save();
        return state.status === 'ready';
      }).catch(() => {
        if (requestState === current && endpoint === service.origin()) {
          state = { ...state, status: 'error', finishedAt: Date.now() };
        }
        return false;
      }).finally(() => {
        if (requestState === current) {
          requestState = undefined;
          onChange();
        }
      });
      onChange();
      return current.promise;
    }

    function matches(item, { query = '', category = 'all', maxKcal } = {}) {
      if (maxKcal || (category !== 'all' && item.category !== category)) return false;
      const normalize = (value) => logic.normalize(value).replace(/(?:^| )ال(?=\p{L}{3})/gu, ' ').trim();
      const terms = normalize(query).split(/\s+/).filter(Boolean);
      if (!terms.length) return true;
      const searchable = normalize([item.name, item.brand, item.barcode, item.description, item.store?.name,
        item.store?.area, logic.getCategory(item.category)?.name].filter(Boolean).join(' '));
      return terms.every((term) => searchable.includes(term));
    }

    function browse(criteria) {
      const hasSource = state.endpoint === service.origin() && ['ready', 'loading'].includes(state.status);
      return {
        merchants: hasSource ? [...published.values()].filter((item) => matches(item, criteria)) : [],
        references: referenceList.filter((item) => matches(item, criteria)),
      };
    }

    function count(key) {
      return cart.get(key) || 0;
    }

    function updateQuantity(key, change) {
      const item = find(key);
      if (item?.type !== 'merchant' || !Number.isSafeInteger(change) || change === 0) return { changed: false };
      const old = count(key);
      const next = old + change;
      if (change > 0 && (!deliveryFor(item).multiplier || !isCurrent(key) || item.availability !== 'in_stock' ||
          next > Math.min(item.stock, 99) || (!old && cart.size >= 100))) return { changed: false };
      if (next > 0) {
        cart.set(key, next);
        snapshots.set(key, item);
      } else {
        cart.delete(key);
        if (!favorites.has(key)) snapshots.delete(key);
      }
      return { changed: next !== old, persisted: save() };
    }

    function toggleFavorite(key) {
      const item = find(key);
      if (!item && !known(key)) return { changed: false };
      if (favorites.delete(key)) {
        if (!cart.has(key)) snapshots.delete(key);
      } else {
        if (favorites.size >= 200) return { changed: false };
        favorites.add(key);
        if (item?.type === 'merchant') snapshots.set(key, item);
      }
      return { changed: true, saved: favorites.has(key), persisted: save() };
    }

    function quote() {
      const rows = [];
      let subtotal = 0;
      let units = 0;
      const deliveries = new Map();
      for (const [key, count] of cart) {
        const item = find(key);
        if (!item) continue;
        const current = isCurrent(key);
        const delivery = deliveryFor(item);
        deliveries.set(item.origin+'|'+item.store.id,{name:item.store.name, delivery});
        const available = current && Boolean(delivery.multiplier) && item.availability === 'in_stock' && item.stock >= count;
        const total = Math.round(item.price * count * 100) / 100;
        subtotal += total;
        units += count;
        rows.push({ item, count, current, available, total, delivery });
      }
      const fees = [...deliveries.values()];
      const deliveryFee = fees.every(({delivery})=>Number.isFinite(delivery.fee)) ?
        fees.reduce((sum,{delivery})=>sum+Math.round(delivery.fee*100),0)/100 : null;
      return { rows, fees, deliveryFee, subtotal: Math.round(subtotal * 100) / 100, count: units, ready: Boolean(rows.length && deliveryFee !== null && rows.every(({ available }) => available)) };
    }

    function image(item, angle) {
      if (item?.type === 'reference') return angle?.path || '';
      if (item?.type === 'merchant' && item.origin === service.origin() && photoPath.test(angle?.path || '')) {
        return item.origin + angle.path;
      }
      return '';
    }

    function inventory(query) {
      if (!query || state.status !== 'ready') return null;
      const offers = browse({ query }).merchants.slice(0, 24).map((item) => ({
        productName: item.name, storeName: item.store.name, area: item.store.area,
        priceEgp: item.price, availability: item.availability, updatedAt: item.updatedAt,
      }));
      return offers.length ? { available: true, source: 'كتالوج المتاجر المنشور', offers } : null;
    }

    return {
      stores: () => state.endpoint === service.origin() && ['ready','loading'].includes(state.status) ? branchList : [],
      setPosition, deliveryFor, refresh, find, isCurrent, browse, count, updateQuantity, toggleFavorite, quote, image, inventory,
      status: () => ({ ...state }), favorite: (key) => favorites.has(key), favorites: () => [...favorites],
    };
  }

  const api = { create, photoAngles };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BananaShop = api;
})(typeof globalThis === 'object' ? globalThis : this);
