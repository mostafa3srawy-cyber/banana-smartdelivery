(() => {
  const root = new URL('assets/egypt-reference/',document.currentScript.src);
  const sources = {
    products:'الأسعار التاريخية · كارفور وعينة سعودي', seoudi:'سعودي · كتالوج الأصناف',
    seif:'صيدليات سيف · أصناف بأسعار مرصودة', mcdonalds:'ماكدونالدز مصر · قائمة الطعام',
    stores:'بنانا · الفروع المسجلة وقت التحديث', seifLinks:'صيدليات سيف · فهرس روابط إضافية',
    seoudiLinks:'سعودي · فهرس صفحات إضافية',
  };
  const cache = new Map();
  globalThis.BananaDirectoryData = Object.create(null);
  function load(key='products') {
    if (!Object.hasOwn(sources,key)) return Promise.reject(Error('unknown_source'));
    if (!cache.has(key)) {
      const promise = new Promise((resolve,reject) => {
        const script = document.createElement('script');
        script.src = new URL(key+'.js',root).href;
        script.onload = () => {
          const rows = key==='products' ? globalThis.BananaEgyptProducts : globalThis.BananaDirectoryData[key];
          if (Array.isArray(rows)) resolve(rows);
          else { cache.delete(key); reject(Error('invalid_catalog')); }
        };
        script.onerror = () => { cache.delete(key); script.remove(); reject(Error('reference_load')); };
        document.head.append(script);
      });
      cache.set(key,promise);
    }
    return cache.get(key);
  }
  function options(select,merchant=false) {
    for (const [key,label] of Object.entries(sources)) {
      if (merchant && (key==='stores' || key.endsWith('Links'))) continue;
      select.add(new Option(label,key));
    }
  }
  function normalize(text) {
    return text.toLowerCase().replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).trim();
  }
  function find(rows,query) {
    if (!query.trim()) return rows;
    const terms=normalize(query).split(/\s+/);
    return rows.filter(row=>{
      const haystack=normalize([row.name,row.nameAr,row.barcode,row.sku,row.brand,row.category,row.area].join(' '));
      return terms.every(term=>haystack.includes(term));
    });
  }
  function describe(row,key) {
    if (key==='stores') return [row.category,row.area].join(' · ');
    if (key.endsWith('Links')) return 'صفحة في فهرس المصدر · عنوان مستخلص من الرابط';
    return [row.source || sources[key], row.price != null ? row.price+' ج.م' : 'السعر غير مذكور',row.observedAt?.slice(0,10)].filter(Boolean).join(' · ');
  }
  globalThis.BananaEgyptIndex={load,find,normalize,options,describe};
})();
