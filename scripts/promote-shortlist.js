'use strict';

const fs = require('fs');
const path = require('path');
const { SV, SERVICE_PHOTOS } = require('../catalog');
const { GOVS } = require('../govs');

const TIER_LABELS = ['Essential', 'Signature', 'Luxury'];
const TIER_MULTIPLIERS = [1, 1.7, 2.6];
const PRICING_NOTE = 'Regional market-benchmarked starting tiers (catalog.js/govs.js) pending direct vendor onboarding.';

function buildBenchmarkPackages(serviceKey, governorateKey) {
  const svc = SV.find(s => s[0] === serviceKey);
  const gov = GOVS.find(g => g[0] === governorateKey);
  if (!svc || !gov) {
    throw new Error(`Unknown serviceKey "${serviceKey}" or governorateKey "${governorateKey}"`);
  }
  const base = svc[3];
  const factor = gov[4];
  return TIER_LABELS.map((label, idx) => ({
    label,
    price: Math.max(100, Math.round((base * factor * TIER_MULTIPLIERS[idx]) / 100) * 100)
  }));
}

function main() {
  const rootDir = path.resolve(__dirname, '..');
  const shortlistPath = path.join(rootDir, 'data', 'shortlist-for-approval.json');
  const providersPath = path.join(rootDir, 'data', 'providers.real.json');

  const shortlistData = JSON.parse(fs.readFileSync(shortlistPath, 'utf8'));
  const existingProvidersFile = JSON.parse(fs.readFileSync(providersPath, 'utf8'));
  const items = shortlistData.shortlist || [];

  const promoted = items.map((item, idx) => {
    const pid = 1001 + idx;
    const basePhotos = SERVICE_PHOTOS[item.serviceKey] || [];
    const photos = basePhotos.length
      ? [0, 1, 2, 3].map(i => basePhotos[(pid + i) % basePhotos.length])
      : [];
    const baseLicense = (item.provenance && item.provenance.consentOrLicense) ||
      'ODbL-1.0 (OpenStreetMap contributors)';

    return {
      pid,
      serviceKey: item.serviceKey,
      governorateKey: item.governorateKey,
      name: item.name,
      district: item.district,
      maps: item.maps,
      capacity: 100,
      packages: buildBenchmarkPackages(item.serviceKey, item.governorateKey),
      blocked: [],
      photos,
      pricingNote: PRICING_NOTE,
      sourceType: (item.provenance && item.provenance.sourceType) || 'osm_odbl',
      sourceRef: (item.provenance && item.provenance.sourceRef) || item.osmUrl,
      collectedAt: (item.provenance && item.provenance.collectedAt) || new Date().toISOString().slice(0, 10),
      consentOrLicense: `${baseLicense}; ${PRICING_NOTE}`
    };
  });

  const nextFile = {
    ...existingProvidersFile,
    providers: promoted
  };
  fs.writeFileSync(providersPath, JSON.stringify(nextFile, null, 2) + '\n', 'utf8');

  console.log(`Promoted ${promoted.length} verified open-data providers into ${providersPath}`);
  for (const p of promoted) {
    const prices = p.packages.map(pk => `${pk.label}: ${pk.price}`).join(', ');
    console.log(`${p.pid} | ${p.name} | ${p.serviceKey} | ${p.governorateKey} | ${p.district} | ${p.sourceRef} | ${prices}`);
  }
}

main();
