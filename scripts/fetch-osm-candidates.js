'use strict';

const fs = require('fs');
const path = require('path');

const USER_AGENT = 'FABLE-Capstone-Research/1.0 (egypt-open-data-staging)';
const OVERPASS_ENDPOINT = 'https://maps.mail.ru/osm/tools/overpass/api/interpreter';
const GEOBOUNDARIES_ADM1_API = 'https://www.geoboundaries.org/api/current/gbOpen/EGY/ADM1/';
const GEOBOUNDARIES_ADM2_API = 'https://www.geoboundaries.org/api/current/gbOpen/EGY/ADM2/';

const ISO_TO_GOV_KEY = {
  'EG-C': 'cairo',
  'EG-GZ': 'giza',
  'EG-ALX': 'alex',
  'EG-KB': 'qalyubia',
  'EG-PTS': 'portsaid',
  'EG-SUZ': 'suez',
  'EG-IS': 'ismailia',
  'EG-FYM': 'fayoum',
  'EG-BNS': 'benisuef',
  'EG-MN': 'minya',
  'EG-AST': 'assiut',
  'EG-SHG': 'sohag',
  'EG-KN': 'qena',
  'EG-LX': 'luxor',
  'EG-ASN': 'aswan',
  'EG-BA': 'redsea',
  'EG-WAD': 'newvalley',
  'EG-MT': 'matrouh',
  'EG-SIN': 'northsinai',
  'EG-JS': 'southsinai',
  'EG-DK': 'dakahlia',
  'EG-DT': 'damietta',
  'EG-SHR': 'sharqia',
  'EG-GH': 'gharbia',
  'EG-MNF': 'monufia',
  'EG-BH': 'beheira',
  'EG-KFS': 'kafr'
};

const GENERIC_NAMES = new Set([
  'bakery', 'florist', 'beauty salon', 'salon', 'hairdresser', 'barber',
  'photographer', 'photo studio', 'events venue', 'event venue', 'catering',
  'مخبز', 'فرن', 'حلواني', 'محل زهور', 'كوافير', 'استوديو', 'قاعة', 'قاعة افراح'
]);

const EGYPT_BBOX = 'bbox:22.0,24.7,31.7,36.9';
const CAIRO_GIZA_BBOX = 'bbox:29.85,31.05,30.22,31.55';
const ALEX_BBOX = 'bbox:31.05,29.75,31.35,30.15';
const DELTA_BBOX = 'bbox:30.40,30.70,31.55,31.95';
const UPPER_EG_BBOX = 'bbox:23.95,30.65,27.30,32.95';

const CATEGORY_QUERIES = [
  { serviceKey: 'venue', filter: '["amenity"="events_venue"]', scope: EGYPT_BBOX, limit: 80 },
  { serviceKey: 'venue', filter: '["amenity"="events_centre"]', scope: EGYPT_BBOX, limit: 30 },
  { serviceKey: 'catering', filter: '["craft"="caterer"]', scope: EGYPT_BBOX, limit: 30 },
  { serviceKey: 'decor', filter: '["shop"="florist"]', scope: CAIRO_GIZA_BBOX, limit: 30 },
  { serviceKey: 'decor', filter: '["shop"="florist"]', scope: ALEX_BBOX, limit: 20 },
  { serviceKey: 'photo', filter: '["craft"="photographer"]', scope: CAIRO_GIZA_BBOX, limit: 25 },
  { serviceKey: 'photo', filter: '["shop"="photo_studio"]', scope: EGYPT_BBOX, limit: 40 },
  { serviceKey: 'planner', filter: '["office"="wedding_planner"]', scope: EGYPT_BBOX, limit: 30 },
  { serviceKey: 'supplies', filter: '["shop"="party"]', scope: EGYPT_BBOX, limit: 30 },
  // High-volume retail categories use bounded metro bboxes (Cairo/Giza, Alexandria, Delta, Upper Egypt)
  { serviceKey: 'cakes', filter: '["shop"="bakery"]', scope: CAIRO_GIZA_BBOX, limit: 30 },
  { serviceKey: 'cakes', filter: '["shop"="bakery"]', scope: ALEX_BBOX, limit: 20 },
  { serviceKey: 'cakes', filter: '["shop"="pastry"]', scope: CAIRO_GIZA_BBOX, limit: 25 },
  { serviceKey: 'makeup', filter: '["shop"="beauty"]', scope: CAIRO_GIZA_BBOX, limit: 30 },
  { serviceKey: 'makeup', filter: '["shop"="beauty"]', scope: ALEX_BBOX, limit: 20 },
  { serviceKey: 'hair', filter: '["shop"="hairdresser"]', scope: CAIRO_GIZA_BBOX, limit: 30 },
  { serviceKey: 'hair', filter: '["shop"="hairdresser"]', scope: DELTA_BBOX, limit: 20 },
  { serviceKey: 'venue', filter: '["amenity"="events_venue"]', scope: UPPER_EG_BBOX, limit: 25 }
];

