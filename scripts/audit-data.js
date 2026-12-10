'use strict';

const fs = require('fs');
const path = require('path');
const {
  VALID_SERVICE_KEYS,
  VALID_GOV_KEYS,
  PROVENANCE_FIELDS,
  ALLOWED_PROVIDER_SOURCE_TYPES,
  ALLOWED_REVIEW_SOURCE_TYPES,
  isValidIsoDate
} = require('../catalog');

function isPlaceholder(value) {
  const str = String(value || '').trim();
  return !str || str.includes('REPLACE_WITH_');
}

function readDatasetFile(filePath, arrayKey) {
  if (!fs.existsSync(filePath)) {
    return { exists: false, parseError: `Missing file: ${path.basename(filePath)}`, items: [] };
  }
  try {
    const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    if (!parsed || !Array.isArray(parsed[arrayKey])) {
      return {
        exists: true,
        parseError: `Expected top-level "${arrayKey}" array in ${path.basename(filePath)}`,
        items: []
      };
    }
    return { exists: true, parseError: null, items: parsed[arrayKey] };
  } catch (err) {
    return { exists: true, parseError: `Invalid JSON in ${path.basename(filePath)}: ${err.message}`, items: [] };
  }
}

function checkProvenance(entry, allowedTypes) {
  const missing = [];
  const invalid = [];

  for (const field of PROVENANCE_FIELDS) {
    const raw = entry ? entry[field] : undefined;
    if (raw === undefined || raw === null || String(raw).trim() === '') {
      missing.push(field);
    } else if (isPlaceholder(raw)) {
      invalid.push(`${field} contains placeholder text`);
    }
  }

  if (entry && entry.sourceType && !allowedTypes.has(String(entry.sourceType).trim())) {
    invalid.push(`sourceType "${entry.sourceType}" (expected one of: ${[...allowedTypes].join(', ')})`);
  }
  if (entry && entry.collectedAt && !isValidIsoDate(entry.collectedAt)) {
    invalid.push(`collectedAt "${entry.collectedAt}" (expected YYYY-MM-DD)`);
  }

  return { missing, invalid };
}

function auditProvider(entry, idx, seenPids) {
  const missing = [];
  const invalid = [];
  const warnings = [];

  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return { pid: null, missing: ['object entry'], invalid: [], warnings: [] };
  }

  const pid = Number.isInteger(entry.pid) ? entry.pid : idx;
  if (entry.pid !== undefined && !Number.isInteger(entry.pid)) {
    invalid.push(`pid "${entry.pid}" must be an integer`);
  } else if (seenPids.has(pid)) {
    invalid.push(`duplicate pid ${pid}`);
  } else {
    seenPids.add(pid);
  }

  const serviceKey = String(entry.serviceKey || entry.service || '').trim();
  const governorateKey = String(entry.governorateKey || entry.gov || '').trim();
  const name = String(entry.name || '').trim();
  const district = String(entry.district || entry.area || '').trim();

  if (!serviceKey) missing.push('serviceKey');
  else if (!VALID_SERVICE_KEYS.has(serviceKey)) invalid.push(`serviceKey "${serviceKey}"`);

  if (!governorateKey) missing.push('governorateKey');
  else if (!VALID_GOV_KEYS.has(governorateKey)) invalid.push(`governorateKey "${governorateKey}"`);

  if (!name) missing.push('name');
  else if (isPlaceholder(name)) invalid.push('name contains placeholder text');

  if (!district) missing.push('district');
  else if (isPlaceholder(district)) invalid.push('district contains placeholder text');

  if (!Array.isArray(entry.packages) || entry.packages.length === 0) {
    missing.push('packages');
  } else {
    entry.packages.forEach((pk, pIdx) => {
      const label = String((pk && pk.label) || '').trim();
      const price = Number(pk && pk.price);
      if (!label) missing.push(`packages[${pIdx}].label`);
      if (!Number.isFinite(price) || price < 0) invalid.push(`packages[${pIdx}].price`);
    });
  }

  const prov = checkProvenance(entry, ALLOWED_PROVIDER_SOURCE_TYPES);
  missing.push(...prov.missing);
  invalid.push(...prov.invalid);

  if (!entry.maps) warnings.push('maps (will auto-generate Google Maps search URL)');
  if (!Number.isFinite(Number(entry.capacity)) || Number(entry.capacity) <= 0) {
    warnings.push('capacity (defaults to 100)');
  }
  if (!Array.isArray(entry.photos) || entry.photos.length === 0) {
    warnings.push('photos (defaults to category stock photos)');
  }

  return { pid, missing, invalid, warnings };
}

