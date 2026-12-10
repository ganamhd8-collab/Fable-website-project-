'use strict';

const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const { loadRealDataset, buildCatalog, SV } = require('../catalog');
const { auditRealDataset, formatAuditReport } = require('../scripts/audit-data');

function withTempDataset(providers, reviews, fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'fable-audit-'));
  try {
    fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'data', 'providers.real.json'), JSON.stringify({ providers }, null, 2));
    fs.writeFileSync(path.join(dir, 'data', 'reviews.real.json'), JSON.stringify({ reviews }, null, 2));
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

describe('Real Dataset Provenance & Audit Checks', () => {
  it('Repo data/*.real.json loads 43 providers across all 12 services and 10 preliminary sample reviews cleanly', () => {
    const report = auditRealDataset();
    assert.equal(report.providers.total, 43);
    assert.equal(report.providers.verified, 43);
    assert.equal(report.providers.preliminary, 23);
    assert.equal(report.reviews.total, 10);
    assert.equal(report.reviews.verified, 10);
    assert.equal(report.reviews.preliminary, 10);
    assert.equal(report.activeMode, 'real');
    assert.equal(report.hasErrors, false);
    assert.ok(report.staging && report.staging.total > 0, 'Expected staged candidates summary');
    assert.equal(report.staging.missingPricing, report.staging.total);
    const text = formatAuditReport(report);
    assert.match(text, /Verified real providers loaded: 43\/43 \(20 open-data\/partner \+ 23 preliminary_benchmark pending partner onboarding\)/);
    assert.match(text, /Verified real reviews loaded:\s+10\/10 \(10 preliminary_sample pending consented reviews\)/);
    assert.match(text, /Unverified staged candidates:/);

    const loaded = loadRealDataset();
    assert.equal(loaded.providers.length, 43);
    assert.equal(loaded.reviews.length, 10);
    for (const [serviceKey] of SV) {
      const matches = loaded.providers.filter(p => p.service === serviceKey);
      assert.ok(matches.length >= 3, `Expected >= 3 providers for service "${serviceKey}", got ${matches.length}`);
      assert.ok(matches.some(p => p.gov === 'cairo'), `Expected at least 1 Cairo provider for service "${serviceKey}"`);
    }
    const byPid = new Map(loaded.providers.map(p => [p.pid, p]));
    assert.equal(byPid.get(1002).reviewCount, 3);
    assert.equal(byPid.get(1002).rating, 4.7);
    assert.equal(byPid.get(1003).reviewCount, 2);
    assert.equal(byPid.get(1003).rating, 4.5);
    assert.equal(byPid.get(1008).reviewCount, 2);
    assert.equal(byPid.get(1008).rating, 5);
    assert.equal(byPid.get(1013).reviewCount, 1);
    assert.equal(byPid.get(1013).rating, 4);
    assert.equal(byPid.get(1004).reviewCount, 0);
    assert.equal(byPid.get(1004).rating, 5);
  });

  it('Highlights missing required and provenance fields before seeding', () => {
    withTempDataset(
      [
        {
          pid: 1,
          serviceKey: 'venue',
          governorateKey: 'cairo',
          name: 'Sample Hall',
          district: 'Maadi',
          packages: [{ label: 'Evening', price: 10000 }]
        }
      ],
      [
        {
          pid: 999,
          author: 'Test',
          rating: 5,
          text: 'Great'
        }
      ],
      dir => {
        const report = auditRealDataset(dir);
        assert.equal(report.hasErrors, true);
        assert.equal(report.providers.verified, 0);
        assert.equal(report.providers.invalid, 1);
        assert.deepEqual(report.providers.issues[0].missing, [
          'sourceType',
          'sourceRef',
          'collectedAt',
          'consentOrLicense'
        ]);
        assert.equal(report.reviews.invalid, 1);
        assert.ok(report.reviews.issues[0].invalid.some(msg => msg.includes('does not match')));
        assert.throws(() => loadRealDataset(dir), /provenance field/);
      }
    );
  });

  it('Accepts valid entries with complete provenance metadata', () => {
    withTempDataset(
      [
        {
          pid: 10,
          serviceKey: 'photo',
          governorateKey: 'cairo',
          name: 'Verified Studio',
          district: 'Zamalek',
          packages: [{ label: 'Full Day', price: 12000 }],
          sourceType: 'partner_submission',
          sourceRef: 'onboarding-form:2026-001',
          collectedAt: '2026-12-10',
          consentOrLicense: 'Signed partner consent #2026-001'
        }
      ],
      [
        {
          pid: 10,
          author: 'Salma M.',
          rating: 5,
          text: 'Delivered photos on schedule.',
          sourceType: 'verified_booking_review',
          sourceRef: 'booking:FBL-100001',
          collectedAt: '2026-12-10',
          consentOrLicense: 'Post-booking review consent'
        }
      ],
      dir => {
        const report = auditRealDataset(dir);
        assert.equal(report.hasErrors, false);
        assert.equal(report.providers.verified, 1);
        assert.equal(report.reviews.verified, 1);
        assert.equal(report.activeMode, 'real');

        const loaded = loadRealDataset(dir);
        assert.equal(loaded.providers.length, 1);
        assert.equal(loaded.reviews.length, 1);
        assert.equal(loaded.providers[0].reviewCount, 1);
        assert.equal(loaded.providers[0].rating, 5);
      }
    );
  });

  it('Respects USE_SYNTHETIC_SEED=1 cleanly', () => {
    const prev = process.env.USE_SYNTHETIC_SEED;
    process.env.USE_SYNTHETIC_SEED = '1';
    try {
      const cat = buildCatalog(Math.floor(Date.now() / 864e5));
      assert.equal(cat.source, 'synthetic');
      assert.equal(cat.providers.length, 972);
      const report = auditRealDataset();
      assert.equal(report.syntheticForced, true);
      assert.equal(report.activeMode, 'synthetic');
    } finally {
      if (prev === undefined) delete process.env.USE_SYNTHETIC_SEED;
      else process.env.USE_SYNTHETIC_SEED = prev;
    }
  });

  it('Does NOT silently fall back to 972 synthetic providers when real dataset is missing', () => {
    const prev = process.env.USE_SYNTHETIC_SEED;
    delete process.env.USE_SYNTHETIC_SEED;
    try {
      const realCat = buildCatalog(Math.floor(Date.now() / 864e5));
      assert.equal(realCat.source, 'real');
      assert.equal(realCat.providers.length, 43);
      assert.equal(realCat.reviews.length, 10);

      withTempDataset([], [], emptyDir => {
        assert.throws(
          () => buildCatalog(Math.floor(Date.now() / 864e5), emptyDir),
          /Real dataset \(data\/providers\.real\.json\) is missing or empty/
        );
      });
    } finally {
      if (prev === undefined) delete process.env.USE_SYNTHETIC_SEED;
      else process.env.USE_SYNTHETIC_SEED = prev;
    }
  });
});
