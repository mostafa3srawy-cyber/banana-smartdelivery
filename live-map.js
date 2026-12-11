(function (root) {
  'use strict';

  const tileUrl = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  const initialZoom = 16;
  const maxLatitude = 85.05112878;
  const statuses = {
    waiting: ['بانتظار أول موقع', 'pending'],
    idle: ['بانتظار أول موقع', 'pending'],
    connecting: ['جاري الاتصال', 'pending'],
    live: ['موقع مباشر', 'live'],
    stale: ['آخر موقع مستلم', 'pending'],
    paused: ['المشاركة متوقفة مؤقتًا', 'pending'],
    offline: ['انتظار الاتصال', 'pending'],
    disconnected: ['انتظار الاتصال', 'pending'],
    stopped: ['انتهت مشاركة الموقع', 'pending'],
    ended: ['انتهت مشاركة الموقع', 'pending'],
    expired: ['انتهت جلسة التتبع', 'pending'],
    error: ['تعذّر تحديث الموقع', 'error'],
  };
  const clock = new Intl.DateTimeFormat('ar-EG', { hour: 'numeric', minute: '2-digit', second: '2-digit' });
  const meters = new Intl.NumberFormat('ar-EG', { maximumFractionDigits: 0 });

  function validCoordinates(latitude, longitude) {
    return Number.isFinite(latitude) && Math.abs(latitude) <= maxLatitude
      && Number.isFinite(longitude) && Math.abs(longitude) <= 180;
  }

  function normalizePositions(positions) {
    if (!Array.isArray(positions)) return [];
    return positions.flatMap((position) => {
      const { latitude, longitude, accuracy, recordedAt } = position || {};
      if (!validCoordinates(latitude, longitude)) return [];
      const time = typeof recordedAt === 'string' ? Date.parse(recordedAt) : recordedAt;
      if (!Number.isFinite(time) || Number.isNaN(new Date(time).getTime())) return [];
      return [{ latitude, longitude, accuracy: Number.isFinite(accuracy) && accuracy >= 0 ? accuracy : null, time }];
    }).sort((first, second) => first.time - second.time);
  }

  function mapPoints(positions) {
    let previous = positions[0].longitude;
    return positions.map(({ latitude, longitude }) => {
      // Keep the visible route continuous when the GPS fixes cross the date line.
      previous = longitude + 360 * Math.round((previous - longitude) / 360);
      return [latitude, previous];
    });
  }

  function mount(container, { initialCenter, initialZoom: neighborhoodZoom = 14 } = {}) {
    const { latitude, longitude } = initialCenter || {};
    const neighborhood = validCoordinates(latitude, longitude) ? [latitude, longitude] : null;
    const startingZoom = Number.isFinite(neighborhoodZoom) ? Math.max(2, Math.min(19, neighborhoodZoom)) : 14;
    const shell = root.document.createElement('section');
    shell.className = 'live-map';
    shell.setAttribute('aria-label', 'موقع المندوب على الخريطة');
    shell.innerHTML = `
      <div class="live-map-toolbar">
        <div class="live-map-meta">
          <span class="live-map-status" data-live-status role="status"><i aria-hidden="true"></i><b>بانتظار أول موقع</b></span>
          <p class="live-map-last" data-live-last hidden><span>آخر تحديث</span> <time></time><span data-live-accuracy></span></p>
        </div>
        <div class="live-map-actions" data-live-controls hidden>
          <button type="button" class="button button-outline" data-live-fit>عرض المسار</button>
          <button type="button" class="button button-outline live-map-follow" data-live-follow aria-pressed="true">
            <img src="assets/brand/icon-pin.png" alt="" width="16" height="16"> اتبع المندوب
          </button>
        </div>
      </div>
      <div class="live-map-canvas">
        <div class="live-map-viewport" data-live-viewport role="region" aria-label="خريطة التتبع المباشر" hidden></div>
        <div class="live-map-empty" data-live-empty>
          <span><img src="assets/brand/opening-mark.png" alt="" width="72" height="72"></span>
          <strong>موقع المندوب يظهر هنا</strong>
          <p>الخريطة تبدأ لما يوصل أول موقع من جهاز المندوب.</p>
        </div>
        <div class="live-map-tile-warning" data-live-tile-warning hidden>
          <span role="status">تعذّر تحميل خريطة الشوارع.</span>
          <button type="button" class="button button-outline" data-live-retry>أعد المحاولة</button>
        </div>
      </div>
      <footer class="live-map-footer" data-live-footer hidden>
        <span data-live-legend hidden><i aria-hidden="true"></i>سجل نقاط GPS المرسلة</span>
        <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" lang="en" dir="ltr">© OpenStreetMap contributors</a>
      </footer>`;
    container.append(shell);

    const element = (name) => shell.querySelector(`[data-live-${name}]`);
    const viewport = element('viewport');
    const placeholder = element('empty');
    const controls = element('controls');
    const footer = element('footer');
    const legend = element('legend');
    const statusMark = element('status');
    const statusText = statusMark.querySelector('b');
    const lastMeta = element('last');
    const time = lastMeta.querySelector('time');
    const accuracyLabel = element('accuracy');
    const followButton = element('follow');
    const fitButton = element('fit');
    const warning = element('tile-warning');
    let map = null;
    let tiles = null;
    let marker = null;
    let accuracyArea = null;
    let path = null;
    let samples = null;
    let points = [];
    let latest = null;
    let following = true;
    let movingFromCode = false;
    let loadedTile = false;
    let destroyed = false;

    function setFollowing(enabled) {
      following = enabled;
      followButton.setAttribute('aria-pressed', String(enabled));
    }

    function moveMap(operation) {
      movingFromCode = true;
      try { operation(); }
      finally { movingFromCode = false; }
    }

    function pauseFollow() {
      if (!movingFromCode) setFollowing(false);
    }

    function fit() {
      if (!map || !points.length) return;
      setFollowing(false);
      moveMap(() => fitPoints());
    }

    function follow() {
      if (!map || !points.length) return;
      setFollowing(true);
      moveMap(() => map.panTo(points.at(-1), { animate: false }));
    }

    function fitPoints() {
      const bounds = root.L.latLngBounds(points);
      if (bounds.getSouthWest().equals(bounds.getNorthEast())) {
        map.setView(points.at(-1), initialZoom, { animate: false });
      } else {
        map.fitBounds(bounds, { maxZoom: initialZoom + 1, padding: [37, 38], animate: false });
      }
    }

    function makeMap(center, zoom, fitRoute = false) {
      const L = root.L;
      map = L.map(viewport, {
        zoomControl: false,
        attributionControl: false,
        scrollWheelZoom: false,
        minZoom: 2,
        maxZoom: 19,
        zoomAnimation: false,
        markerZoomAnimation: false,
        fadeAnimation: false,
      });
      map.setView(center, zoom);
      if (fitRoute) moveMap(fitPoints);
      L.control.zoom({
        position: 'topleft',
        zoomInTitle: 'كبّر الخريطة',
        zoomOutTitle: 'صغّر الخريطة',
      }).addTo(map);
      tiles = L.tileLayer(tileUrl, {
        maxZoom: 19,
        noWrap: false,
        updateWhenIdle: true,
        keepBuffer: 1,
        referrerPolicy: 'strict-origin-when-cross-origin',
      });
      tiles.on('tileload', () => {
        loadedTile = true;
        warning.hidden = true;
      });
      tiles.on('tileerror', () => {
        if (!loadedTile) warning.hidden = false;
      });
      tiles.on('load', () => {
        warning.hidden = loadedTile;
      });
      tiles.on('loading', () => {
        loadedTile = false;
        warning.hidden = true;
      });
      tiles.addTo(map);
      map.on('dragstart zoomstart', pauseFollow);
    }

    function makeTrackingLayers() {
      const L = root.L;
      const activePoint = points.at(-1);
      const courierIcon = L.divIcon({
        className: 'live-map-marker',
        iconSize: [46, 46],
        iconAnchor: [23, 23],
        html: '<img src="assets/brand/opening-mark.png" alt="" width="38" height="38">',
      });
      accuracyArea = L.circle(activePoint, { color: '#ae6c0d', weight: 1, opacity: 0.7, fillOpacity: 0.11, interactive: false }).addTo(map);
      path = L.polyline([], { color: '#85540f', weight: 3, opacity: 0.85, dashArray: '4 7', interactive: false }).addTo(map);
      samples = L.layerGroup().addTo(map);
      marker = L.marker(activePoint, {
        icon: courierIcon, title: 'موقع المندوب', keyboard: false, interactive: false, zIndexOffset: 1000,
      }).addTo(map);
    }

    function updateLayers(position, geometryChanged) {
      const activePoint = points.at(-1);
      marker.setLatLng(activePoint);
      if (position.accuracy > 0) {
        accuracyArea.setLatLng(activePoint).setRadius(position.accuracy);
        if (!map.hasLayer(accuracyArea)) accuracyArea.addTo(map);
      } else {
        accuracyArea.remove();
      }
      if (geometryChanged) {
        path.setLatLngs(points);
        samples.clearLayers();
        // The dots are recorded fixes. Keep the complete line but limit clustered dots.
        const step = Math.max(1, Math.ceil(points.length / 90));
        for (let index = 0; index < points.length - 1; index += step) {
          root.L.circleMarker(points[index], {
            radius: 3, color: '#713e19', fillColor: '#ffd339', fillOpacity: 1, weight: 1.5, interactive: false,
          }).addTo(samples);
        }
      }
    }

    function clearMap() {
      map?.remove();
      map = tiles = marker = accuracyArea = path = samples = null;
      loadedTile = false;
    }

    function clearTracking() {
      marker?.remove();
      accuracyArea?.remove();
      path?.remove();
      samples?.remove();
      marker = accuracyArea = path = samples = null;
      points = [];
      latest = null;
    }

    function update({ positions, status } = {}) {
      if (destroyed) return;
      const normalized = normalizePositions(positions);
      const next = normalized.at(-1);
      const resolvedStatus = !next && status === 'live' ? 'waiting' : status;
      const statusInfo = Object.hasOwn(statuses, resolvedStatus) ? statuses[resolvedStatus]
        : next ? statuses.stale : statuses.waiting;
      if (statusText.textContent !== statusInfo[0]) statusText.textContent = statusInfo[0];
      statusMark.dataset.tone = statusInfo[1];
      lastMeta.hidden = !next;
      controls.hidden = !next || !root.L;
      const showNeighborhood = Boolean(neighborhood && root.L);
      footer.hidden = controls.hidden && !showNeighborhood;
      legend.hidden = controls.hidden;
      if (!next || !root.L) {
        viewport.hidden = !showNeighborhood;
        placeholder.classList.toggle('live-map-empty-overlay', showNeighborhood);
        placeholder.hidden = false;
        if (showNeighborhood) {
          const hadTracking = Boolean(marker);
          clearTracking();
          if (!map) makeMap(neighborhood, startingZoom);
          else if (hadTracking) moveMap(() => map.setView(neighborhood, startingZoom, { animate: false }));
        } else {
          clearMap();
          points = [];
          latest = null;
          warning.hidden = true;
        }
        const ended = status === 'expired' || status === 'ended' || status === 'stopped';
        placeholder.querySelector('strong').textContent = next ? 'تعذّر فتح الخريطة'
          : ended ? 'جلسة التتبع انتهت' : 'موقع المندوب يظهر هنا';
        placeholder.querySelector('p').textContent = next
          ? 'آخر تحديث ودقة الموقع ظاهرين فوق.'
          : ended
            ? 'ابدأ مشاركة جديدة لمتابعة موقع المندوب.'
            : 'الخريطة تبدأ لما يوصل أول موقع من جهاز المندوب.';
        if (next) updateMeta(next);
        return;
      }
      updateMeta(next);
      fitButton.textContent = normalized.length === 1 ? 'عرض الموقع' : 'عرض المسار';
      const previousPoint = points.at(-1);
      const nextPoints = mapPoints(normalized);
      const geometryChanged = nextPoints.length !== points.length
        || nextPoints.some(([latitude, longitude], index) => {
          const [previousLat, previousLon] = points[index];
          return latitude !== previousLat || longitude !== previousLon;
        });
      points = nextPoints;
      const nextPoint = points.at(-1);
      const firstFix = !marker;
      placeholder.hidden = true;
      viewport.hidden = false;
      if (!map) {
        setFollowing(true);
        makeMap(nextPoint, initialZoom, true);
      } else if (firstFix && following) {
        moveMap(fitPoints);
      }
      if (firstFix) makeTrackingLayers();
      if (geometryChanged || next.accuracy !== latest?.accuracy) updateLayers(next, geometryChanged);
      if (!firstFix && following && (nextPoint[0] !== previousPoint[0] || nextPoint[1] !== previousPoint[1])) {
        moveMap(() => map.panTo(nextPoint, { animate: false }));
      }
      latest = next;
    }

    function updateMeta(position) {
      const latestTime = new Date(position.time);
      time.dateTime = latestTime.toISOString();
      time.textContent = clock.format(latestTime);
      accuracyLabel.textContent = position.accuracy === null ? '' : ` · الدقة ±${meters.format(position.accuracy)} متر`;
    }

    const resize = typeof root.ResizeObserver === 'function'
      ? new root.ResizeObserver(() => map?.invalidateSize({ debounceMoveend: true, animate: false }))
      : null;
    resize?.observe(viewport);
    viewport.addEventListener('keydown', (event) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowRight', 'ArrowLeft'].includes(event.key)) pauseFollow();
    });
    fitButton.addEventListener('click', fit);
    followButton.addEventListener('click', () => following ? setFollowing(false) : follow());
    element('retry').addEventListener('click', () => tiles?.redraw());

    return {
      update,
      fit,
      follow,
      destroy() {
        if (destroyed) return;
        destroyed = true;
        resize?.disconnect();
        clearMap();
        points = [];
        latest = null;
        shell.remove();
      },
    };
  }

  root.BananaLiveMap = { mount };
})(typeof globalThis === 'object' ? globalThis : this);
