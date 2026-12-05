require('dotenv').config();
const path = require('path'), crypto = require('crypto');
const express = require('express'), mongoose = require('mongoose');
const { Event, Service, Provider, Review, Booking, User, Feedback } = require('./models');
const { GOVS } = require('./govs');
const { hashPw, queryListProviders, computeAdminStats, createMemStore } = require('./mem-store');

const mongoStore = {
  getCatalogData: () => Promise.all([
    Event.find().sort('order').lean(), Service.find().sort('order').lean(),
    Provider.find().sort('pid').lean(), Review.find().sort('createdAt').lean()
  ]),
  queryProviders: async params => {
    const filter = {};
    if (params.service) filter.service = String(params.service).trim();
    if (params.gov) filter.gov = String(params.gov).trim();
    const docs = await Provider.find(filter).sort('pid').lean();
    return queryListProviders(docs, params);
  },
  findProvider: pid => Provider.findOne({ pid }).lean(),
  findReviewsByPid: pid => Review.find({ pid }).lean(),
  findEvent: key => Event.findOne({ key }).lean(),
  findService: key => Service.findOne({ key }).lean(),
  reserveProviderDate: async (pid, date) => {
    const r = await Provider.updateOne({ pid, blocked: { $ne: date } }, { $addToSet: { blocked: date } });
    return r.modifiedCount > 0;
  },
  releaseProviderDates: (pids, date) => pids.length ? Provider.updateMany({ pid: { $in: pids } }, { $pull: { blocked: date } }) : null,
  createBooking: data => Booking.create(data),
  findBooking: ref => Booking.findOne({ ref }),
  saveBooking: bk => bk.save(),
  listBookings: () => Booking.find().sort({ createdAt: -1 }).lean(),
  findUserByToken: tk => User.findOne({ tokens: tk }),
  findUserByEmail: email => User.findOne({ email }),
  createUser: data => User.create(data),
  saveUser: u => u.save(),
  listUsers: () => User.find({}, { name: 1, email: 1, role: 1, createdAt: 1, _id: 0 }).sort({ createdAt: -1 }).lean(),
  createFeedback: data => Feedback.create(data),
  listFeedback: () => Feedback.find().sort({ createdAt: -1 }).lean(),
  getAdminStats: async () => {
    const [eventsCount, servicesCount, providersCount, reviewsCount, bookings, usersCount, feedbackCount] = await Promise.all([
      Event.countDocuments(), Service.countDocuments(), Provider.countDocuments(),
      Review.countDocuments(), Booking.find().lean(), User.countDocuments(), Feedback.countDocuments()
    ]);
    return computeAdminStats({ eventsCount, servicesCount, providersCount, reviewsCount, bookings, usersCount, feedbackCount });
  }
};

let store = mongoStore;
let serverMode = process.env.NO_DB === '1' ? 'in-memory' : 'initializing';

const app = express();
app.disable('x-powered-by');

// ---- Security Headers (OWASP) ----
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  next();
});

// ---- CORS (configurable via CORS_ORIGIN env) ----
const CORS_ORIGIN = process.env.CORS_ORIGIN || '*';
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', CORS_ORIGIN);
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

// ---- In-memory API Rate Limiter (default: 200 req/min per IP) ----
const RATE_LIMIT_WINDOW_MS = 60 * 1000;
const RATE_LIMIT_MAX = Math.max(1, parseInt(process.env.RATE_LIMIT_MAX, 10) || 200);
const rateBuckets = new Map();
setInterval(() => {
  const now = Date.now();
  for (const [ip, entry] of rateBuckets.entries()) {
    if (entry.resetAt <= now) rateBuckets.delete(ip);
  }
}, RATE_LIMIT_WINDOW_MS).unref();

const apiRateLimiter = (req, res, next) => {
  const ip = req.ip || (req.socket && req.socket.remoteAddress) || 'unknown';
  const now = Date.now();
  let entry = rateBuckets.get(ip);
  if (!entry || entry.resetAt <= now) {
    entry = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateBuckets.set(ip, entry);
  }
  entry.count += 1;
  res.setHeader('X-RateLimit-Limit', String(RATE_LIMIT_MAX));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, RATE_LIMIT_MAX - entry.count)));
  res.setHeader('X-RateLimit-Reset', String(Math.ceil(entry.resetAt / 1000)));
  if (entry.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many requests, please try again later' });
  }
  next();
};