function auditReview(entry, idx, knownPids) {
  const missing = [];
  const invalid = [];

  if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
    return { pid: null, missing: ['object entry'], invalid: [], warnings: [] };
  }

  const pid = Number(entry.pid);
  if (entry.pid === undefined || entry.pid === null || entry.pid === '') {
    missing.push('pid');
  } else if (!Number.isInteger(pid) || !knownPids.has(pid)) {
    invalid.push(`pid "${entry.pid}" does not match any provider in data/providers.real.json`);
  }

  const author = String(entry.author || '').trim();
  const text = String(entry.text || '').trim();
  const rating = Number(entry.rating);

  if (!author) missing.push('author');
  else if (isPlaceholder(author)) invalid.push('author contains placeholder text');

  if (!text) missing.push('text');
  else if (isPlaceholder(text)) invalid.push('text contains placeholder text');

  if (entry.rating === undefined || entry.rating === null || entry.rating === '') {
    missing.push('rating');
  } else if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
    invalid.push(`rating "${entry.rating}" (must be 1..5)`);
  }

  const prov = checkProvenance(entry, ALLOWED_REVIEW_SOURCE_TYPES);
  missing.push(...prov.missing);
  invalid.push(...prov.invalid);

  return { pid: Number.isInteger(pid) ? pid : null, missing, invalid, warnings: [] };
}

/**
 * Summarize unverified open-source candidates in data/candidates-staging.json
 * without treating missing pricing/confirmation as an error on live datasets.
 */
function auditStagingCandidates(baseDir) {
  const stagingPath = path.join(baseDir, 'data', 'candidates-staging.json');
  const file = readDatasetFile(stagingPath, 'candidates');
  if (!file.exists) return null;
  if (file.parseError) {
    return { exists: true, parseError: file.parseError, total: 0, byService: {} };
  }
  const items = file.items;
  const byService = {};
  let withGovernorate = 0;
  let withDistrict = 0;
  let missingPricing = 0;
  items.forEach(c => {
    const svc = (c && c.serviceKey) || 'unknown';
    byService[svc] = (byService[svc] || 0) + 1;
    if (c && c.governorateKey) withGovernorate += 1;
    if (c && c.district) withDistrict += 1;
    if (!c || !Array.isArray(c.packages) || c.packages.length === 0) missingPricing += 1;
  });
  return {
    exists: true,
    parseError: null,
    total: items.length,
    withGovernorate,
    withDistrict,
    missingPricing,
    byService
  };
}

/**
 * Audit data/providers.real.json and data/reviews.real.json for schema and
 * provenance completeness without modifying files or connecting to MongoDB.
 */
function auditRealDataset(baseDir = path.resolve(__dirname, '..')) {
  const providersFile = readDatasetFile(path.join(baseDir, 'data', 'providers.real.json'), 'providers');
  const reviewsFile = readDatasetFile(path.join(baseDir, 'data', 'reviews.real.json'), 'reviews');
  const staging = auditStagingCandidates(baseDir);

  const seenPids = new Set();
  const providerIssues = [];
  const providerWarnings = [];
  let verifiedProviders = 0;
  let preliminaryProviders = 0;

  if (providersFile.parseError) {
    providerIssues.push({ index: null, pid: null, missing: [], invalid: [providersFile.parseError] });
  } else {
    providersFile.items.forEach((entry, idx) => {
      const res = auditProvider(entry, idx, seenPids);
      if (res.missing.length || res.invalid.length) {
        providerIssues.push({ index: idx, pid: res.pid, missing: res.missing, invalid: res.invalid });
      } else {
        verifiedProviders += 1;
        if (String(entry.sourceType).trim() === 'preliminary_benchmark') {
          preliminaryProviders += 1;
        }
      }
      if (res.warnings.length) {
        providerWarnings.push({ index: idx, pid: res.pid, warnings: res.warnings });
      }
    });
  }

  const reviewIssues = [];
  let verifiedReviews = 0;
  let preliminaryReviews = 0;

  if (reviewsFile.parseError) {
    reviewIssues.push({ index: null, pid: null, missing: [], invalid: [reviewsFile.parseError] });
  } else {
    reviewsFile.items.forEach((entry, idx) => {
      const res = auditReview(entry, idx, seenPids);
      if (res.missing.length || res.invalid.length) {
        reviewIssues.push({ index: idx, pid: res.pid, missing: res.missing, invalid: res.invalid });
      } else {
        verifiedReviews += 1;
        if (String(entry.sourceType).trim() === 'preliminary_sample') {
          preliminaryReviews += 1;
        }
      }
    });
  }

  const syntheticForced = process.env.USE_SYNTHETIC_SEED === '1';
  const totalProviders = providersFile.items.length;
  const totalReviews = reviewsFile.items.length;
  const activeMode = syntheticForced || totalProviders === 0 ? 'synthetic' : 'real';
  const hasErrors = providerIssues.length > 0 || reviewIssues.length > 0;

  return {
    syntheticForced,
    activeMode,
    hasErrors,
    providers: {
      total: totalProviders,
      verified: verifiedProviders,
      preliminary: preliminaryProviders,
      invalid: providerIssues.length,
      issues: providerIssues,
      warnings: providerWarnings
    },
    reviews: {
      total: totalReviews,
      verified: verifiedReviews,
      preliminary: preliminaryReviews,
      invalid: reviewIssues.length,
      issues: reviewIssues
    },
    staging
  };
}

