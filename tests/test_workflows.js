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
    } catch {}
    await new Promise(r => setTimeout(r, 150));
  }
  throw new Error(`Server at ${baseUrl} did not become ready within ${timeoutMs}ms`);
}

function futureDate(daysAhead) {
  return new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);
}

describe('FABLE End-to-End User, Provider & Admin Workflow Suite (Real Dataset)', () => {
  let serverProc;
  let baseUrl;
  let adminToken;
  let providerToken;
  let userToken;
  let otherUserToken;
  let ownedPid;
  let unownedPid;
  let userBookingRef;
  const slotDate = futureDate(180);
  const blockDate = futureDate(195);

  async function apiFetch(urlPath, { method = 'GET', token, body, rawBody } = {}) {
    const headers = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined || rawBody !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(`${baseUrl}${urlPath}`, {
      method,
      headers,
      body: rawBody !== undefined ? rawBody : body !== undefined ? JSON.stringify(body) : undefined
    });
    const text = await res.text();
    let json = null;
    try { json = JSON.parse(text); } catch {}
    return { status: res.status, json, text };
  }

  before(async () => {
    const port = await getFreePort();
    baseUrl = `http://127.0.0.1:${port}`;
    // Run against the 20 real providers (pid 1001..1020) in in-memory mode
    serverProc = spawn(process.execPath, [path.join(ROOT, 'server.js')], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port), NO_DB: '1', USE_SYNTHETIC_SEED: '0', RATE_LIMIT_MAX: '500' },
      stdio: ['ignore', 'pipe', 'pipe']
    });
    await waitForServer(baseUrl);

    const [a, p, u, o] = await Promise.all([
      apiFetch('/api/v1/auth/login', { method: 'POST', body: { email: 'admin@fable.eg', password: 'Admin123!' } }),
      apiFetch('/api/v1/auth/login', { method: 'POST', body: { email: 'provider@fable.eg', password: 'Provider123!' } }),
      apiFetch('/api/v1/auth/login', { method: 'POST', body: { email: 'user@fable.eg', password: 'User123!' } }),
      apiFetch('/api/v1/auth/signup', { method: 'POST', body: { name: 'Other Customer', email: 'other.workflow@fable.eg', password: 'Password123!' } })
    ]);
    adminToken = a.json.token;
    providerToken = p.json.token;
    userToken = u.json.token;
    otherUserToken = o.json.token;
  });

  after(async () => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill('SIGTERM');
      await new Promise(resolve => {
        const timer = setTimeout(resolve, 2000);
        serverProc.once('exit', () => { clearTimeout(timer); resolve(); });
      });
    }
  });

  it('Loads the 20 real providers (pid 1001..1020) cleanly via /api/v1/catalog', async () => {
    const res = await apiFetch('/api/v1/catalog');
    assert.equal(res.status, 200);
    assert.equal(res.json.providers.length, 20);
    assert.equal(res.json.providers[0].id, 1001);
  });

  it('User booking computes server-side price, links to user account, and prevents double-booking (409)', async () => {
    const res = await apiFetch('/api/v1/bookings', {
      method: 'POST',
      token: userToken,
      body: {
        event: 'wedding',
        date: slotDate,
        guests: 80,
        customer: { name: 'Demo User', phone: '+201001112233' },
        // Attempted client-side price tampering is ignored by the server
        items: [{ provider: 1002, package: 0, price: 1 }]
      }
    });
    assert.equal(res.status, 201);
    assert.equal(res.json.total, 60000);
    assert.equal(res.json.deposit, 15000);
    userBookingRef = res.json.ref;

    const mine = await apiFetch('/api/v1/bookings/mine', { token: userToken });
    assert.equal(mine.status, 200);
    assert.ok(mine.json.some(b => b.ref === userBookingRef));

    const clash = await apiFetch('/api/v1/bookings', {
      method: 'POST',
      token: otherUserToken,
      body: {
        event: 'wedding',
        date: slotDate,
        guests: 80,
        customer: { name: 'Other Customer', phone: '+201009998877' },
        items: [{ provider: 1002, package: 0 }]
      }
    });
    assert.equal(clash.status, 409);
  });

  it('Enforces booking cancellation ownership (403) and releases blocked date upon valid cancel', async () => {
    const forbidden = await apiFetch(`/api/v1/bookings/${userBookingRef}/cancel`, {
      method: 'PATCH',
      token: otherUserToken
    });
    assert.equal(forbidden.status, 403);

    const cancelled = await apiFetch(`/api/v1/bookings/${userBookingRef}/cancel`, {
      method: 'PATCH',
      token: userToken
    });
    assert.equal(cancelled.status, 200);
    assert.equal(cancelled.json.status, 'cancelled');

    // Date should now be released and bookable again
    const rebook = await apiFetch('/api/v1/bookings', {
      method: 'POST',
      token: otherUserToken,
      body: {
        event: 'wedding',
        date: slotDate,
        guests: 80,
        customer: { name: 'Other Customer', phone: '+201009998877' },
        items: [{ provider: 1002, package: 0 }]
      }
    });
    assert.equal(rebook.status, 201);

    // Admin attempting to restore the cancelled booking on the now-taken date gets 409
    const restoreClash = await apiFetch(`/api/v1/admin/bookings/${userBookingRef}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'confirmed' }
    });
    assert.equal(restoreClash.status, 409);
  });

  it('Persists authenticated user review and updates provider rating & reviewCount', async () => {
    const unauth = await apiFetch('/api/v1/providers/1002/reviews', {
      method: 'POST',
      body: { rating: 5, text: 'Great venue' }
    });
    assert.equal(unauth.status, 401);

    const created = await apiFetch('/api/v1/providers/1002/reviews', {
      method: 'POST',
      token: userToken,
      body: { rating: 4, text: 'Well-organized wedding venue with clear packages.' }
    });
    assert.equal(created.status, 201);
    assert.equal(created.json.reviewCount, 1);
    assert.equal(created.json.rating, 4);

    const prov = await apiFetch('/api/v1/providers/1002');
    assert.equal(prov.status, 200);
    assert.equal(prov.json.reviews.length, 1);
    assert.equal(prov.json.reviewCount, 1);
  });

  it('Provider self-service enforces RBAC ownership (401/403) and updates packages & blocked dates', async () => {
    assert.equal((await apiFetch('/api/v1/provider/listings')).status, 401);
    assert.equal((await apiFetch('/api/v1/provider/listings', { token: userToken })).status, 403);

    const listRes = await apiFetch('/api/v1/provider/listings', { token: providerToken });
    assert.equal(listRes.status, 200);
    assert.ok(listRes.json.items.length >= 1);
    ownedPid = listRes.json.items[0].pid;
    unownedPid = 1020;

    // Provider cannot edit another provider's listing
    const unownedEdit = await apiFetch(`/api/v1/provider/listings/${unownedPid}`, {
      method: 'PATCH',
      token: providerToken,
      body: { name: 'Unauthorized Rename' }
    });
    assert.equal(unownedEdit.status, 403);

    // Provider can update their own listing packages & capacity
    const ownEdit = await apiFetch(`/api/v1/provider/listings/${ownedPid}`, {
      method: 'PATCH',
      token: providerToken,
      body: {
        capacity: 180,
        packages: [
          { label: 'Essential', price: 250 },
          { label: 'Signature', price: 400 }
        ]
      }
    });
    assert.equal(ownEdit.status, 200);
    assert.equal(ownEdit.json.capacity, 180);
    assert.equal(ownEdit.json.packages[0].price, 250);

    // Provider can block and unblock availability dates on their own listing
    const blocked = await apiFetch(`/api/v1/provider/listings/${ownedPid}/availability`, {
      method: 'PATCH',
      token: providerToken,
      body: { add: [blockDate] }
    });
    assert.equal(blocked.status, 200);
    assert.ok(blocked.json.blocked.includes(blockDate));

    const unblocked = await apiFetch(`/api/v1/provider/listings/${ownedPid}/availability`, {
      method: 'PATCH',
      token: providerToken,
      body: { remove: [blockDate] }
    });
    assert.equal(unblocked.status, 200);
    assert.ok(!unblocked.json.blocked.includes(blockDate));
  });

  it('Returns consistent 400 JSON error for malformed JSON body', async () => {
    const res = await apiFetch('/api/v1/bookings', {
      method: 'POST',
      rawBody: '{bad json'
    });
    assert.equal(res.status, 400);
    assert.ok(res.json && res.json.error);
  });
});