function pointInRing(lon, lat, ring) {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const xi = ring[i][0], yi = ring[i][1];
    const xj = ring[j][0], yj = ring[j][1];
    const intersect = (yi > lat) !== (yj > lat) &&
      lon < ((xj - xi) * (lat - yi)) / ((yj - yi) || 1e-12) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function pointInPolygon(lon, lat, rings) {
  if (!rings || !rings.length || !pointInRing(lon, lat, rings[0])) return false;
  for (let i = 1; i < rings.length; i++) {
    if (pointInRing(lon, lat, rings[i])) return false;
  }
  return true;
}

function pointInGeometry(lon, lat, geometry) {
  if (!geometry) return false;
  if (geometry.type === 'Polygon') return pointInPolygon(lon, lat, geometry.coordinates);
  if (geometry.type === 'MultiPolygon') {
    return geometry.coordinates.some(poly => pointInPolygon(lon, lat, poly));
  }
  return false;
}

function resolveGovernorate(lon, lat, adm1Features) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  for (const feat of adm1Features) {
    if (pointInGeometry(lon, lat, feat.geometry)) {
      const iso = feat.properties && feat.properties.shapeISO;
      return {
        governorateKey: ISO_TO_GOV_KEY[iso] || null,
        iso3166_2: iso || null,
        governorateName: (feat.properties && feat.properties.shapeName) || null
      };
    }
  }
  return null;
}

function extractPublicTags(tags) {
  const allowedKeys = [
    'amenity', 'shop', 'craft', 'office', 'events_venue', 'catering',
    'opening_hours', 'website', 'contact:website', 'addr:city', 'addr:suburb',
    'addr:district', 'addr:street', 'addr:state'
  ];
  const out = {};
  for (const k of allowedKeys) {
    if (tags[k]) out[k] = String(tags[k]);
  }
  return out;
}

function resolveDistrict(tags) {
  const candidate = tags['addr:suburb'] || tags['addr:district'] || tags['addr:neighbourhood'] ||
    tags['addr:city'] || tags['addr:town'] || tags['addr:village'] || tags['addr:street'] || '';
  return String(candidate).trim() || null;
}

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(25000),
    ...options,
    headers: { 'User-Agent': USER_AGENT, ...(options.headers || {}) }
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`HTTP ${res.status} from ${url}: ${body.slice(0, 160)}`);
  }
  return res.json();
}

async function queryOverpassCategory({ serviceKey, filter, scope, limit }) {
  const areaClause = scope === 'egypt' ? 'area["ISO3166-1"="EG"]->.eg;\n' : '';
  const locFilter = scope === 'egypt' ? '(area.eg)' : `(${scope.slice(5)})`;
  const query = `[out:json][timeout:18];
${areaClause}nwr${filter}${locFilter};
out center ${limit};`;
  const data = await fetchJson(OVERPASS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'data=' + encodeURIComponent(query)
  });
  return { serviceKey, elements: data.elements || [] };
}

