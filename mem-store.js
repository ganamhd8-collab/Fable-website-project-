const crypto = require('crypto');
const { buildCatalog } = require('./catalog');

const hashPw = (pw, salt) => crypto.pbkdf2Sync(pw, salt, 100000, 64, 'sha512').toString('hex');

const DEMO_ACCOUNTS = [
  { name: 'FABLE Admin', email: 'admin@fable.eg', password: 'Admin123!', role: 'admin' },
  { name: 'FABLE Provider', email: 'provider@fable.eg', password: 'Provider123!', role: 'provider' },
  { name: 'Demo User', email: 'user@fable.eg', password: 'User123!', role: 'user' }
];

function buildDemoUsers() {
  const now = new Date();
  return DEMO_ACCOUNTS.map((acc, idx) => {
    const salt = crypto.randomBytes(16).toString('hex');
    return {
      _id: crypto.randomUUID(),
      name: acc.name,
      email: acc.email,
      role: acc.role,
      salt,
      hash: hashPw(acc.password, salt),
      tokens: [],
      createdAt: new Date(now.getTime() - (3 - idx) * 86400000)
    };
  });
}

function buildSampleBookings(catalog, today) {
  const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);
  const bySvcGov = (service, gov) =>
    catalog.providers.find(p => p.service === service && p.gov === gov) ||
    catalog.providers.find(p => p.service === service);
  const svcUnit = key => (catalog.services.find(s => s.key === key) || {}).unit || '';

  const makeItem = (provider, pkgIdx, guests) => {
    const pk = provider.packages[pkgIdx] || provider.packages[0];
    const price = pk.price * (svcUnit(provider.service) ? guests : 1);
    return {
      pid: provider.pid,
      service: provider.service,
      providerName: provider.name,
      packageLabel: pk.label,
      price
    };
  };

  const now = Date.now();
  const specs = [
    {
      ref: 'FBL-100001',
      event: 'wedding',
      date: iso(today + 30),
      guests: 200,
      customer: { name: 'Youssef & Mariam El-Sayed', phone: '+201001234567' },
      picks: [['venue', 'cairo', 1], ['catering', 'cairo', 1], ['photo', 'cairo', 2], ['decor', 'cairo', 2]],
      status: 'confirmed',
      depositPaid: true,
      paymentMethod: 'insta',
      paymentRef: 'PAY-482910',
      createdAt: new Date(now - 3 * 86400000)
    },
    {
      ref: 'FBL-100002',
      event: 'engagement',
      date: iso(today + 45),
      guests: 120,
      customer: { name: 'Nourhan Adel', phone: '+201112345678' },
      picks: [['venue', 'alex', 0], ['decor', 'alex', 1], ['cakes', 'alex', 1]],
      status: 'pending',
      depositPaid: false,
      paymentMethod: '',
      paymentRef: '',
      createdAt: new Date(now - 2 * 86400000)
    },
    {
      ref: 'FBL-100003',
      event: 'corporate',
      date: iso(today + 60),
      guests: 150,
      customer: { name: 'Nile Tech Summit', phone: '+201223456789' },
      picks: [['venue', 'giza', 2], ['catering', 'giza', 0], ['video', 'giza', 1], ['planner', 'giza', 1]],
      status: 'confirmed',
      depositPaid: true,
      paymentMethod: 'card',
      paymentRef: 'PAY-739201',
      createdAt: new Date(now - 1 * 86400000)
    }
  ];

  return specs.map(sp => {
    const items = sp.picks
      .map(([svc, gov, idx]) => {
        const p = bySvcGov(svc, gov);
        return p ? makeItem(p, idx, sp.guests) : null;
      })
      .filter(Boolean);
    const total = items.reduce((s, it) => s + it.price, 0);
    return {
      ref: sp.ref,
      event: sp.event,
      date: sp.date,
      guests: sp.guests,
      customer: sp.customer,
      items,
      total,
      deposit: Math.round(total * 0.25),
      depositPaid: sp.depositPaid,
      paymentMethod: sp.paymentMethod,
      paymentRef: sp.paymentRef,
      status: sp.status,
      createdAt: sp.createdAt
    };
  });
}

function buildSampleFeedback() {
  const now = Date.now();
  return [
    {
      _id: crypto.randomUUID(),
      type: 'idea',
      rate: 5,
      msg: 'Love the transparent package pricing across all 27 governorates!',
      name: 'Demo User',
      email: 'user@fable.eg',
      user: null,
      createdAt: new Date(now - 2 * 86400000)
    },
    {
      _id: crypto.randomUUID(),
      type: 'other',
      rate: 4,
      msg: 'Booking flow was super fast and easy to use.',
      name: 'Salma Hassan',
      email: '',
      user: null,
      createdAt: new Date(now - 86400000)
    }
  ];
}