app.use(express.json({ limit: '50kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Dedicated static page routes (Landing at /, Auth at /login|/signup|/forgot-password, Marketplace at /marketplace)
const sendPublicPage = file => (_req, res) => res.sendFile(path.join(__dirname, 'public', file));
app.get('/', sendPublicPage('index.html'));
app.get(['/login', '/signup', '/forgot-password'], sendPublicPage('auth.html'));
app.get('/marketplace', sendPublicPage('marketplace.html'));

// ---- Auth & RBAC helpers ----
const newToken = () => crypto.randomBytes(32).toString('hex');
const safeEqualHex = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8'));
};
const authUser = async req => {
  const h = req.headers.authorization || '';
  const tk = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  return tk ? store.findUserByToken(tk) : null;
};
const requireAuth = async (req, res, next) => {
  try {
    const u = await authUser(req);
    if (!u) return res.status(401).json({ error: 'Authentication required' });
    req.user = u;
    next();
  } catch (e) { next(e); }
};
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) return res.status(401).json({ error: 'Authentication required' });
  const role = req.user.role || 'user';
  if (!roles.includes(role)) return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
  next();
};

// ---- Versioned API Router (mounted on /api/v1 and /api) ----
const api = express.Router();

api.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'FABLE',
    mode: serverMode,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString()
  });
});

// Everything the frontend needs in one request: events, services, providers (with availability and reviews)
api.get('/catalog', async (_req, res, next) => {
  try {
    const [events, services, providers, reviews] = await store.getCatalogData();
    const byPid = {};
    reviews.forEach(r => (byPid[r.pid] = byPid[r.pid] || []).push({ author: r.author, rating: r.rating, text: r.text }));
    res.json({
      governorates: GOVS.map(([key, name, nameAr]) => ({ key, name, nameAr })),
      events: events.map(e => ({ key: e.key, name: e.name, services: e.services, image: e.image })),
      services: services.map(s => ({ key: s.key, name: s.name, unit: s.unit, labels: s.labels, image: s.image })),
      providers: providers.map(p => ({
        id: p.pid, s: p.service, n: p.name, a: p.area, gov: p.gov, maps: p.maps, r: p.rating, nr: p.reviewCount, cap: p.capacity,
        pk: p.packages.map(pk => ({ l: pk.label, p: pk.price })), blocked: p.blocked, photos: p.photos, reviews: byPid[p.pid] || []
      }))
    });
  } catch (e) { next(e); }
});

// Server-side paginated & filtered providers list
api.get('/providers', async (req, res, next) => {
  try {
    const { service, gov, q, sort, page, limit } = req.query || {};
    const result = await store.queryProviders({ service, gov, q, sort, page, limit });
    res.json(result);
  } catch (e) { next(e); }
});

api.get('/providers/:id', async (req, res, next) => {
  try {
    const p = await store.findProvider(Number(req.params.id));
    if (!p) return res.status(404).json({ error: 'Provider not found' });
    res.json({ ...p, reviews: await store.findReviewsByPid(p.pid) });
  } catch (e) { next(e); }
});

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const release = (pids, date) => store.releaseProviderDates(pids, date);

