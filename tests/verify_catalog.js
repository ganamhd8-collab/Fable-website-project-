// Verifies the Python mirror (build_preview.py) produces the exact same
// provider catalog as the JS source of truth (catalog.js), for the same
// fixed reference date. The preview drops per-provider photos/maps (derived
// in its replacement script), so those are reconstructed here and compared
// too. Run: node tests/verify_catalog.js
const { buildCatalog } = require('../catalog');
const fs = require('fs');
const { execSync } = require('child_process');

// Fixed reference date, same as build_preview.py's epoch_days (2026-11-27).
const EPOCH = Math.floor(new Date('2026-11-27T00:00:00Z') / 864e5);
const js = buildCatalog(EPOCH);

// The preview HTML embeds the Python catalog as const CATALOG = {...};
const html = fs.readFileSync('/home/hatch/workspace/preview/planora-preview.html', 'utf8');
const m = html.match(/const CATALOG=(\{.*?\});\n\(function\(\)/s);
if (!m) { console.error('FAIL: CATALOG not found in preview'); process.exit(1); }
const py = JSON.parse(m[1]);

// Forward /img/ -> Unsplash URL map, from build_preview.py's IMG map.
// (The reverse direction is ambiguous: a few Unsplash photos are reused
// for two different /img/ files, e.g. planner-4.jpg and supplies-2.jpg.)
const pySrc = fs.readFileSync('/home/hatch/workspace/preview/build_preview.py', 'utf8');
const imgFwd = {};
for (const mm of pySrc.matchAll(/'([a-z0-9-]+\.jpg)':'(photo-[a-z0-9-]+)'/g)) {
  imgFwd['/img/' + mm[1]] = 'https://images.unsplash.com/' + mm[2] + '?auto=format&fit=crop&w=900&q=70';
}

let fails = [];
const eq = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) fails.push(what + ': JS=' + JSON.stringify(a) + ' PY=' + JSON.stringify(b)); };

if (js.providers.length !== py.providers.length) fails.push('provider count JS=' + js.providers.length + ' PY=' + py.providers.length);
const n = Math.min(js.providers.length, py.providers.length);
for (let i = 0; i < n; i++) {
  const a = js.providers[i], b = py.providers[i], where = 'pid ' + i + ' (' + a.name + ')';
  eq(b.id, a.pid, where + ' id');
  eq(b.s, a.service, where + ' service');
  eq(b.n, a.name, where + ' name');
  eq(b.a, a.area, where + ' area');
  eq(b.gov, a.gov, where + ' gov');
  eq(b.r, a.rating, where + ' rating');
  eq(b.nr, a.reviewCount, where + ' reviewCount');
  eq(b.cap, a.capacity, where + ' capacity');
  eq(b.pk, a.packages.map(x => ({ l: x.label, p: x.price })), where + ' packages');
  eq(b.blocked, a.blocked, where + ' blocked');
  eq(b.reviews, js.reviews.filter(r => r.pid === a.pid).map(r => ({ author: r.author, text: r.text, rating: r.rating })), where + ' reviews');
  // photos: preview derives them from the service photos with the same rotation
  const svc = py.services.find(s => s.key === a.service);
  const photos = [0, 1, 2, 3].map(k => svc.photos[(a.pid + k) % 4]);
  eq(photos, a.photos.map(u => imgFwd[u]), where + ' photos (derived)');
  // maps: preview derives it with encodeURIComponent, same formula as JS
  const gov = py.governorates.find(g => g.key === a.gov);
  const maps = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(a.name + ', ' + a.area + ', ' + gov.name + ', Egypt');
  eq(maps, a.maps, where + ' maps (derived)');
}
eq(py.governorates.map(g => g.key), js.governorates.map(g => g.key), 'governorate keys');
eq(py.events.map(e => e.key), js.events.map(e => e.key), 'event keys');
eq(py.services.map(s => s.key), js.services.map(s => s.key), 'service keys');

if (fails.length) {
  console.error('FAIL: ' + fails.length + ' mismatches (showing first 10)');
  fails.slice(0, 10).forEach(f => console.error(' - ' + f));
  process.exit(1);
}
console.log('OK: JS and Python catalogs identical — ' + n + ' providers, photos + maps derivations match');