async function main() {
  const today = new Date().toISOString().slice(0, 10);
  console.log('Fetching geoBoundaries EGY ADM1/ADM2 metadata...');
  const [adm1Meta, adm2Meta] = await Promise.all([
    fetchJson(GEOBOUNDARIES_ADM1_API),
    fetchJson(GEOBOUNDARIES_ADM2_API)
  ]);
  const adm1GeoJson = await fetchJson(adm1Meta.simplifiedGeometryGeoJSON);
  const adm1Features = adm1GeoJson.features || [];

  const seenOsm = new Set();
  const candidates = [];

  for (const spec of CATEGORY_QUERIES) {
    console.log(`Querying OpenStreetMap Overpass for ${spec.serviceKey} (${spec.filter}, ${spec.scope})...`);
    let elements = [];
    const serviceKey = spec.serviceKey;
    try {
      const res = await queryOverpassCategory(spec);
      elements = res.elements;
    } catch (err) {
      console.warn(`  [WARN] Skipped ${spec.serviceKey} (${spec.filter}): ${err.message}`);
      continue;
    }
    for (const el of elements) {
      const osmRef = `${el.type}/${el.id}`;
      if (seenOsm.has(osmRef)) continue;

      const tags = el.tags || {};
      const name = String(tags['name:en'] || tags.name || tags['name:ar'] || '').trim();
      if (!name || GENERIC_NAMES.has(name.toLowerCase())) continue;

      const lat = Number(el.lat !== undefined ? el.lat : el.center && el.center.lat);
      const lon = Number(el.lon !== undefined ? el.lon : el.center && el.center.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lon)) continue;

      seenOsm.add(osmRef);
      const govMatch = resolveGovernorate(lon, lat, adm1Features);
      // Exclude points outside Egypt's ADM1 polygons (since Egypt bbox overlaps neighbors)
      if (!govMatch || !govMatch.governorateKey) continue;
      const district = resolveDistrict(tags);

      const missingForLivePromotion = [
        'packages (verified EGP pricing)',
        'reviews (consented post-booking)',
        'direct partner/listing confirmation'
      ];
      if (!govMatch || !govMatch.governorateKey) missingForLivePromotion.push('governorateKey');
      if (!district) missingForLivePromotion.push('district (no OSM addr:* suburb/city tag)');

      candidates.push({
        candidateId: `osm:${osmRef}`,
        verificationStatus: 'unverified_staging',
        verifiedForLiveSeed: false,
        serviceKey,
        governorateKey: govMatch ? govMatch.governorateKey : null,
        iso3166_2: govMatch ? govMatch.iso3166_2 : null,
        name,
        nameAr: tags['name:ar'] ? String(tags['name:ar']).trim() : null,
        district,
        coordinates: { lat: +lat.toFixed(6), lon: +lon.toFixed(6) },
        osmTags: extractPublicTags(tags),
        packages: [],
        reviews: [],
        missingForLivePromotion,
        provenance: {
          sourceType: 'osm_odbl',
          sourceRef: `https://www.openstreetmap.org/${osmRef}`,
          collectedAt: today,
          consentOrLicense: 'ODbL-1.0 (OpenStreetMap contributors)'
        }
      });
    }
    await new Promise(r => setTimeout(r, 800));
  }

  const byService = {};
  const byGovernorate = {};
  for (const c of candidates) {
    byService[c.serviceKey] = (byService[c.serviceKey] || 0) + 1;
    const gKey = c.governorateKey || 'unresolved';
    byGovernorate[gKey] = (byGovernorate[gKey] || 0) + 1;
  }

  const payload = {
    _warning: 'STAGING ONLY — Unverified open-source candidates gathered from OpenStreetMap (ODbL 1.0) and geoBoundaries. Do NOT copy directly into data/providers.real.json without verified EGP packages, district confirmation, and direct consent/verification.',
    _generatedAt: new Date().toISOString(),
    _sources: [
      {
        name: 'OpenStreetMap via Overpass API',
        endpoint: OVERPASS_ENDPOINT,
        license: 'ODbL-1.0 (OpenStreetMap contributors)',
        attribution: '© OpenStreetMap contributors'
      },
      {
        name: 'geoBoundaries EGY ADM1 (27 Governorates)',
        endpoint: GEOBOUNDARIES_ADM1_API,
        admUnitCount: Number(adm1Meta.admUnitCount),
        license: adm1Meta.boundaryLicense,
        source: adm1Meta['boundarySource-1'] || 'geoBoundaries'
      },
      {
        name: 'geoBoundaries EGY ADM2 (365 Districts)',
        endpoint: GEOBOUNDARIES_ADM2_API,
        admUnitCount: Number(adm2Meta.admUnitCount),
        license: adm2Meta.boundaryLicense,
        source: adm2Meta['boundarySource-1'] || 'geoBoundaries'
      }
    ],
    summary: {
      totalCandidates: candidates.length,
      verifiedForLiveSeed: 0,
      withResolvedGovernorate: candidates.filter(c => Boolean(c.governorateKey)).length,
      withResolvedDistrict: candidates.filter(c => Boolean(c.district)).length,
      byService,
      byGovernorate
    },
    candidates
  };

  const outPath = path.resolve(__dirname, '..', 'data', 'candidates-staging.json');
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2), 'utf8');
  console.log(`Staged ${candidates.length} unverified OSM candidates to ${outPath}`);
  console.log('By service:', byService);
  console.log('Resolved governorate:', payload.summary.withResolvedGovernorate, '| Resolved district:', payload.summary.withResolvedDistrict);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
