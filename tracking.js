(function (root) {
  'use strict';

  const mapWidth = 500;
  const mapHeight = 280;
  const zones = {
    maadi: {
      label: 'المعادي',
      landmarks: [[385, 57], [360, 84], [297, 86], [282, 124], [225, 126], [220, 174], [163, 176], [149, 218]],
      stops: [0, 1, 5, 7],
      art: `
        <path fill="#cce6eb" d="M0 0h105C123 49 119 85 96 118c-24 34-38 62-43 88-5 27 1 53 11 74H0z"/>
        <path fill="none" stroke="#e3f1f2" stroke-width="2" d="M88-5c19 49 14 82-9 115-27 41-45 77-46 111-1 23 5 45 15 63"/>
        <path fill="#deead4" d="M129 18h88l12 26-27 17h-89zm225 84h38l4 27h-36zm-170 39h73l-3 22h-75zm37 58h94v42l-47 39h-47zm168 29h89v52h-89z"/>
        <path fill="#ebe1ca" d="M452 0h48v80h-48zM96 215l25 8 6 57H77zm211-114h42v56h-42z"/>
        <path fill="none" stroke="#e1d5b7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="M127-10c22 53 10 99-18 145-21 36-38 87-19 149M145 217l61-40 52-30 34-22 15-38 72-15 47-47 45-25M173-4l17 75-35 67-8 76 14 75M279 0l-16 69 14 57-24 52-5 67 64 41M391-5l17 91-24 62 12 55-23 77M481 34l-33 50-5 69 46 56 11 45M124 87l53-14 87-4 70 7 57 19 70-14 42 8M87 207l57 14 101-11 72-27 82 18 54-23 54 11"/>
        <path fill="none" stroke="#fffdfa" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M127-10c22 53 10 99-18 145-21 36-38 87-19 149M145 217l61-40 52-30 34-22 15-38 72-15 47-47 45-25M173-4l17 75-35 67-8 76 14 75M279 0l-16 69 14 57-24 52-5 67 64 41M391-5l17 91-24 62 12 55-23 77M481 34l-33 50-5 69 46 56 11 45M124 87l53-14 87-4 70 7 57 19 70-14 42 8M87 207l57 14 101-11 72-27 82 18 54-23 54 11"/>
        <path fill="none" stroke="#fffdfa" stroke-width="3" stroke-linecap="round" d="M220 0l15 66m55 85 83 12m-49-148 10 61m-39 102 15 59 67 43m-177-37 6 39m-93-114 41 9m-2-40 60-14 58 8m12 138 61-43 111-1"/>
        <text x="40" y="148" class="tracking-water-label">النيل</text>`
    },
    zamalek: {
      label: 'الزمالك',
      landmarks: [[283, 52], [261, 82], [253, 110], [271, 143], [247, 159], [222, 175], [216, 204], [236, 230]],
      stops: [0, 2, 5, 7],
      art: `
        <path fill="#cce6eb" d="M92 0h299c-36 64-42 107-30 160 9 42 28 77 51 120H84c44-61 55-112 48-150-8-46-23-79-40-130z"/>
        <path fill="#f1e9d4" stroke="#b5d4d9" stroke-width="2" d="M225 0h70c22 35 38 68 34 100-4 34-15 57-17 79-4 48 14 79 25 101H178c17-21 18-53 12-84-12-58-26-88-14-132 7-23 27-47 49-64z"/>
        <path fill="#deead4" d="M207 21h58l9 28-32 24-37-13zm37 159h54l-5 63 23 37h-72v-38l-14-38zM23 187h48l28 20-29 55H15zm412-56h53v37l-67 12z"/>
        <path fill="none" stroke="#e1d5b7" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" d="M31 49l43 54 41 32 70 32 64 3 62 1 51-29 52-11 88-28M2 237l66-38 53-2 50-26M296 56l-34 56 13 30-30 13-16 30-6 31 28 34 2 31M223 4l-17 74 16 48-23 37 17 45 16 26M179 76l54 14 42 6 51 13M196 192l27 26 37 6 59-14M424-10l-15 54 10 30-4 56 35 54 50 46"/>
        <path fill="none" stroke="#fffdfa" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" d="M31 49l43 54 41 32 70 32 64 3 62 1 51-29 52-11 88-28M2 237l66-38 53-2 50-26M296 56l-34 56 13 30-30 13-16 30-6 31 28 34 2 31M223 4l-17 74 16 48-23 37 17 45 16 26M179 76l54 14 42 6 51 13M196 192l27 26 37 6 59-14M424-10l-15 54 10 30-4 56 35 54 50 46"/>
        <path fill="none" stroke="#fffdfa" stroke-width="3" stroke-linecap="round" d="M174 99l42 7 52 2 49 17m-15 52-35 34m-44 35-25 29m98-235 27 24M8 165l46-20 32-26m345 50 66-16"/>
        <text x="134" y="91" class="tracking-water-label">النيل</text>`
    },
  };

  zones.luxor = { ...zones.maadi, label: 'الأقصر' };
  zones.karnak = { ...zones.maadi, label: 'الكرنك' };
  zones.esna = { ...zones.maadi, label: 'إسنا' };
  zones.armant = { ...zones.maadi, label: 'أرمنت' };
  zones.qurna = { ...zones.maadi, label: 'القرنة' };
  zones.adaisat = { ...zones.luxor, label: 'العديسات' };
  zones.bayadiya = { ...zones.luxor, label: 'البياضية' };

  const stageMessages = ['تم تأكيد الطلب التجريبي', 'الطلب بيتجهّز', 'عربية بنانا في الطريق', 'وصل الطلب التجريبي'];
  const locationMessages = new Map([
    ['denied', 'السماح بالموقع مرفوض. تقدر تغيّر الإذن من إعدادات الجهاز أو تختار المنطقة يدويًا.'],
    ['unavailable', 'الموقع غير متاح دلوقتي. فعّل خدمة الموقع أو اختار المنطقة يدويًا.'],
    ['timeout', 'تحديد الموقع أخد وقت طويل. جرّب تاني أو اختار المنطقة يدويًا.'],
    ['busy', 'لسه بنحدّد موقعك. استنى نتيجة المحاولة الحالية.'],
    ['cancelled', 'تم إلغاء تحديد الموقع. تقدر تحاول تاني أو تختار المنطقة يدويًا.'],
  ]);

  function getZone(location) {
    return zones[location] || zones.luxor;
  }

  function validStage(stage) {
    return Number.isInteger(stage) && stage >= 0 && stage < stageMessages.length;
  }

  function mapCoordinates([x, y]) {
    return { left: `${x / mapWidth * 100}%`, top: `${y / mapHeight * 100}%` };
  }

  function mapStyle(point) {
    const { left, top } = mapCoordinates(point);
    return `left:${left};top:${top}`;
  }

  function render(order, { previousStage } = {}) {
    const region = zones[order?.location] ? order.location : 'luxor';
    const { label, art, landmarks, stops } = getZone(region);
    const stage = validStage(order?.stage) ? order.stage : 0;
    const stop = stops[stage];
    const points = landmarks.map((point) => point.join(','));
    const movement = validStage(previousStage) && previousStage < stage
      ? `data-tracking-from="${previousStage}" data-tracking-to="${stage}" data-tracking-zone="${region}"`
      : '';
    const stageText = stageMessages[stage];
    return `
      <section class="track-card" aria-label="تتبّع الطلب">
        <div class="track-heading">
          <div><h2>مسار الطلب</h2><p>${label}</p></div>
          <span class="track-badge">مسار تجريبي</span>
        </div>
        <div class="track-map" role="img" aria-label="مسار توضيحي في ${label}. ${stageText}.">
          <svg class="track-art" viewBox="0 0 ${mapWidth} ${mapHeight}" aria-hidden="true">
            ${art}
            <polyline class="track-line-shadow" points="${points.join(' ')}"/>
            <polyline class="track-line-future" points="${points.join(' ')}"/>
            ${stop > 0 ? `<polyline class="track-line-done" points="${points.slice(0, stop + 1).join(' ')}"/>` : ''}
          </svg>
          <span class="track-map-pin track-map-pickup" style="${mapStyle(landmarks[0])}" aria-hidden="true"></span>
          <span class="track-map-pin track-map-dropoff" style="${mapStyle(landmarks.at(-1))}" aria-hidden="true">
            <img src="assets/brand/icon-home.png" alt="" width="17" height="17">
          </span>
          <span class="track-map-car" style="${mapStyle(landmarks[stop])}" ${movement} aria-hidden="true">
            <img src="assets/brand/opening-mark.png" alt="" width="36" height="29">
          </span>
        </div>
        <div class="track-map-legend" aria-hidden="true">
          <span><i class="track-legend-start"></i>الاستلام</span>
          <span><i class="track-legend-end"></i>عنوان التسليم</span>
        </div>
        <p class="track-current"><span aria-hidden="true"></span>${stageText}</p>
      </section>`;
  }

  function travelFrames(points) {
    const lengths = [0];
    for (let index = 1; index < points.length; index++) {
      const [x, y] = points[index];
      const [fromX, fromY] = points[index - 1];
      lengths.push(lengths[index - 1] + Math.hypot(x - fromX, y - fromY));
    }
    const total = lengths.at(-1) || 1;
    return points.map((point, index) => ({ ...mapCoordinates(point), offset: lengths[index] / total }));
  }

  function animateRoutes(container) {
    const reducedMotion = root.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      || root.document?.documentElement.classList.contains('native-reduced-motion')
      || root.document?.documentElement.hasAttribute('data-reduce-motion');
    for (const car of container.querySelectorAll('[data-tracking-from]')) {
      const from = Number(car.dataset.trackingFrom);
      const to = Number(car.dataset.trackingTo);
      delete car.dataset.trackingFrom;
      if (reducedMotion || typeof car.animate !== 'function' || !validStage(from) || !validStage(to) || from >= to) continue;
      const { landmarks, stops } = getZone(car.dataset.trackingZone);
      car.animate(travelFrames(landmarks.slice(stops[from], stops[to] + 1)), { duration: 1100, easing: 'ease-in-out' });
    }
  }

  function trackingError(code) {
    return Object.assign(new Error(code), { code });
  }

  function validatePosition(position) {
    const { latitude, longitude, accuracy } = position || {};
    if (!Number.isFinite(latitude) || Math.abs(latitude) > 90 || !Number.isFinite(longitude)
        || Math.abs(longitude) > 180 || !Number.isFinite(accuracy) || accuracy < 0) {
      throw trackingError('invalid');
    }
    return { latitude, longitude, accuracy };
  }

  async function getCurrentLocation() {
    if (typeof root.BananaDevice?.request === 'function') {
      return validatePosition(await root.BananaDevice.request('location'));
    }
    const geolocation = root.navigator?.geolocation;
    if (!geolocation) throw trackingError('unavailable');
    const position = await new Promise((resolve, reject) => {
      geolocation.getCurrentPosition(
        ({ coords }) => resolve(coords),
        ({ code }) => reject(trackingError(['failed', 'denied', 'unavailable', 'timeout'][code] || 'failed')),
        { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 },
      );
    });
    return validatePosition(position);
  }

  function locationError(error) {
    return locationMessages.get(error?.code)
      || 'تعذّر تحديد موقعك دلوقتي. جرّب تاني أو اختار المنطقة يدويًا.';
  }

  const api = { render, animateRoutes, getCurrentLocation, locationError };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BananaTracking = api;
})(typeof globalThis === 'object' ? globalThis : this);
