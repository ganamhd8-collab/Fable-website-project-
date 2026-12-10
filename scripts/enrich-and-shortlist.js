'use strict';

const fs = require('fs');
const path = require('path');
const { mapsUrl } = require('../govs');

const USER_AGENT = 'FABLE-Capstone-Research/1.0 (egypt-open-data-enrichment)';
const GEOBOUNDARIES_ADM2_API = 'https://www.geoboundaries.org/api/current/gbOpen/EGY/ADM2/';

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

function resolveAdm2(lon, lat, features) {
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  for (const feat of features) {
    if (pointInGeometry(lon, lat, feat.geometry)) {
      const p = feat.properties || {};
      return {
        shapeName: String(p.shapeName || '').trim() || null,
        shapeID: String(p.shapeID || '').trim() || null
      };
    }
  }
  return null;
}

async function fetchJson(url) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(30000),
    headers: { 'User-Agent': USER_AGENT }
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${url}`);
  return res.json();
}

function scoreCandidateClarity(c) {
  let score = 0;
  const tags = c.osmTags || {};
  const name = String(c.name || '').trim();

  if (c.governorateKey) score += 20;
  if (c.district) score += 20;
  if (c.districtSource === 'osm_addr') score += 8;
  if (tags.website || tags['contact:website']) score += 18;
  if (tags.opening_hours) score += 10;
  if (c.nameAr && name !== c.nameAr) score += 12; // bilingual name
  if (name.length >= 6 && name.length <= 45) score += 10;
  if (/[A-Za-z]/.test(name)) score += 6; // clean readable Latin/bilingual display name
  if (tags['addr:street'] || tags['addr:suburb'] || tags['addr:city']) score += 8;
  if (/^\d+$/.test(name) || name.length < 4) score -= 25;

  return score;
}

function pickTopShortlist(candidates, targetCount = 20) {
  const quotas = {
    catering: 1,
    venue: 6,
    decor: 5,
    cakes: 4,
    hair: 4
  };

  const byService = {};
  for (const c of candidates) {
    if (!c.governorateKey || !c.district) continue;
    (byService[c.serviceKey] = byService[c.serviceKey] || []).push(c);
  }

  for (const list of Object.values(byService)) {
    list.sort((a, b) => scoreCandidateClarity(b) - scoreCandidateClarity(a) || a.name.localeCompare(b.name));
  }

  const picked = [];
  const pickedIds = new Set();

  for (const [serviceKey, quota] of Object.entries(quotas)) {
    const pool = byService[serviceKey] || [];
    const seenGovsInCat = new Set();

    // First pass: prefer distinct governorates within each category for geographic diversity
    for (const c of pool) {
      if (picked.filter(x => x.serviceKey === serviceKey).length >= quota) break;
      if (pickedIds.has(c.candidateId)) continue;
      if (!seenGovsInCat.has(c.governorateKey)) {
        seenGovsInCat.add(c.governorateKey);
        picked.push(c);
        pickedIds.add(c.candidateId);
      }
    }

    // Second pass: fill remaining category quota with highest-clarity candidates
    for (const c of pool) {
      if (picked.filter(x => x.serviceKey === serviceKey).length >= quota) break;
      if (pickedIds.has(c.candidateId)) continue;
      picked.push(c);
      pickedIds.add(c.candidateId);
    }
  }

  // Fallback fill if any category had fewer than its quota
  if (picked.length < targetCount) {
    const rest = candidates
      .filter(c => c.governorateKey && c.district && !pickedIds.has(c.candidateId))
      .sort((a, b) => scoreCandidateClarity(b) - scoreCandidateClarity(a));
    for (const c of rest) {
      if (picked.length >= targetCount) break;
      picked.push(c);
      pickedIds.add(c.candidateId);
    }
  }

  return picked.slice(0, targetCount);
}

async function main() {
  const rootDir = path.resolve(__dirname, '..');
  const stagingPath = path.join(rootDir, 'data', 'candidates-staging.json');
  const shortlistPath = path.join(rootDir, 'data', 'shortlist-for-approval.json');

  const staging = JSON.parse(fs.readFileSync(stagingPath, 'utf8'));
  const candidates = staging.candidates || [];

  console.log('Fetching geoBoundaries EGY ADM2 polygons...');
  const adm2Meta = await fetchJson(GEOBOUNDARIES_ADM2_API);
  const adm2Simplified = await fetchJson(adm2Meta.simplifiedGeometryGeoJSON);
  const simplifiedFeatures = adm2Simplified.features || [];

  let fullFeatures = null;
  let enrichedFromAdm2 = 0;
  let keptFromOsm = 0;
  let unresolved = 0;

  for (const c of candidates) {
    const lon = c.coordinates && Number(c.coordinates.lon);
    const lat = c.coordinates && Number(c.coordinates.lat);
    let adm2 = resolveAdm2(lon, lat, simplifiedFeatures);

    // If simplified polygon missed (e.g. coastal/border point), try full-resolution ADM2 once
    if (!adm2 && !c.district) {
      if (!fullFeatures) {
        console.log('Fetching full-resolution ADM2 GeoJSON for edge-case coordinates...');
        const fullGj = await fetchJson(adm2Meta.gjDownloadURL);
        fullFeatures = fullGj.features || [];
      }
      adm2 = resolveAdm2(lon, lat, fullFeatures);
    }

    if (c.district && c.districtSource !== 'geoboundaries_adm2') {
      c.districtSource = 'osm_addr';
      if (adm2 && adm2.shapeName) {
        c.adm2District = adm2.shapeName;
        c.adm2ShapeID = adm2.shapeID;
      }
      keptFromOsm += 1;
    } else if (adm2 && adm2.shapeName) {
      c.district = adm2.shapeName;
      c.districtSource = 'geoboundaries_adm2';
      c.adm2District = adm2.shapeName;
      c.adm2ShapeID = adm2.shapeID;
      enrichedFromAdm2 += 1;
    } else {
      c.districtSource = 'unresolved';
      unresolved += 1;
    }

    if (c.district && Array.isArray(c.missingForLivePromotion)) {
      c.missingForLivePromotion = c.missingForLivePromotion.filter(
        item => !String(item).startsWith('district ')
      );
    }
  }

  staging._enrichedAt = new Date().toISOString();
  staging.summary.withResolvedDistrict = candidates.filter(c => Boolean(c.district)).length;
  staging.summary.byDistrictSource = {
    osm_addr: keptFromOsm,
    geoboundaries_adm2: enrichedFromAdm2,
    unresolved
  };

  fs.writeFileSync(stagingPath, JSON.stringify(staging, null, 2), 'utf8');
  console.log(
    `Enriched ${stagingPath}: resolved districts = ${staging.summary.withResolvedDistrict}/${candidates.length} ` +
    `(osm_addr: ${keptFromOsm}, geoboundaries_adm2: ${enrichedFromAdm2}, unresolved: ${unresolved})`
  );

  // Build top-20 shortlist for manual pricing & consent approval
  const shortlistItems = pickTopShortlist(candidates, 20).map((c, idx) => {
    const tags = c.osmTags || {};
    const license = c.districtSource === 'geoboundaries_adm2'
      ? 'ODbL-1.0 (OpenStreetMap contributors); ADM2 district via geoBoundaries (CC BY 3.0 IGO)'
      : 'ODbL-1.0 (OpenStreetMap contributors)';

    return {
      shortlistRank: idx + 1,
      candidateId: c.candidateId,
      approvalStatus: 'pending_pricing_and_consent',
      serviceKey: c.serviceKey,
      governorateKey: c.governorateKey,
      district: c.district,
      districtSource: c.districtSource,
      name: c.name,
      nameAr: c.nameAr || null,
      maps: mapsUrl(c.name, c.district, c.governorateKey),
      osmUrl: c.provenance && c.provenance.sourceRef,
      coordinates: c.coordinates,
      website: tags.website || tags['contact:website'] || null,
      openingHours: tags.opening_hours || null,
      osmTags: tags,
      capacity: null,
      packages: [
        { label: '', price: null }
      ],
      provenance: {
        sourceType: 'osm_odbl',
        sourceRef: c.provenance && c.provenance.sourceRef,
        collectedAt: c.provenance && c.provenance.collectedAt,
        consentOrLicense: license
      },
      missingBeforePromotion: [
        'packages (fill verified EGP package label and numeric price)',
        'direct partner/listing confirmation'
      ]
    };
  });

  const shortlistByService = {};
  const shortlistByGov = {};
  for (const item of shortlistItems) {
    shortlistByService[item.serviceKey] = (shortlistByService[item.serviceKey] || 0) + 1;
    shortlistByGov[item.governorateKey] = (shortlistByGov[item.governorateKey] || 0) + 1;
  }

  const shortlistPayload = {
    _instructions: 'REVIEW SHORTLIST — Top 20 clearest real open-data candidates across categories and governorates. No prices or reviews have been fabricated. To promote an entry into data/providers.real.json: (1) confirm the business details & consent, (2) fill verified EGP package labels and numeric prices in packages[], (3) optionally set capacity/photos, and (4) run `npm run audit-data` before `npm run seed`.',
    _generatedAt: new Date().toISOString(),
    _license: 'POI records © OpenStreetMap contributors (ODbL 1.0); ADM1 boundaries via geoBoundaries (ODbL 1.0); ADM2 district enrichment via geoBoundaries (CC BY 3.0 IGO).',
    summary: {
      totalShortlisted: shortlistItems.length,
      approvedCount: 0,
      pendingPricingCount: shortlistItems.length,
      byService: shortlistByService,
      byGovernorate: shortlistByGov
    },
    shortlist: shortlistItems
  };

  fs.writeFileSync(shortlistPath, JSON.stringify(shortlistPayload, null, 2), 'utf8');
  console.log(`Generated ${shortlistPath} with ${shortlistItems.length} candidates.`);
  console.log('Shortlist by service:', shortlistByService);
  console.log('Shortlist by governorate:', shortlistByGov);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
