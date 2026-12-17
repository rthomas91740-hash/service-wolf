// Local preview only: a fake MyGeotab API in Geotab's own shapes (Trip, Zone, ExceptionEvent, AddInData),
// so the Live-data code path can be tested without a real database. Never shipped to MyGeotab.
(function () {
  'use strict';
  var MIN = 60000, day = new Date(); day.setHours(0, 0, 0, 0);
  var lat0 = 33.45, lng0 = -112.07, F = 364000;
  function ll(x, y) { return { x: lng0 + x / (F * Math.cos(lat0 * Math.PI / 180)), y: lat0 + y / F }; }
  function rect(cx, cy, w, h) { return [ll(cx - w / 2, cy - h / 2), ll(cx + w / 2, cy - h / 2), ll(cx + w / 2, cy + h / 2), ll(cx - w / 2, cy + h / 2), ll(cx - w / 2, cy - h / 2)]; }
  var zones = [
    { id: 'zY', name: 'Main Yard', zoneTypes: ['ZoneTypeOfficeId'], points: rect(0, 0, 600, 400) },
    { id: 'z1', name: 'Test Site A', zoneTypes: [{ id: 'ZoneTypeCustomerId' }], points: rect(5000, 2000, 200, 150) },
    { id: 'z2', name: 'Test Site B', zoneTypes: ['ZoneTypeCustomerId'], points: rect(-4000, 3500, 260, 180) },
    { id: 'z3', name: 'Test Site C', zoneTypes: [], points: rect(9000, -3000, 180, 180) }
  ];
  function t(h, m) { return new Date(+day + (h * 60 + m) * MIN).toISOString(); }
  function span(min) { var h = Math.floor(min / 60), m = Math.floor(min % 60); return '0' + h + ':' + (m < 10 ? '0' : '') + m + ':00'; }
  // device, driver, stop, nextTripStart, stop point (ft from yard)
  var legs = [
    ['b2', 'UnknownDriverId', [0, 5], [5, 40], [5000, 2000]],  // overnight at Site A from 12:05 AM (axis should still start ~7 AM)
    ['b1', 'u1', [7, 2], [7, 40], [10, 5]],        // in the yard (hidden by "hide yard")
    ['b1', 'u1', [8, 5], [9, 20], [5010, 1990]],    // inside Site A
    ['b1', 'u1', [9, 45], [10, 50], [-3720, 3530]], // ~150 ft outside Site B
    ['b1', 'u1', [11, 20], [11, 23], [100, 900]],   // 3-min stop (below 5 min)
    ['b2', 'UnknownDriverId', [8, 30], [9, 55], [9700, -3000]], // ~610 ft from Site C
    ['b2', 'UnknownDriverId', [10, 30], [11, 25], [20000, 20000]], // unplanned
    ['b2', 'UnknownDriverId', [12, 10], null, [5000, 2060]]   // still at Site A
  ];
  var trips = legs.map(function (l, i) {
    var stop = t(l[2][0], l[2][1]), next = l[3] ? t(l[3][0], l[3][1]) : null;
    return { id: 'tr' + i, device: { id: l[0] }, driver: l[1] === 'UnknownDriverId' ? 'UnknownDriverId' : { id: l[1] }, start: new Date(+new Date(stop) - 20 * MIN).toISOString(),
      stop: stop, nextTripStart: next || undefined, stopDuration: next ? span((new Date(next) - new Date(stop)) / MIN) : '00:10:00', stopPoint: ll(l[4][0], l[4][1]) };
  });
  var idle = [
    { id: 'e1', device: { id: 'b1' }, activeFrom: t(8, 5), activeTo: t(8, 14) },
    { id: 'e2', device: { id: 'b1' }, activeFrom: t(10, 44), activeTo: t(10, 50) },
    { id: 'e3', device: { id: 'b2' }, activeFrom: t(8, 40), activeTo: t(9, 7) }
  ];
  var store = [
    { id: 'a1', addInId: 'ayx96TFBWRo26zyDAJ40mVg', details: { type: 'swCheck', kind: 'in', t: t(8, 8), dev: 'b1', user: 'pat@demo.invalid', wo: 'WO-1001', lat: ll(5000, 2000).y, lng: ll(5000, 2000).x } },
    { id: 'a2', addInId: 'ayx96TFBWRo26zyDAJ40mVg', details: JSON.stringify({ type: 'swCheck', kind: 'out', t: t(9, 15), dev: 'b1', user: 'pat@demo.invalid', wo: 'WO-1001' }) },
    { id: 'a3', addInId: 'ayx96TFBWRo26zyDAJ40mVg', details: { type: 'swCheck', kind: 'in', t: t(8, 20), dev: 'b2', user: 'x', wo: 'WO-1002', lat: ll(1000, 1000).y, lng: ll(1000, 1000).x } }
  ];
  var calls = [];
  function inRange(iso, s) { var v = +new Date(iso); return (!s.fromDate || v >= +new Date(s.fromDate)) && (!s.toDate || v < +new Date(s.toDate)); }
  window.SwDemoCalls = calls;
  window.SwDemoApi = {
    call: function (method, p, ok, fail) {
      calls.push([method, p.typeName]);
      setTimeout(function () {
        var s = p.search || {};
        if (method === 'Add') { var id = 'n' + store.length; store.push(Object.assign({ id: id }, p.entity)); return ok(id); }
        if (method !== 'Get') return fail(new Error('Not in mock: ' + method));
        switch (p.typeName) {
          case 'Device': return ok([{ id: 'b1', name: 'Truck 7' }, { id: 'b2', name: 'Truck 12' }].filter(function (d) { return !s.id || d.id === s.id; }));
          case 'User': return ok([{ id: 'u1', name: 'pat@demo.invalid', firstName: 'Pat', lastName: 'Demo' }]);
          case 'Zone': return ok(zones);
          case 'Trip': return ok(trips.filter(function (x) { return inRange(x.start, s); }));
          case 'ExceptionEvent': return ok(idle.filter(function (x) { return inRange(x.activeFrom, s); }));
          case 'AddInData': return ok(store.filter(function (x) { return x.addInId === s.addInId; }));
          case 'LogRecord': return ok([]);
          case 'DeviceStatusInfo': return ok([{ latitude: ll(5000, 2000).y, longitude: ll(5000, 2000).x }]);
        }
        fail(new Error('Unknown type ' + p.typeName));
      }, 40);
    },
    getSession: function (cb) { cb({ userName: 'pat@demo.invalid', database: 'demo' }); }
  };
  window.SwDemoState = /view=driver/.test(location.search) ? { device: { id: 'b1' } } : {};
})();
