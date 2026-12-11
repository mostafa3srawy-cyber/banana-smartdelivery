/* دمج أماكن الأقصر: الطبقة القديمة (luxor-data.js — ٥٨ محل من دليل المتاجر)
   + الطبقة الجديدة (luxor-places.js — ١٢٠ مكان) في لستة واحدة بدون تكرار.
   التكرار بيتحدد بالاسم والرقم سوا، والقرار مكتوب صريح في duplicateOf
   جوه luxor-places.js (٣ أماكن موجودة في الاتنين). الملف القديم نفسه ما اتلمسش:
   سجلاته هي اللي بتفضل، والجديد بيضيف عليها اللوجو والمنيو والتقييم.
   المنيوهات من luxor-menus.js بنفس الـslug.
   أماكن الدليل القديمة اللي ملهاش لوجو خدت لوجو بالاسم في assets/luxor/logos/<id>.png
   بنفس ستايل باقي اللوجوهات (نفس المقاس والألوان والخط). */
(() => {
  'use strict';
  const base = globalThis.BananaLuxorData || { stores: [] };
  const layer = globalThis.BananaLuxorPlaces || { places: [], duplicateOf: {} };
  const menus = globalThis.BananaLuxorMenus || { bySlug: {} };
  const dupOf = layer.duplicateOf || {};
  const placeBySlug = new Map((layer.places || []).map((p) => [p.slug, p]));
  const slugByOldId = new Map(Object.keys(dupOf).map((slug) => [dupOf[slug], slug]));
  const menuFor = (slug) => (slug && menus.bySlug && menus.bySlug[slug]) || null;
  const stores = [];

  for (const store of base.stores || []) {
    const slug = slugByOldId.get(store.id);
    const place = slug ? placeBySlug.get(slug) : null;
    if (!place) {
      // الأماكن القديمة اللي ملهاش لوجو رسمي: لوجو بالاسم على نفس ستايل الـ١٢٠.
      stores.push({ ...store, logo: 'assets/luxor/logos/' + store.id + '.png', layer: 'directory' });
      continue;
    }
    stores.push({
      ...store,
      slug: place.slug,
      nameEn: place.nameEn,
      type: place.type,
      category: place.category,
      cuisine: place.cuisine,
      logo: place.logo,
      logoSource: place.logoSource,
      menu: menuFor(place.slug),
      rating: place.rating || store.rating || '',
      ratingCount: place.ratingCount || store.ratingCount || '',
      website: place.website || store.website || '',
      placeSource: place.source,
      layer: 'merged',
    });
  }

  for (const place of layer.places || []) {
    if (dupOf[place.slug]) continue;
    stores.push({
      id: 'place-' + place.slug,
      slug: place.slug,
      name: place.name,
      nameEn: place.nameEn,
      type: place.type,
      category: place.category,
      cuisine: place.cuisine,
      areaShort: place.zone,
      area: place.zone,
      address: place.address,
      phone: place.phone,
      phoneDigits: place.phoneDigits,
      phoneAlt: '',
      source: place.source,
      note: '',
      lat: null,
      lng: null,
      logo: place.logo,
      logoSource: place.logoSource,
      menu: menuFor(place.slug),
      rating: place.rating,
      ratingCount: place.ratingCount,
      website: place.website,
      layer: 'places',
    });
  }

  const stats = {
    base: (base.stores || []).length,
    layer: (layer.places || []).length,
    duplicates: slugByOldId.size,
    total: stores.length,
    withLogo: 0,
    withMenu: 0,
    byCategory: {},
    menus: { published: 0, no_prices: 0, inferred: 0 },
  };
  for (const store of stores) {
    const key = store.category || 'أخرى';
    stats.byCategory[key] = (stats.byCategory[key] || 0) + 1;
    if (store.logo) stats.withLogo += 1;
    if (store.menu) {
      stats.withMenu += 1;
      stats.menus[store.menu.level] = (stats.menus[store.menu.level] || 0) + 1;
    }
  }

  globalThis.BananaLuxorMerged = {
    governorate: base.governorate || 'الأقصر',
    phoneNote: base.phoneNote || '',
    geoNote: base.geoNote || '',
    stores,
    stats,
  };
})();