function queryListProviders(allProviders, { service, gov, q, sort, page, limit } = {}) {
  const svc = String(service || '').trim();
  const gv = String(gov || '').trim();
  const needle = String(q || '').trim().toLowerCase();
  const sortKey = ['rec', 'lo', 'hi'].includes(sort) ? sort : 'rec';
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));
  const safePage = Math.max(1, parseInt(page, 10) || 1);

  let list = allProviders.filter(p => {
    if (svc && p.service !== svc) return false;
    if (gv && p.gov !== gv) return false;
    if (needle) {
      const hay = `${p.name} ${p.area} ${p.gov} ${p.service}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const basePrice = p => (p.packages && p.packages[0] ? p.packages[0].price : 0);
  list = list.slice().sort((a, b) => {
    if (sortKey === 'lo') return basePrice(a) - basePrice(b) || a.pid - b.pid;
    if (sortKey === 'hi') return basePrice(b) - basePrice(a) || a.pid - b.pid;
    return (b.rating - a.rating) || (b.reviewCount - a.reviewCount) || (a.pid - b.pid);
  });

  const total = list.length;
  const pages = Math.ceil(total / safeLimit);
  const start = (safePage - 1) * safeLimit;
  const items = list.slice(start, start + safeLimit).map(p => ({
    pid: p.pid,
    id: p.pid,
    service: p.service,
    name: p.name,
    area: p.area,
    gov: p.gov,
    maps: p.maps,
    rating: p.rating,
    reviewCount: p.reviewCount,
    capacity: p.capacity,
    packages: p.packages,
    blocked: p.blocked,
    photos: p.photos
  }));

  return { items, total, page: safePage, pages, limit: safeLimit };
}

function computeAdminStats({ eventsCount, servicesCount, providersCount, reviewsCount, bookings, usersCount, feedbackCount }) {
  let totalRev = 0;
  let depositsPaid = 0;
  const bookingsByEvent = {};
  const bookingsByStatus = { pending: 0, confirmed: 0, cancelled: 0 };
  const provMap = new Map();

  for (const bk of bookings) {
    const st = bk.status || 'pending';
    bookingsByStatus[st] = (bookingsByStatus[st] || 0) + 1;
    if (bk.event) bookingsByEvent[bk.event] = (bookingsByEvent[bk.event] || 0) + 1;

    if (st !== 'cancelled') {
      totalRev += Number(bk.total) || 0;
      if (bk.depositPaid) depositsPaid += Number(bk.deposit) || 0;
    }

    for (const it of (bk.items || [])) {
      const entry = provMap.get(it.pid) || {
        pid: it.pid,
        name: it.providerName || `Provider #${it.pid}`,
        service: it.service || '',
        bookings: 0,
        revenue: 0
      };
      entry.bookings += 1;
      if (st !== 'cancelled') entry.revenue += Number(it.price) || 0;
      provMap.set(it.pid, entry);
    }
  }

  const topProviders = Array.from(provMap.values())
    .sort((a, b) => b.bookings - a.bookings || b.revenue - a.revenue || a.pid - b.pid)
    .slice(0, 10);

  return {
    counts: {
      events: eventsCount,
      services: servicesCount,
      providers: providersCount,
      reviews: reviewsCount,
      bookings: bookings.length,
      users: usersCount,
      feedback: feedbackCount
    },
    revenue: {
      total: totalRev,
      depositsPaid
    },
    bookingsByEvent,
    bookingsByStatus,
    topProviders
  };
}

/** Creates an in-memory store seeded from catalog.js for running without MongoDB. */
function createMemStore() {
  const today = Math.floor(Date.now() / 864e5);
  const catalog = buildCatalog(today);
  const { events, services, providers, reviews } = catalog;
  const bookings = new Map();
  buildSampleBookings(catalog, today).forEach(bk => bookings.set(bk.ref, bk));
  const users = buildDemoUsers();
  const feedbacks = buildSampleFeedback();

  return {
    getCatalogData: async () => [events, services, providers, reviews],
    queryProviders: async params => queryListProviders(providers, params),
    findProvider: async pid => providers.find(p => p.pid === pid) || null,
    findReviewsByPid: async pid => reviews.filter(r => r.pid === pid),
    findEvent: async key => events.find(e => e.key === key) || null,
    findService: async key => services.find(s => s.key === key) || null,
    reserveProviderDate: async (pid, date) => {
      const p = providers.find(x => x.pid === pid);
      if (!p || p.blocked.includes(date)) return false;
      p.blocked.push(date);
      return true;
    },
    releaseProviderDates: async (pids, date) => {
      pids.forEach(pid => {
        const p = providers.find(x => x.pid === pid);
        if (p) p.blocked = p.blocked.filter(d => d !== date);
      });
    },
    createBooking: async data => {
      const bk = { ...data, status: 'pending', depositPaid: false, createdAt: new Date() };
      bookings.set(bk.ref, bk);
      return bk;
    },
    findBooking: async ref => bookings.get(ref) || null,
    saveBooking: async bk => { bookings.set(bk.ref, bk); return bk; },
    listBookings: async () => Array.from(bookings.values()).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    findUserByToken: async tk => users.find(u => u.tokens.includes(tk)) || null,
    findUserByEmail: async email => users.find(u => u.email === email) || null,
    createUser: async data => {
      const u = { _id: crypto.randomUUID(), role: 'user', ...data, createdAt: new Date() };
      users.push(u);
      return u;
    },
    saveUser: async () => {},
    listUsers: async () => users.map(u => ({
      name: u.name,
      email: u.email,
      role: u.role || 'user',
      createdAt: u.createdAt
    })),
    createFeedback: async data => {
      const fb = { _id: crypto.randomUUID(), ...data, createdAt: new Date() };
      feedbacks.push(fb);
      return fb;
    },
    listFeedback: async () => feedbacks.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
    getAdminStats: async () => computeAdminStats({
      eventsCount: events.length,
      servicesCount: services.length,
      providersCount: providers.length,
      reviewsCount: reviews.length,
      bookings: Array.from(bookings.values()),
      usersCount: users.length,
      feedbackCount: feedbacks.length
    })
  };
}

module.exports = {
  hashPw,
  DEMO_ACCOUNTS,
  buildDemoUsers,
  buildSampleBookings,
  buildSampleFeedback,
  queryListProviders,
  computeAdminStats,
  createMemStore
};
