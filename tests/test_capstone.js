'use strict';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on('error', reject);
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(() => resolve(port));
    });
  });
}

async function waitForServer(baseUrl, timeoutMs = 10000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${baseUrl}/api/v1/health`);
      if (res.ok) return;
    } catch {
      // Server still starting
    }
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error(`Server at ${baseUrl} did not become ready within ${timeoutMs}ms`);
}

function futureDate(daysAhead = 45) {
  const d = new Date(Date.now() + daysAhead * 86400000);
  return d.toISOString().slice(0, 10);
}

describe('FABLE Capstone API, RBAC, Booking & Static Assets Suite', () => {
  let serverProc;
  let baseUrl;
  let adminToken;
  let providerToken;
  let userToken;
  let createdBookingRef;
  let testProviderId;
  const bookingDate = futureDate(150);

  async function apiFetch(urlPath, { method = 'GET', token, body } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${baseUrl}${urlPath}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let json = null;
    try {
      json = JSON.parse(text);
    } catch {
      // Non-JSON response (e.g. HTML, JS, PNG)
    }
    return { status: res.status, headers: res.headers, json, text };
  }

  before(async () => {
    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;
    serverProc = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port), NO_DB: '1', USE_SYNTHETIC_SEED: '1', RATE_LIMIT_MAX: '500' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    await waitForServer(baseUrl);
  });

  after(async () => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill('SIGTERM');
      await new Promise(resolve => {
        const timer = setTimeout(resolve, 2000);
        serverProc.once('exit', () => {
          clearTimeout(timer);
          resolve();
        });
      });
    }
  });

  // ---- 1. Health & Security Headers ----

  it('GET /api/health returns 200 with status ok', async () => {
    const res = await apiFetch('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'ok');
    assert.equal(res.json.service, 'FABLE');
    assert.equal(typeof res.json.uptime, 'number');
    assert.ok(res.json.timestamp);
  });

  it('GET /api/v1/health returns 200 with in-memory mode', async () => {
    const res = await apiFetch('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.json.status, 'ok');
    assert.equal(res.json.service, 'FABLE');
    assert.equal(res.json.mode, 'in-memory');
  });

  it('Responses include OWASP security headers and rate-limit headers', async () => {
    const res = await apiFetch('/api/v1/health');
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('x-frame-options'), 'DENY');
    assert.ok(res.headers.get('referrer-policy'));
    assert.ok(res.headers.get('x-ratelimit-limit'));
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  // ---- 2. Catalog & Providers ----

  it('GET /api/v1/catalog returns 27 governorates, 6 events, 12 services, 972 providers, and reviews', async () => {
    const res = await apiFetch('/api/v1/catalog');
    assert.equal(res.status, 200);
    assert.equal(res.json.governorates.length, 27);
    assert.equal(res.json.events.length, 6);
    assert.equal(res.json.services.length, 12);
    assert.equal(res.json.providers.length, 972);
    const totalReviews = res.json.providers.reduce((sum, p) => sum + (p.reviews ? p.reviews.length : 0), 0);
    assert.ok(totalReviews >= 2916, `Expected >= 2916 reviews, got ${totalReviews}`);
    // Pick a venue provider in cairo with high capacity for booking tests
    const venue = res.json.providers.find(p => p.s === 'venue' && p.gov === 'cairo' && p.cap >= 200);
    assert.ok(venue, 'Expected at least one Cairo venue with capacity >= 200');
    testProviderId = venue.id;
  });

  it('GET /api/v1/providers returns default pagination metadata', async () => {
    const res = await apiFetch('/api/v1/providers');
    assert.equal(res.status, 200);
    assert.equal(res.json.total, 972);
    assert.equal(res.json.page, 1);
    assert.equal(res.json.limit, 12);
    assert.equal(res.json.pages, 81);
    assert.equal(res.json.items.length, 12);
  });

  it('GET /api/v1/providers filters by service and gov', async () => {
    const res = await apiFetch('/api/v1/providers?service=venue&gov=cairo&page=1&limit=5');
    assert.equal(res.status, 200);
    assert.ok(res.json.total > 0);
    assert.ok(res.json.items.length > 0 && res.json.items.length <= 5);
    for (const p of res.json.items) {
      assert.equal(p.service, 'venue');
      assert.equal(p.gov, 'cairo');
    }
  });

  it('GET /api/v1/providers supports search query (q) and price sorting (lo / hi)', async () => {
    const lo = await apiFetch('/api/v1/providers?service=photo&sort=lo&page=1&limit=10');
    assert.equal(lo.status, 200);
    assert.ok(lo.json.items.length >= 2);
    for (let i = 1; i < lo.json.items.length; i++) {
      const prevPrice = lo.json.items[i - 1].packages[0].price;
      const currPrice = lo.json.items[i].packages[0].price;
      assert.ok(prevPrice <= currPrice, `Expected ascending price: ${prevPrice} <= ${currPrice}`);
    }

    const hi = await apiFetch('/api/v1/providers?service=photo&sort=hi&page=1&limit=10');
    assert.equal(hi.status, 200);
    for (let i = 1; i < hi.json.items.length; i++) {
      const prevPrice = hi.json.items[i - 1].packages[0].price;
      const currPrice = hi.json.items[i].packages[0].price;
      assert.ok(prevPrice >= currPrice, `Expected descending price: ${prevPrice} >= ${currPrice}`);
    }

    const sampleName = lo.json.items[0].name.split(' ')[0];
    const search = await apiFetch(`/api/v1/providers?q=${encodeURIComponent(sampleName)}`);
    assert.equal(search.status, 200);
    assert.ok(search.json.total >= 1);
  });

  it('GET /api/v1/providers/:id returns provider details and reviews for valid ID', async () => {
    const res = await apiFetch(`/api/v1/providers/${testProviderId}`);
    assert.equal(res.status, 200);
    assert.equal(res.json.pid, testProviderId);
    assert.ok(Array.isArray(res.json.packages));
    assert.ok(Array.isArray(res.json.reviews));
  });

  it('GET /api/v1/providers/:id returns 404 for nonexistent ID', async () => {
    const res = await apiFetch('/api/v1/providers/999999');
    assert.equal(res.status, 404);
    assert.ok(res.json.error);
  });

  // ---- 3. Auth & Sessions ----

  it('POST /api/v1/auth/signup registers a new user with role user (201)', async () => {
    const res = await apiFetch('/api/v1/auth/signup', {
      method: 'POST',
      body: { name: 'Capstone Tester', email: 'capstone.tester@fable.eg', password: 'TestPassword123!' }
    });
    assert.equal(res.status, 201);
    assert.equal(res.json.email, 'capstone.tester@fable.eg');
    assert.equal(res.json.role, 'user');
    assert.ok(res.json.token);
  });

  it('POST /api/v1/auth/signup rejects duplicate email with 409', async () => {
    const res = await apiFetch('/api/v1/auth/signup', {
      method: 'POST',
      body: { name: 'Duplicate Tester', email: 'capstone.tester@fable.eg', password: 'TestPassword123!' }
    });
    assert.equal(res.status, 409);
    assert.ok(res.json.error);
  });

  it('POST /api/v1/auth/login rejects wrong password with 401', async () => {
    const res = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'admin@fable.eg', password: 'WrongPassword!' }
    });
    assert.equal(res.status, 401);
    assert.ok(res.json.error);
  });

  it('POST /api/v1/auth/login authenticates all 3 seeded RBAC roles', async () => {
    const adminRes = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'admin@fable.eg', password: 'Admin123!' }
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.json.role, 'admin');
    assert.ok(adminRes.json.token);
    adminToken = adminRes.json.token;

    const providerRes = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'provider@fable.eg', password: 'Provider123!' }
    });
    assert.equal(providerRes.status, 200);
    assert.equal(providerRes.json.role, 'provider');
    assert.ok(providerRes.json.token);
    providerToken = providerRes.json.token;

    const userRes = await apiFetch('/api/v1/auth/login', {
      method: 'POST',
      body: { email: 'user@fable.eg', password: 'User123!' }
    });
    assert.equal(userRes.status, 200);
    assert.equal(userRes.json.role, 'user');
    assert.ok(userRes.json.token);
    userToken = userRes.json.token;
  });

  it('GET /api/v1/auth/me requires auth (401) and returns current user profile (200)', async () => {
    const unauth = await apiFetch('/api/v1/auth/me');
    assert.equal(unauth.status, 401);

    const me = await apiFetch('/api/v1/auth/me', { token: adminToken });
    assert.equal(me.status, 200);
    assert.equal(me.json.email, 'admin@fable.eg');
    assert.equal(me.json.role, 'admin');
    assert.equal(me.json.hash, undefined);
    assert.equal(me.json.salt, undefined);
  });

  // ---- 4. RBAC Enforcement ----

  it('RBAC: unauthenticated request to /api/v1/admin/stats returns 401', async () => {
    const res = await apiFetch('/api/v1/admin/stats');
    assert.equal(res.status, 401);
  });

  it('RBAC: standard user gets 403 on /api/v1/admin/stats and /api/v1/admin/users', async () => {
    const stats = await apiFetch('/api/v1/admin/stats', { token: userToken });
    assert.equal(stats.status, 403);

    const users = await apiFetch('/api/v1/admin/users', { token: userToken });
    assert.equal(users.status, 403);
  });

  it('RBAC: provider gets 200 on /api/v1/admin/stats and 403 on /api/v1/admin/users', async () => {
    const stats = await apiFetch('/api/v1/admin/stats', { token: providerToken });
    assert.equal(stats.status, 200);
    assert.ok(stats.json.counts);
    assert.equal(stats.json.counts.providers, 972);
    assert.ok(stats.json.revenue);

    const users = await apiFetch('/api/v1/admin/users', { token: providerToken });
    assert.equal(users.status, 403);

    const listings = await apiFetch('/api/v1/provider/listings', { token: providerToken });
    assert.equal(listings.status, 200);
    assert.ok(Array.isArray(listings.json.items) && listings.json.items.length >= 1);
    assert.ok(listings.json.profileSummary, 'Expected enriched profileSummary on /api/v1/provider/listings');
    assert.equal(listings.json.profileSummary.account.email, 'provider@fable.eg');
    assert.ok(listings.json.profileSummary.activePackagesCount >= 1);
    assert.ok(listings.json.profileSummary.financials.linkedBookingsCount >= 3);
    assert.ok(listings.json.profileSummary.financials.completedEarnings > 0);
    assert.ok(listings.json.profileSummary.financials.totalBookedValue > 0);
    assert.ok(listings.json.profileSummary.rating >= 1 && listings.json.profileSummary.rating <= 5);
  });

  it('RBAC: admin gets 200 on all admin endpoints and users never leak secrets', async () => {
    const stats = await apiFetch('/api/v1/admin/stats', { token: adminToken });
    assert.equal(stats.status, 200);
    assert.ok(stats.json.counts.users >= 3);

    const bookings = await apiFetch('/api/v1/admin/bookings', { token: adminToken });
    assert.equal(bookings.status, 200);
    assert.ok(Array.isArray(bookings.json));

    const feedback = await apiFetch('/api/v1/admin/feedback', { token: adminToken });
    assert.equal(feedback.status, 200);
    assert.ok(Array.isArray(feedback.json));

    const users = await apiFetch('/api/v1/admin/users', { token: adminToken });
    assert.equal(users.status, 200);
    assert.ok(Array.isArray(users.json));
    assert.ok(users.json.length >= 3);
    for (const u of users.json) {
      assert.ok(u.email);
      assert.ok(u.role);
      assert.equal(u.hash, undefined);
      assert.equal(u.salt, undefined);
      assert.equal(u.tokens, undefined);
    }
  });

  // ---- 5. Booking Lifecycle ----

  it('POST /api/v1/bookings creates a booking with FBL- ref and 25% deposit (201)', async () => {
    const res = await apiFetch('/api/v1/bookings', {
      method: 'POST',
      body: {
        event: 'wedding',
        date: bookingDate,
        guests: 150,
        customer: { name: 'Nour Hassan', phone: '+201001234567' },
        items: [{ provider: testProviderId, package: 0 }]
      }
    });
    assert.equal(res.status, 201);
    assert.match(res.json.ref, /^FBL-\d{6}$/);
    assert.ok(res.json.total > 0);
    assert.equal(res.json.deposit, Math.round(res.json.total * 0.25));
    createdBookingRef = res.json.ref;
  });

  it('POST /api/v1/bookings prevents double-booking same provider & date (409)', async () => {
    const res = await apiFetch('/api/v1/bookings', {
      method: 'POST',
      body: {
        event: 'wedding',
        date: bookingDate,
        guests: 120,
        customer: { name: 'Omar Tarek', phone: '+201119876543' },
        items: [{ provider: testProviderId, package: 0 }]
      }
    });
    assert.equal(res.status, 409);
    assert.ok(res.json.error);
  });

  it('GET /api/v1/bookings/:ref looks up created booking and returns 404 for unknown ref', async () => {
    const found = await apiFetch(`/api/v1/bookings/${createdBookingRef}`);
    assert.equal(found.status, 200);
    assert.equal(found.json.ref, createdBookingRef);
    assert.equal(found.json.event, 'wedding');
    assert.equal(found.json.depositPaid, false);

    const missing = await apiFetch('/api/v1/bookings/FBL-000000');
    assert.equal(missing.status, 404);
  });

  it('POST /api/v1/bookings/:ref/pay records 25% deposit payment', async () => {
    const res = await apiFetch(`/api/v1/bookings/${createdBookingRef}/pay`, {
      method: 'POST',
      body: { method: 'insta' }
    });
    assert.equal(res.status, 200);
    assert.equal(res.json.ref, createdBookingRef);
    assert.equal(res.json.depositPaid, true);
    assert.equal(res.json.paymentMethod, 'insta');
    assert.match(res.json.paymentRef, /^PAY-\d{6}$/);
  });

  it('PATCH /api/v1/admin/bookings/:ref/status updates booking status and validates input', async () => {
    const updated = await apiFetch(`/api/v1/admin/bookings/${createdBookingRef}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'confirmed' }
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.json.status, 'confirmed');

    const invalid = await apiFetch(`/api/v1/admin/bookings/${createdBookingRef}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'invalid-status' }
    });
    assert.equal(invalid.status, 400);
  });

  // ---- 6. Feedback ----

  it('POST /api/v1/feedback accepts both authenticated and anonymous submissions', async () => {
    const authFb = await apiFetch('/api/v1/feedback', {
      method: 'POST',
      token: userToken,
      body: { type: 'idea', rate: 5, msg: 'Authenticated feedback test message' }
    });
    assert.equal(authFb.status, 201);
    assert.ok(authFb.json.id);

    const anonFb = await apiFetch('/api/v1/feedback', {
      method: 'POST',
      body: { type: 'bug', rate: 4, msg: 'Anonymous feedback test message' }
    });
    assert.equal(anonFb.status, 201);
    assert.ok(anonFb.json.id);

    const list = await apiFetch('/api/v1/admin/feedback', { token: adminToken });
    assert.equal(list.status, 200);
    const authEntry = list.json.find(f => f.msg === 'Authenticated feedback test message');
    const anonEntry = list.json.find(f => f.msg === 'Anonymous feedback test message');
    assert.ok(authEntry, 'Expected authenticated feedback in admin list');
    assert.equal(authEntry.email, 'user@fable.eg');
    assert.ok(anonEntry, 'Expected anonymous feedback in admin list');
    assert.equal(anonEntry.email, '');
  });

  // ---- 7. Separated Architecture: Landing, Auth, Marketplace & Forgot Password ----

  it('Static frontend & shared assets (/, /styles.css, /landing.js, /dashboard.js, /auth.js, /img/fable-logo.png) return 200', async () => {
    const indexRes = await apiFetch('/');
    assert.equal(indexRes.status, 200);
    assert.ok(indexRes.text.includes('FABLE'));

    const stylesRes = await apiFetch('/styles.css');
    assert.equal(stylesRes.status, 200);
    assert.ok(stylesRes.text.length > 100);

    const landingJsRes = await apiFetch('/landing.js');
    assert.equal(landingJsRes.status, 200);
    assert.ok(landingJsRes.text.length > 100);

    const dashRes = await apiFetch('/dashboard.js');
    assert.equal(dashRes.status, 200);
    assert.ok(dashRes.text.length > 100);

    const authJsRes = await apiFetch('/auth.js');
    assert.equal(authJsRes.status, 200);
    assert.ok(authJsRes.text.length > 100);

    const logoRes = await fetch(`${baseUrl}/img/fable-logo.png`);
    assert.equal(logoRes.status, 200);
    const logoBytes = await logoRes.arrayBuffer();
    assert.ok(logoBytes.byteLength > 100);
  });

  it('GET / serves the Public Marketing Landing Page with required headlines, logo, and links', async () => {
    const res = await apiFetch('/');
    assert.equal(res.status, 200);
    assert.ok(res.text.includes('Every Great Story Starts With a Moment.'), 'Missing Scene 01 hero headline');
    assert.ok(res.text.includes('Your next story'), 'Missing Scene 06 final reveal headline');
    assert.ok(res.text.includes('/login'), 'Missing /login link');
    assert.ok(res.text.includes('/signup'), 'Missing /signup link');
    assert.ok(res.text.includes('/marketplace'), 'Missing /marketplace link');
    assert.ok(res.text.includes('/img/fable-logo.png'), 'Missing FABLE logo');
    assert.ok(res.text.includes('/styles.css'), 'Missing /styles.css');
    assert.ok(res.text.includes('/landing.js'), 'Missing /landing.js');
  });

  it('GET /login, /signup, and /forgot-password all return 200 and serve auth.html', async () => {
    for (const route of ['/login', '/signup', '/forgot-password']) {
      const res = await apiFetch(route);
      assert.equal(res.status, 200, `Expected 200 on ${route}`);
      assert.ok(res.text.includes('/auth.js'), `Expected ${route} to load /auth.js`);
      assert.ok(res.text.includes('/img/fable-logo.png'), `Expected ${route} to include FABLE logo`);
    }
  });

  it('GET /marketplace returns 200 and serves the Authenticated Marketplace Platform', async () => {
    const res = await apiFetch('/marketplace');
    assert.equal(res.status, 200);
    assert.ok(res.text.includes('FABLE'));
    assert.ok(res.text.includes('/dashboard.js'), 'Expected /marketplace to load /dashboard.js');
    assert.ok(res.text.includes('/img/fable-logo.png'), 'Expected /marketplace to include FABLE logo');
  });

  it('POST /api/v1/auth/forgot-password returns 400 on invalid email and 200 on valid email', async () => {
    const bad = await apiFetch('/api/v1/auth/forgot-password', {
      method: 'POST',
      body: { email: 'not-an-email' }
    });
    assert.equal(bad.status, 400);
    assert.ok(bad.json.error);

    const ok = await apiFetch('/api/v1/auth/forgot-password', {
      method: 'POST',
      body: { email: 'user@fable.eg' }
    });
    assert.equal(ok.status, 200);
    assert.equal(ok.json.ok, true);
    assert.ok(ok.json.message);
  });
});
