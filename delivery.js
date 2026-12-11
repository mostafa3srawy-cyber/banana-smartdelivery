(function (root) {
  'use strict';

  const radians = (degrees) => (degrees * Math.PI) / 180;
  function validPoint(lat, lng) {
    return Number.isFinite(lat) && Math.abs(lat) <= 90 && Number.isFinite(lng) && Math.abs(lng) <= 180;
  }

  function distanceKm(position, branch) {
    if (
      !position ||
      !validPoint(position.latitude, position.longitude) ||
      !validPoint(branch.lat, branch.lng)
    )
      return Infinity;
    const dLat = radians(branch.lat - position.latitude);
    const dLng = radians(branch.lng - position.longitude);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(radians(position.latitude)) * Math.cos(radians(branch.lat)) * Math.sin(dLng / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(Math.min(1, a)));
  }

  function rate(distance, baseFee) {
    // Only allow for floating-point noise at an exact boundary. Never price from the displayed distance.
    const epsilon = 1e-10;
    const multiplier =
      !Number.isFinite(distance) || distance < 0 || distance > 7 + epsilon
        ? 0
        : distance <= 5 + epsilon
          ? 1
          : 2;
    const fee =
      multiplier && Number.isFinite(baseFee) && baseFee >= 0
        ? (Math.round(baseFee * 100) * multiplier) / 100
        : null;
    return { distance, multiplier, fee };
  }

  function select(stores, brands, position) {
    const registered = new Map();
    for (const store of stores) {
      const name = brands.get(store.name)?.single ? store.name : store.name.split(/\s+[-–—]\s+/)[0].trim();
      const key = store.category + '|' + name;
      if (!registered.has(key)) registered.set(key, { name, category: store.category, branches: [] });
      registered.get(key).branches.push({
        id: store.id,
        title: store.name,
        area: store.area,
        lat: store.latitude,
        lng: store.longitude,
        fee: store.fee,
      });
    }
    const groups = [];
    for (const { name, category, branches } of registered.values()) {
      const brand = brands.get(name);
      let nearest = null,
        distance = Infinity;
      // Registered branches win an exact tie with a directory pin so their inventory and fee stay linked.
      for (const branch of [...branches, ...(brand?.points || [])]) {
        const km = distanceKm(position, branch);
        if ((brand?.single && nearest === null) || km < distance) {
          nearest = branch;
          distance = km;
        }
      }
      groups.push({ ...brand, name, category, nearest, delivery: rate(distance, nearest?.fee) });
    }
    return groups.sort(
      (a, b) => a.delivery.distance - b.delivery.distance || a.name.localeCompare(b.name, 'ar'),
    );
  }

  const api = { validPoint, distanceKm, rate, select };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.BananaDelivery = api;
})(globalThis);
