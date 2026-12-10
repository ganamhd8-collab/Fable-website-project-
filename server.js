require('dotenv').config();
const path = require('path'), crypto = require('crypto');
const express = require('express'), mongoose = require('mongoose');
const { Event, Service, Provider, Review, Booking, User, Feedback } = require('./models');
const { GOVS } = require('./govs');
const { hashPw, queryListProviders, computeAdminStats, createMemStore } = require('./mem-store');

let catalogCache = null;
let catalogCacheAt = 0;
let catalogMemFallback = null;
const CATALOG_CACHE_TTL_MS = 60000;

function invalidateCatalogCache() {
  catalogCache = null;
  catalogCacheAt = 0;
}

const mongoStore = {
  getCatalogData: async () => {
    if (catalogCache && Date.now() - catalogCacheAt < CATALOG_CACHE_TTL_MS) {
      return catalogCache;
    }
    try {
      const data = await Promise.race([
        Promise.all([
          Event.find().select('-_id -__v').sort('order').lean(),
          Service.find().select('-_id -__v').sort('order').lean(),
          Provider.find().select('-_id -__v').sort('pid').lean(),
          Review.find().select('-_id -__v').lean()
        ]),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Catalog query timeout')), 12000))
      ]);
      if (data[0].length && data[1].length && data[2].length) {
        catalogCache = data;
        catalogCacheAt = Date.now();
        return data;
      }
    } catch (e) {
      console.warn(`MongoDB catalog fallback (${e.message})`);
      if (catalogCache) return catalogCache;
    }
    if (!catalogMemFallback) catalogMemFallback = createMemStore();
    return catalogMemFallback.getCatalogData();
  },
  queryProviders: async params => {
    const filter = {};
    if (params.service) filter.service = String(params.service).trim();
    if (params.gov) filter.gov = String(params.gov).trim();
    const docs = await Provider.find(filter).select('-_id -__v').sort('pid').lean();
    return queryListProviders(docs, params);
  },
  findProvider: pid => Provider.findOne({ pid }).lean(),
  listProvidersByPids: async pids => {
    if (!Array.isArray(pids)) return Provider.find().select('-_id -__v').sort('pid').limit(20).lean();
    return Provider.find({ pid: { $in: pids } }).select('-_id -__v').sort('pid').lean();
  },
  getDefaultProviderPids: async () => {
    const docs = await Provider.find().select('pid -_id').sort('pid').limit(3).lean();
    return docs.map(d => d.pid);
  },
  updateProviderListing: async (pid, patch) => {
    const update = {};
    if (patch.name !== undefined) update.name = patch.name;
    if (patch.area !== undefined) update.area = patch.area;
    if (patch.capacity !== undefined) update.capacity = patch.capacity;
    if (patch.packages !== undefined) update.packages = patch.packages;
    const doc = await Provider.findOneAndUpdate({ pid }, { $set: update }, { new: true }).select('-_id -__v').lean();
    if (doc) invalidateCatalogCache();
    return doc;
  },
  updateProviderAvailability: async (pid, { add = [], remove = [] }) => {
    const doc = await Provider.findOne({ pid });
    if (!doc) return null;
    const set = new Set(doc.blocked || []);
    remove.forEach(d => set.delete(d));
    add.forEach(d => set.add(d));
    doc.blocked = Array.from(set).sort();
    await doc.save();
    invalidateCatalogCache();
    return { pid: doc.pid, blocked: doc.blocked };
  },
  findReviewsByPid: pid => Review.find({ pid }).sort({ createdAt: -1 }).lean(),
  createReview: async ({ pid, author, rating, text }) => {
    const p = await Provider.findOne({ pid });
    if (!p) return null;
    const rev = await Review.create({ pid, author, rating, text });
    const all = await Review.find({ pid }).select('rating').lean();
    p.reviewCount = all.length;
    p.rating = +(all.reduce((s, r) => s + Number(r.rating || 5), 0) / Math.max(1, all.length)).toFixed(1);
    await p.save();
    invalidateCatalogCache();
    return { review: rev.toObject(), rating: p.rating, reviewCount: p.reviewCount };
  },
  findEvent: key => Event.findOne({ key }).lean(),
  findService: key => Service.findOne({ key }).lean(),
  reserveProviderDate: async (pid, date) => {
    const r = await Provider.updateOne({ pid, blocked: { $ne: date } }, { $addToSet: { blocked: date } });
    if (r.modifiedCount > 0) invalidateCatalogCache();
    return r.modifiedCount > 0;
  },
  releaseProviderDates: (pids, date) => {
    invalidateCatalogCache();
    return pids.length ? Provider.updateMany({ pid: { $in: pids } }, { $pull: { blocked: date } }) : null;
  },
  createBooking: data => Booking.create(data),
  findBooking: ref => Booking.findOne({ ref }),
  saveBooking: bk => bk.save(),
  listBookingsByUser: async email => Booking.find({ userEmail: String(email || '').toLowerCase() }).sort({ createdAt: -1 }).lean(),
  listBookings: async () => {
    try {
      return await Promise.race([
        Booking.find().sort({ createdAt: -1 }).lean(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Bookings timeout')), 8000))
      ]);
    } catch (e) {
      console.warn(`MongoDB bookings fallback (${e.message})`);
      if (!catalogMemFallback) catalogMemFallback = createMemStore();
      return catalogMemFallback.listBookings();
    }
  },
  findUserByToken: async tk => {
    try {
      return await Promise.race([
        User.findOne({ tokens: tk }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Auth lookup timeout')), 8000))
      ]);
    } catch (e) {
      console.warn(`MongoDB findUserByToken fallback (${e.message})`);
      if (!catalogMemFallback) catalogMemFallback = createMemStore();
      return catalogMemFallback.findUserByToken(tk);
    }
  },
  findUserByEmail: async email => {
    try {
      return await Promise.race([
        User.findOne({ email }),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Email lookup timeout')), 8000))
      ]);
    } catch (e) {
      console.warn(`MongoDB findUserByEmail fallback (${e.message})`);
      if (!catalogMemFallback) catalogMemFallback = createMemStore();
      return catalogMemFallback.findUserByEmail(email);
    }
  },
  createUser: data => User.create(data),
  saveUser: async u => {
    if (typeof u.save === 'function') {
      try {
        return await Promise.race([
          u.save(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('Save user timeout')), 8000))
        ]);
      } catch (e) {
        console.warn(`MongoDB saveUser fallback (${e.message})`);
      }
    }
    return u;
  },
  listUsers: async () => {
    try {
      return await Promise.race([
        User.find({}, { name: 1, email: 1, role: 1, createdAt: 1, _id: 0 }).sort({ createdAt: -1 }).lean(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Users timeout')), 8000))
      ]);
    } catch (e) {
      console.warn(`MongoDB users fallback (${e.message})`);
      if (!catalogMemFallback) catalogMemFallback = createMemStore();
      return catalogMemFallback.listUsers();
    }
  },
  createFeedback: data => Feedback.create(data),
  listFeedback: async () => {
    try {
      return await Promise.race([
        Feedback.find().sort({ createdAt: -1 }).lean(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Feedback timeout')), 8000))
      ]);
    } catch (e) {
      console.warn(`MongoDB feedback fallback (${e.message})`);
      if (!catalogMemFallback) catalogMemFallback = createMemStore();
      return catalogMemFallback.listFeedback();
    }
  },
  getAdminStats: async () => {
    try {
      const [eventsCount, servicesCount, providersCount, reviewsCount, bookings, usersCount, feedbackCount] = await Promise.race([
        Promise.all([
          Event.countDocuments(), Service.countDocuments(), Provider.countDocuments(),
          Review.countDocuments(), Booking.find().lean(), User.countDocuments(), Feedback.countDocuments()
        ]),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Admin stats timeout')), 10000))
      ]);
      return computeAdminStats({ eventsCount, servicesCount, providersCount, reviewsCount, bookings, usersCount, feedbackCount });
    } catch (e) {
      console.warn(`MongoDB admin stats fallback (${e.message})`);
      if (!catalogMemFallback) catalogMemFallback = createMemStore();
      return catalogMemFallback.getAdminStats();
    }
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

const getMongoUri = () => (process.env.MONGODB_URI || process.env.MONGO_URI || '').trim();

api.get('/health', (_req, res) => {
  const datasetSource = serverMode === 'MongoDB'
    ? 'mongodb'
    : (store && store.source) || (process.env.USE_SYNTHETIC_SEED === '1' ? 'synthetic' : 'real');
  res.json({
    status: 'ok',
    service: 'FABLE',
    mode: serverMode,
    datasetSource,
    dbConfigured: Boolean(getMongoUri()),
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
const isValidDateStr = d => DATE.test(String(d || '')) && !Number.isNaN(Date.parse(String(d) + 'T00:00:00Z'));

// Create a booking. Prices, capacity and availability are all re-checked on the server.
api.post('/bookings', async (req, res, next) => {
  const reserved = [], b = req.body || {};
  try {
    const fail = (code, error) => res.status(code).json({ error });
    const c = b.customer || {}, guests = Number(b.guests), items = Array.isArray(b.items) ? b.items : [];
    const ev = await store.findEvent(String(b.event));
    if (!ev) return fail(400, 'Unknown event');
    if (!isValidDateStr(b.date) || b.date < new Date().toISOString().slice(0, 10)) return fail(400, 'Choose a future event date');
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
    const u = await authUser(req);
    const total = lines.reduce((t, l) => t + l.price, 0), ref = 'FBL-' + crypto.randomInt(100000, 999999);
    const bk = await store.createBooking({
      ref, event: ev.key, date: b.date, guests,
      userId: u && u._id && mongoose.isValidObjectId(u._id) ? u._id : null,
      userEmail: u ? u.email : '',
      customer: { name, phone }, total, deposit: Math.round(total * 0.25),
      items: lines.map(l => ({ pid: l.p.pid, service: l.p.service, providerName: l.p.name, packageLabel: l.pk.label, price: l.price }))
    });
    res.status(201).json({ ref: bk.ref, total: bk.total, deposit: bk.deposit, status: bk.status, date: bk.date, event: bk.event, guests: bk.guests, items: bk.items });
  } catch (e) { await release(reserved, b.date)?.catch(() => {}); next(e); }
});

api.get('/bookings/mine', requireAuth, async (req, res, next) => {
  try {
    res.json(await store.listBookingsByUser(req.user.email));
  } catch (e) { next(e); }
});

api.get('/bookings/:ref', async (req, res, next) => {
  try {
    const bk = await store.findBooking(req.params.ref);
    bk ? res.json(bk) : res.status(404).json({ error: 'Booking not found' });
  } catch (e) { next(e); }
});

api.patch('/bookings/:ref/cancel', requireAuth, async (req, res, next) => {
  try {
    const bk = await store.findBooking(req.params.ref);
    if (!bk) return res.status(404).json({ error: 'Booking not found' });
    const isOwner = bk.userEmail && bk.userEmail.toLowerCase() === String(req.user.email || '').toLowerCase();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden: you can only cancel your own bookings' });
    }
    if (bk.status === 'cancelled') {
      return res.status(400).json({ error: 'Booking is already cancelled' });
    }
    bk.status = 'cancelled';
    await store.saveBooking(bk);
    const pids = (bk.items || []).map(it => it.pid).filter(n => Number.isInteger(n));
    await release(pids, bk.date);
    res.json(bk);
  } catch (e) { next(e); }
});

api.post('/providers/:id/reviews', requireAuth, async (req, res, next) => {
  try {
    const pid = Number(req.params.id);
    if (!Number.isInteger(pid)) return res.status(400).json({ error: 'Invalid provider id' });
    const rating = Math.round(Number(req.body && req.body.rating));
    const text = String((req.body && req.body.text) || '').trim().slice(0, 1000);
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }
    if (text.length < 3) {
      return res.status(400).json({ error: 'Review text must be at least 3 characters' });
    }
    const result = await store.createReview({
      pid,
      author: req.user.name || 'FABLE User',
      rating,
      text
    });
    if (!result) return res.status(404).json({ error: 'Provider not found' });
    res.status(201).json(result);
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
    if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Status must be pending, confirmed, completed, or cancelled' });
    }
    const bk = await store.findBooking(req.params.ref);
    if (!bk) return res.status(404).json({ error: 'Booking not found' });
    const prevStatus = bk.status || 'pending';
    const pids = (bk.items || []).map(it => it.pid).filter(n => Number.isInteger(n));

    if (prevStatus !== 'cancelled' && status === 'cancelled') {
      await release(pids, bk.date);
    } else if (prevStatus === 'cancelled' && status !== 'cancelled') {
      const reReserved = [];
      for (const pid of pids) {
        const ok = await store.reserveProviderDate(pid, bk.date);
        if (!ok) {
          await release(reReserved, bk.date);
          return res.status(409).json({ error: `Cannot restore booking: date ${bk.date} is no longer available` });
        }
        reReserved.push(pid);
      }
    }

    bk.status = status;
    await store.saveBooking(bk);
    res.json(bk);
  } catch (e) { next(e); }
});

// ---- Provider Self-Service Endpoints (RBAC + Ownership enforced) ----
async function resolveOwnedProviderPids(user) {
  if (user.role === 'admin') return null; // admin can manage any listing
  if (Array.isArray(user.providerPids) && user.providerPids.length) {
    return user.providerPids;
  }
  return store.getDefaultProviderPids();
}

api.get('/provider/listings', requireAuth, requireRole('provider', 'admin'), async (req, res, next) => {
  try {
    const ownedPids = await resolveOwnedProviderPids(req.user);
    const items = await store.listProvidersByPids(ownedPids);
    const ownedSet = new Set(items.map(p => p.pid));

    // Gather reviews and bookings linked to owned listings for operational summary
    const [reviewLists, allBookings] = await Promise.all([
      Promise.all(items.map(p => store.findReviewsByPid(p.pid))),
      store.listBookings()
    ]);

    const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    let totalRatingSum = 0;
    let totalReviewCount = 0;
    reviewLists.forEach(revs => {
      (revs || []).forEach(r => {
        const star = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
        ratingBreakdown[star] = (ratingBreakdown[star] || 0) + 1;
        totalRatingSum += star;
        totalReviewCount += 1;
      });
    });

    const overallRating = totalReviewCount > 0
      ? +(totalRatingSum / totalReviewCount).toFixed(1)
      : (items.length
          ? +(items.reduce((s, p) => s + (Number(p.rating) || 5), 0) / items.length).toFixed(1)
          : 5.0);

    const todayIso = new Date().toISOString().slice(0, 10);
    const activePackagesCount = items.reduce((s, p) => s + (Array.isArray(p.packages) ? p.packages.length : 0), 0);
    const upcomingBlockedCount = items.reduce(
      (s, p) => s + (Array.isArray(p.blocked) ? p.blocked.filter(d => d >= todayIso).length : 0),
      0
    );
    const services = Array.from(new Set(items.map(p => p.service).filter(Boolean)));
    const locations = items.map(p => ({ pid: p.pid, name: p.name, service: p.service, gov: p.gov, area: p.area }));

    let completedEarnings = 0;
    let confirmedUpcoming = 0;
    let pendingPipeline = 0;
    let depositsCollected = 0;
    let linkedBookingsCount = 0;
    const statusCounts = { pending: 0, confirmed: 0, completed: 0, cancelled: 0 };

    for (const bk of (allBookings || [])) {
      const matchedItems = (bk.items || []).filter(it => ownedSet.has(it.pid));
      if (!matchedItems.length) continue;
      linkedBookingsCount += 1;
      const st = bk.status || 'pending';
      if (statusCounts[st] !== undefined) statusCounts[st] += 1;
      const ownAmount = matchedItems.reduce((s, it) => s + (Number(it.price) || 0), 0);
      if (st === 'completed') completedEarnings += ownAmount;
      else if (st === 'confirmed') confirmedUpcoming += ownAmount;
      else if (st === 'pending') pendingPipeline += ownAmount;
      if (bk.depositPaid && st !== 'cancelled') {
        depositsCollected += Math.round(ownAmount * 0.25);
      }
    }

    const profileSummary = {
      account: {
        name: req.user.name || 'FABLE Provider',
        email: req.user.email || '',
        role: req.user.role || 'provider',
        status: 'verified_partner',
        bio: 'Verified FABLE event partner managing venues, catering, and full-service packages with real-time availability.'
      },
      listingsCount: items.length,
      activePackagesCount,
      upcomingBlockedCount,
      services,
      locations,
      rating: overallRating,
      reviewCount: totalReviewCount,
      ratingBreakdown,
      financials: {
        completedEarnings,
        confirmedUpcoming,
        pendingPipeline,
        depositsCollected,
        totalBookedValue: completedEarnings + confirmedUpcoming + pendingPipeline,
        linkedBookingsCount,
        statusCounts
      },
      isDemoSample: (allBookings || []).some(b => /^FBL-10000[1-4]$/.test(String(b.ref || '')))
    };

    res.json({ items, ownedPids, profileSummary });
  } catch (e) { next(e); }
});

api.patch('/provider/listings/:id', requireAuth, requireRole('provider', 'admin'), async (req, res, next) => {
  try {
    const pid = Number(req.params.id);
    if (!Number.isInteger(pid)) return res.status(400).json({ error: 'Invalid provider id' });
    const ownedPids = await resolveOwnedProviderPids(req.user);
    if (ownedPids !== null && !ownedPids.includes(pid)) {
      return res.status(403).json({ error: 'Forbidden: you can only modify your own provider listings' });
    }

    const b = req.body || {};
    const patch = {};
    if (b.name !== undefined) {
      const name = String(b.name || '').trim().slice(0, 100);
      if (name.length < 2) return res.status(400).json({ error: 'Provider name must be at least 2 characters' });
      patch.name = name;
    }
    if (b.area !== undefined || b.district !== undefined) {
      const area = String(b.area !== undefined ? b.area : b.district).trim().slice(0, 80);
      if (area.length < 2) return res.status(400).json({ error: 'District/area must be at least 2 characters' });
      patch.area = area;
    }
    if (b.capacity !== undefined) {
      const cap = Number(b.capacity);
      if (!Number.isInteger(cap) || cap < 10 || cap > 10000) {
        return res.status(400).json({ error: 'Capacity must be an integer between 10 and 10000' });
      }
      patch.capacity = cap;
    }
    if (b.packages !== undefined) {
      if (!Array.isArray(b.packages) || b.packages.length < 1 || b.packages.length > 6) {
        return res.status(400).json({ error: 'Provide between 1 and 6 packages' });
      }
      const cleanPackages = [];
      for (const pk of b.packages) {
        const label = String((pk && pk.label) || '').trim().slice(0, 80);
        const price = Number(pk && pk.price);
        if (!label || !Number.isFinite(price) || price < 0 || price > 10000000) {
          return res.status(400).json({ error: 'Each package needs a label and a valid EGP price >= 0' });
        }
        cleanPackages.push({ label, price: Math.round(price) });
      }
      patch.packages = cleanPackages;
    }
    if (!Object.keys(patch).length) {
      return res.status(400).json({ error: 'No valid fields provided to update' });
    }

    const updated = await store.updateProviderListing(pid, patch);
    if (!updated) return res.status(404).json({ error: 'Provider not found' });
    res.json(updated);
  } catch (e) { next(e); }
});

api.patch('/provider/listings/:id/availability', requireAuth, requireRole('provider', 'admin'), async (req, res, next) => {
  try {
    const pid = Number(req.params.id);
    if (!Number.isInteger(pid)) return res.status(400).json({ error: 'Invalid provider id' });
    const ownedPids = await resolveOwnedProviderPids(req.user);
    if (ownedPids !== null && !ownedPids.includes(pid)) {
      return res.status(403).json({ error: 'Forbidden: you can only manage availability for your own listings' });
    }

    const b = req.body || {};
    const add = Array.isArray(b.add) ? b.add.map(String) : [];
    const remove = Array.isArray(b.remove) ? b.remove.map(String) : [];
    if (!add.length && !remove.length) {
      return res.status(400).json({ error: 'Provide at least one date to add or remove' });
    }
    if ([...add, ...remove].some(d => !isValidDateStr(d))) {
      return res.status(400).json({ error: 'Dates must be valid YYYY-MM-DD strings' });
    }

    const updated = await store.updateProviderAvailability(pid, { add, remove });
    if (!updated) return res.status(404).json({ error: 'Provider not found' });
    res.json(updated);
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

app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  next();
});
app.use('/api', apiRateLimiter);
app.use('/api', async (_req, _res, next) => {
  try { await ensureConnected(); next(); } catch (e) { next(e); }
});
app.use('/api/v1', api);
app.use('/api', api);
app.use('/api', (_req, res) => res.status(404).json({ error: 'Not found' }));
app.use((e, _req, res, _next) => {
  if (e && e.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON request body' });
  }
  if (e && (e.name === 'ValidationError' || e.name === 'CastError')) {
    return res.status(400).json({ error: e.message || 'Invalid request data' });
  }
  if (e && e.code === 11000) {
    return res.status(409).json({ error: 'Duplicate record conflict' });
  }
  console.error(e);
  res.status(500).json({ error: 'Server error' });
});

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
  const configuredUri = getMongoUri();
  if (process.env.VERCEL && !configuredUri) {
    if (store === mongoStore) {
      console.warn('No MONGODB_URI or MONGO_URI set on Vercel; using bundled real dataset in-memory.');
      store = createMemStore();
    }
    serverMode = 'in-memory';
    return serverMode;
  }
  if (mongoose.connection.readyState === 1) {
    store = mongoStore;
    serverMode = 'MongoDB';
    return serverMode;
  }
  if (!connectPromise) {
    const uri = configuredUri || 'mongodb://127.0.0.1:27017/planora';
    const isAtlas = uri.startsWith('mongodb+srv://');
    const isVercel = Boolean(process.env.VERCEL);
    const opts = isAtlas
      ? {
          serverSelectionTimeoutMS: isVercel ? 8000 : 30000,
          connectTimeoutMS: isVercel ? 8000 : 20000,
          socketTimeoutMS: isVercel ? 20000 : 45000,
          family: 4
        }
      : { serverSelectionTimeoutMS: 2000 };
    connectPromise = mongoose.connect(uri, opts)
      .then(() => {
        store = mongoStore;
        serverMode = 'MongoDB';
        mongoStore.getCatalogData().catch(() => {});
        return serverMode;
      })
      .catch(e => {
        console.warn(`MongoDB unavailable (${e.message}); falling back to in-memory catalog.`);
        mongoose.disconnect().catch(() => {});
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