// Create a booking. Prices, capacity and availability are all re-checked on the server.
api.post('/bookings', async (req, res, next) => {
  const reserved = [], b = req.body || {};
  try {
    const fail = (code, error) => res.status(code).json({ error });
    const c = b.customer || {}, guests = Number(b.guests), items = Array.isArray(b.items) ? b.items : [];
    const ev = await store.findEvent(String(b.event));
    if (!ev) return fail(400, 'Unknown event');
    if (!DATE.test(b.date) || b.date < new Date().toISOString().slice(0, 10)) return fail(400, 'Choose a future event date');
    if (!Number.isInteger(guests) || guests < 10 || guests > 5000) return fail(400, 'Guests must be between 10 and 5000');
    const name = String(c.name || '').trim().slice(0, 80), phone = String(c.phone || '').trim().slice(0, 30);
    if (!name || !/^[+\d][\d\s-]{6,}$/.test(phone)) return fail(400, 'Enter your name and a valid phone number');
    if (!items.length || items.length > 12) return fail(400, 'Add at least one service');

    const lines = [], seen = new Set();
    for (const it of items) {
      const p = await store.findProvider(Number(it.provider));
      const pk = p && p.packages[Number(it.package)];
      if (!p || !pk || !ev.services.includes(p.service) || seen.has(p.service)) return fail(400, 'Invalid selection');
      seen.add(p.service);
      if (p.service === 'venue' && p.capacity < guests) return fail(400, `${p.name} is too small for ${guests} guests`);
      const svc = await store.findService(p.service);
      lines.push({ p, pk, price: pk.price * (svc.unit ? guests : 1) });
    }

    // Reserve the date on every provider atomically, so two people cannot book the same slot
    for (const l of lines) {
      const ok = await store.reserveProviderDate(l.p.pid, b.date);
      if (!ok) { await release(reserved, b.date); return fail(409, `${l.p.name} is no longer available on ${b.date}`); }
      reserved.push(l.p.pid);
    }
    const total = lines.reduce((t, l) => t + l.price, 0), ref = 'FBL-' + crypto.randomInt(100000, 999999);
    const bk = await store.createBooking({
      ref, event: ev.key, date: b.date, guests, customer: { name, phone }, total, deposit: Math.round(total * 0.25),
      items: lines.map(l => ({ pid: l.p.pid, service: l.p.service, providerName: l.p.name, packageLabel: l.pk.label, price: l.price }))
    });
    res.status(201).json({ ref: bk.ref, total: bk.total, deposit: bk.deposit, status: bk.status });
  } catch (e) { await release(reserved, b.date)?.catch(() => {}); next(e); }
});

api.get('/bookings/:ref', async (req, res, next) => {
  try {
    const bk = await store.findBooking(req.params.ref);
    bk ? res.json(bk) : res.status(404).json({ error: 'Booking not found' });
  } catch (e) { next(e); }
});

// Record the 25% deposit payment for a booking (Fawry / InstaPay / card — demo)
api.post('/bookings/:ref/pay', async (req, res, next) => {
  try {
    const bk = await store.findBooking(req.params.ref); if (!bk) return res.status(404).json({ error: 'Booking not found' });
    const m = req.body && req.body.method;
    if (!['fawry', 'insta', 'card'].includes(m)) return res.status(400).json({ error: 'Invalid payment method' });
    bk.depositPaid = true; bk.paymentMethod = m; bk.paymentRef = 'PAY-' + String(100000 + Math.floor(Math.random() * 900000));
    await store.saveBooking(bk); res.json({ ref: bk.ref, depositPaid: true, paymentMethod: m, paymentRef: bk.paymentRef });
  } catch (e) { next(e); }
});

// ---- Accounts & feedback ----
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

api.post('/auth/signup', async (req, res, next) => {
  try {
    const b = req.body || {};
    const name = String(b.name || '').trim().slice(0, 80);
    const email = String(b.email || '').trim().toLowerCase().slice(0, 120);
    const pw = String(b.password || '');
    if (!name || !EMAIL.test(email) || pw.length < 4)
      return res.status(400).json({ error: 'Enter a name, a valid email and a password of 4+ characters' });
    if (await store.findUserByEmail(email))
      return res.status(409).json({ error: 'Email already registered' });
    const salt = crypto.randomBytes(16).toString('hex'), token = newToken();
    const u = await store.createUser({ name, email, role: 'user', salt, hash: hashPw(pw, salt), tokens: [token] });
    res.status(201).json({ name: u.name, email: u.email, role: u.role || 'user', token });
  } catch (e) { next(e); }
});

api.post('/auth/login', async (req, res, next) => {
  try {
    const b = req.body || {};
    const email = String(b.email || '').trim().toLowerCase();
    const pw = String(b.password || '');
    const u = await store.findUserByEmail(email);
    if (!u || !safeEqualHex(u.hash, hashPw(pw, u.salt)))
      return res.status(401).json({ error: 'Wrong email or password' });
    const token = newToken();
    u.tokens.push(token);
    await store.saveUser(u);
    res.json({ name: u.name, email: u.email, role: u.role || 'user', token });
  } catch (e) { next(e); }
});