function formatAuditReport(report) {
  const providerNote = report.providers.preliminary > 0
    ? ` (${report.providers.verified - report.providers.preliminary} open-data/partner + ${report.providers.preliminary} preliminary_benchmark pending partner onboarding)`
    : '';
  const reviewNote = report.reviews.preliminary > 0
    ? ` (${report.reviews.preliminary} preliminary_sample pending consented reviews)`
    : '';
  const lines = [
    'FABLE Real Dataset Audit',
    `- Verified real providers loaded: ${report.providers.verified}/${report.providers.total}${providerNote}`,
    `- Verified real reviews loaded:   ${report.reviews.verified}/${report.reviews.total}${reviewNote}`,
    `- Active catalog/seed mode:       ${report.activeMode}` +
      (report.syntheticForced ? ' (USE_SYNTHETIC_SEED=1)' : report.providers.total === 0 ? ' (fallback: real dataset empty)' : '')
  ];

  if (report.staging) {
    if (report.staging.parseError) {
      lines.push(`- Staged candidates (data/candidates-staging.json): [WARN] ${report.staging.parseError}`);
    } else {
      const svcSummary = Object.entries(report.staging.byService)
        .map(([k, v]) => `${k}:${v}`)
        .join(', ');
      lines.push(
        `- Unverified staged candidates:   ${report.staging.total} in data/candidates-staging.json ` +
        `(gov resolved: ${report.staging.withGovernorate}, district resolved: ${report.staging.withDistrict}, ` +
        `awaiting EGP pricing/confirmation: ${report.staging.missingPricing})`
      );
      if (svcSummary) lines.push(`  By service: ${svcSummary}`);
    }
  }

  const appendIssues = (label, issues) => {
    issues.forEach(item => {
      const loc = item.index === null ? label : `${label}[${item.index}]` + (item.pid !== null ? ` (pid ${item.pid})` : '');
      const parts = [];
      if (item.missing.length) parts.push(`missing: ${item.missing.join(', ')}`);
      if (item.invalid.length) parts.push(`invalid: ${item.invalid.join('; ')}`);
      lines.push(`  [ERROR] ${loc} -> ${parts.join(' | ')}`);
    });
  };

  if (report.providers.issues.length || report.reviews.issues.length) {
    lines.push('- Validation errors:');
    appendIssues('providers', report.providers.issues);
    appendIssues('reviews', report.reviews.issues);
  }

  if (report.providers.warnings.length) {
    lines.push('- Optional field notices:');
    report.providers.warnings.forEach(w => {
      lines.push(`  [WARN] providers[${w.index}] (pid ${w.pid}) -> ${w.warnings.join(', ')}`);
    });
  }

  return lines.join('\n');
}

if (require.main === module) {
  const args = new Set(process.argv.slice(2));
  const report = auditRealDataset();
  if (args.has('--json')) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatAuditReport(report));
  }
  const missingRequiredReal = args.has('--require-real') && report.providers.verified === 0;
  if (report.hasErrors || missingRequiredReal) {
    process.exitCode = 1;
  }
}

module.exports = { auditRealDataset, formatAuditReport };