api.get('/auth/me', requireAuth, (req, res) => {
  const u = req.user;
  res.json({ name: u.name, email: u.email, role: u.role || 'user', createdAt: u.createdAt });
});

api.post('/auth/forgot-password', (req, res) => {
  const email = String((req.body && req.body.email) || '').trim().toLowerCase().slice(0, 120);
  if (!EMAIL.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address' });
  }
  res.json({ ok: true, message: 'If an account exists for this email, password reset instructions have been sent.' });
});

// Feedback is saved to MongoDB or in-memory store (linked to the account when a token is sent).
// Anonymous feedback is accepted too — the name/email are left blank then.
api.post('/feedback', async (req, res, next) => {
  try {
    const b = req.body || {};
    const type = ['bug', 'idea', 'other'].includes(b.type) ? b.type : 'other';
    const rate = Math.min(5, Math.max(1, Number(b.rate) || 5));
    const msg = String(b.msg || '').trim().slice(0, 2000);
    if (!msg) return res.status(400).json({ error: 'Write your feedback first' });
    const u = await authUser(req);
    const fb = await store.createFeedback({
      type, rate, msg, name: u ? u.name : '', email: u ? u.email : '', user: u ? u._id : null
    });
    res.status(201).json({ id: fb._id });
  } catch (e) { next(e); }
});

// ---- Admin / Analytics endpoints (RBAC protected) ----
api.get('/admin/stats', requireAuth, requireRole('admin', 'provider'), async (_req, res, next) => {
  try {
    res.json(await store.getAdminStats());
  } catch (e) { next(e); }
});

api.get('/admin/bookings', requireAuth, requireRole('admin', 'provider'), async (_req, res, next) => {
  try {
    res.json(await store.listBookings());
  } catch (e) { next(e); }
});

api.patch('/admin/bookings/:ref/status', requireAuth, requireRole('admin', 'provider'), async (req, res, next) => {
  try {
    const status = req.body && req.body.status;
    if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Status must be pending, confirmed, or cancelled' });
    }
    const bk = await store.findBooking(req.params.ref);
    if (!bk) return res.status(404).json({ error: 'Booking not found' });
    bk.status = status;
    await store.saveBooking(bk);
    res.json(bk);
  } catch (e) { next(e); }
});

api.get('/admin/feedback', requireAuth, requireRole('admin', 'provider'), async (_req, res, next) => {
  try {
    res.json(await store.listFeedback());
  } catch (e) { next(e); }
});

api.get('/admin/users', requireAuth, requireRole('admin'), async (_req, res, next) => {
  try {
    res.json(await store.listUsers());
  } catch (e) { next(e); }
});

app.use('/api', apiRateLimiter);
app.use('/api', async (_req, _res, next) => {
  try { await ensureConnected(); next(); } catch (e) { next(e); }
});
app.use('/api/v1', api);
app.use('/api', api);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((e, _req, res, _next) => { console.error(e); res.status(500).json({ error: 'Server error' }); });

const PORT = process.env.PORT || 3000;
const startServer = mode => {
  serverMode = mode;
  return app.listen(PORT, () => console.log(`FABLE running on http://localhost:${PORT} (${mode})`));
};

let connectPromise = null;
async function ensureConnected() {
  if (process.env.NO_DB === '1') {
    if (store === mongoStore) { store = createMemStore(); }
    serverMode = 'in-memory';
    return serverMode;
  }
  if (mongoose.connection.readyState === 1) {
    store = mongoStore;
    serverMode = 'MongoDB';
    return serverMode;
  }
  if (!connectPromise) {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/planora';
    const timeoutMs = uri.startsWith('mongodb+srv://') ? 10000 : 2000;
    connectPromise = mongoose.connect(uri, { serverSelectionTimeoutMS: timeoutMs })
      .then(() => { store = mongoStore; serverMode = 'MongoDB'; return serverMode; })
      .catch(e => {
        connectPromise = null;
        console.warn(`MongoDB unavailable (${e.message}); falling back to in-memory catalog.`);
        store = createMemStore();
        serverMode = 'in-memory';
        return serverMode;
      });
  }
  return connectPromise;
}

if (require.main === module) {
  ensureConnected().then(mode => startServer(mode));
}

app.app = app;
app.startServer = startServer;
app.ensureConnected = ensureConnected;
module.exports = app;
