// Pure catalog builder — no MongoDB, no network. seed.js inserts what this
// builds into MongoDB; build_preview.py mirrors this file in Python, and the
// two are verified to produce identical provider data (see tests/verify_catalog.js).
// Layout: 27 governorates x 12 services x 3 providers = 972 providers, so
// every governorate has at least 3 providers for every service (and therefore
// for every event). The 72 hand-written names keep the governorate they had
// under the old 6-per-service layout (computed from their old pid); the rest
// are generated from real districts + name templates, unique by construction.
const fs = require('fs');
const path = require('path');
const { GOVS, govFor, areaFor, mapsUrl, NAME_TEMPLATES } = require('./govs');

const EV = [
  ['wedding', 'Wedding', 'venue,photo,video,makeup,hair,decor,catering,planner,dj,cakes'],
  ['engagement', 'Engagement', 'venue,decor,photo,catering,makeup,cakes'],
  ['birthday', 'Birthday', 'venue,decor,catering,cakes,photo,entertainment,supplies'],
  ['graduation', 'Graduation', 'venue,photo,catering,decor,dj,cakes'],
  ['baby', 'Baby shower', 'venue,decor,catering,cakes,photo,supplies'],
  ['corporate', 'Corporate event', 'venue,catering,photo,video,entertainment,dj,decor,planner']
];
// key, name, unit, base price, 3 package labels, 6 hand-written providers
const SV = [
  ['venue', 'Venues', '', 60000, ['Weekday', 'Weekend evening', 'Full day + setup'], ['Dokki Social Hall', 'Palm Courtyard', 'Nile Terrace', 'Skyline Rooftop', 'Alexandria Corniche Hall', 'Luxor Nile Palace']],
  ['decor', 'Decorations', '', 15000, ['Backdrop only', 'Full setup', 'Setup + florals'], ['Zeina Decor', 'Petal Works', 'Kosha Kingdom', 'Mimosa Studio', 'Bloom & Co.', 'Aswan Floral House']],
  ['catering', 'Catering', '/guest', 220, ['Buffet', 'Plated 3-course', 'Live stations'], ['Bayt El Akl', 'Chef Hanan', 'Nile Table', 'Saffron and Salt', 'Delta Kitchen', 'Red Sea Feast']],
  ['cakes', 'Cakes', '', 3500, ['Single tier', 'Two tier + dessert table', 'Custom sculpted'], ['Layer Lab', 'Cake by Dina', 'Sweet Mahrousa', 'Sugar Loft', 'Golden Crust Bakery', 'Sinai Sweets']],
  ['photo', 'Photography', '', 9000, ['3 hours', '6 hours + album', 'Full day + film'], ['Click Kareem', 'Frame Story', 'Golden Hour Co.', 'Lumen Lens', 'Shutter & Light', 'Siwa Lens Studio']],
  ['video', 'Videography', '', 14000, ['Highlight reel', 'Full coverage', 'Cinematic + drone'], ['Reel Cairo', 'Motion House', 'Cinema Nile', 'Drone and Co.', 'Frame Motion', 'Nile View Films']],
  ['makeup', 'Makeup artists', '', 2500, ['Soft glam', 'Full glam + hair', 'Group of 4'], ['Hana Makeup', 'Studio Jouri', 'Glow by Nour', 'Lamis Beauty', 'Glow Studio Alex', 'Dahab Beauty Bar']],
  ['hair', 'Hairstylists', '', 1500, ['Styling', 'Styling + veil', 'Group of 4'], ['Hair by Mai', 'Layla Styling', 'Curl Atelier', 'Salon Zein', 'Tresses Salon', 'Mansoura Hair House']],
  ['planner', 'Event planners', '', 25000, ['Day-of coordination', 'Partial planning', 'Full planning'], ['Yalla Events', 'Moments Co.', 'Plan Perfect', 'Aura Planning', 'Golden Hour Events', 'Sohag Celebrations']],
  ['dj', 'DJs and music', '', 9000, ['3 hours', '5 hours + lights', 'Live band + DJ'], ['DJ Moustafa', 'Cairo Night Sound', 'Habibi Beats', 'Sahara Sessions', 'Nile Beats', 'Sharm Sound Co.']],
  ['entertainment', 'Entertainment', '', 4000, ['Kids animator', 'Show + games', 'Full team'], ['Party Pals', 'Magic Karim', 'Fun Factory', 'Show Time Egypt', 'Happy Days Egypt', 'Hurghada Fun Team']],
  ['supplies', 'Party supplies', '', 1500, ['Starter kit', 'Themed set', 'Complete pack'], ['Confetti Corner', 'Balloon Bazaar', 'Party Box Egypt', 'Celebrate Kit', 'Party Palace', 'Zagazig Party Store']]
];
// Real photos, downloaded into public/img/ (Unsplash, free to use).
// Events: one hero/card photo each. Services: 4 photos each — the first is
// the service card, and every provider gets the same 4 rotated, so its
// card photo and its 4-photo gallery differ from the other providers.
const EVENT_IMG = {
  wedding: '/img/wedding.jpg', engagement: '/img/engagement.jpg',
  birthday: '/img/birthday.jpg', graduation: '/img/graduation.jpg',
  baby: '/img/baby.jpg', corporate: '/img/corporate.jpg'
};
const SERVICE_PHOTOS = {
  venue: ['/img/venue-1.jpg', '/img/venue-2.jpg', '/img/venue-3.jpg', '/img/venue-4.jpg'],
  decor: ['/img/decor-1.jpg', '/img/decor-2.jpg', '/img/decor-3.jpg', '/img/decor-4.jpg'],
  catering: ['/img/catering-1.jpg', '/img/catering-2.jpg', '/img/catering-3.jpg', '/img/catering-4.jpg'],
  cakes: ['/img/cakes-1.jpg', '/img/cakes-2.jpg', '/img/cakes-3.jpg', '/img/cakes-4.jpg'],
  photo: ['/img/photo-1.jpg', '/img/photo-2.jpg', '/img/photo-3.jpg', '/img/photo-4.jpg'],
  video: ['/img/video-1.jpg', '/img/video-2.jpg', '/img/video-3.jpg', '/img/video-4.jpg'],
  makeup: ['/img/makeup-1.jpg', '/img/makeup-2.jpg', '/img/makeup-3.jpg', '/img/makeup-4.jpg'],
  hair: ['/img/hair-1.jpg', '/img/hair-2.jpg', '/img/hair-3.jpg', '/img/hair-4.jpg'],
  planner: ['/img/planner-1.jpg', '/img/planner-2.jpg', '/img/planner-3.jpg', '/img/planner-4.jpg'],
  dj: ['/img/dj-1.jpg', '/img/dj-2.jpg', '/img/dj-3.jpg', '/img/dj-4.jpg'],
  entertainment: ['/img/entertainment-1.jpg', '/img/entertainment-2.jpg', '/img/entertainment-3.jpg', '/img/entertainment-4.jpg'],
  supplies: ['/img/supplies-1.jpg', '/img/supplies-2.jpg', '/img/supplies-3.jpg', '/img/supplies-4.jpg']
};
const REVIEWS = [
  ['Salma', 'وصلوا في معادهم وكل حاجة كانت مظبوطة، بجد ارتحت معاهم.'],
  ['Omar', 'Great value and an easy team to work with.'],
  ['Nada', 'نفس اللي اتفقنا عليه بالظبط، هحجز معاهم تاني.'],
  ['Karim', 'Good quality, a little slow to reply before the day.'],
  ['Dina', 'النتيجة كانت حلوة أوي، والتنظيم ممتاز.'],
  ['Ahmed', 'Professional from the first call to the last minute.'],
  ['Mona', 'السعر مناسب والتعامل سهل، أنصح بيهم جدًا.'],
  ['Sara', 'Beautiful result and fair pricing.']
];
const iso = n => new Date(n * 864e5).toISOString().slice(0, 10);

const VALID_SERVICE_KEYS = new Set(SV.map(s => s[0]));
const VALID_GOV_KEYS = new Set(GOVS.map(g => g[0]));
const PROVENANCE_FIELDS = ['sourceType', 'sourceRef', 'collectedAt', 'consentOrLicense'];
const ALLOWED_PROVIDER_SOURCE_TYPES = new Set([
  'partner_submission',
  'osm_odbl',
  'official_registry',
  'direct_consent',
  'preliminary_benchmark'
]);
const ALLOWED_REVIEW_SOURCE_TYPES = new Set([
  'verified_booking_review',
  'partner_testimonial_consent',
  'direct_consent',
  'preliminary_sample'
]);

function isValidIsoDate(val) {
  if (typeof val !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(val.trim())) return false;
  const parsed = Date.parse(val.trim());
  return Number.isFinite(parsed);
}

const DEFAULT_PROVIDERS_PATH = path.join(__dirname, 'data', 'providers.real.json');
const DEFAULT_REVIEWS_PATH = path.join(__dirname, 'data', 'reviews.real.json');

function readJsonArray(filePath, key) {
  if (!fs.existsSync(filePath)) return [];
  const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const arr = raw && Array.isArray(raw[key]) ? raw[key] : [];
  return arr;
}

function readBundledDefaultArray(filePath, key, requireFn) {
  const fromDisk = readJsonArray(filePath, key);
  if (fromDisk.length || fs.existsSync(filePath)) return fromDisk;
  try {
    const raw = requireFn();
    return raw && Array.isArray(raw[key]) ? raw[key] : [];
  } catch {
    return [];
  }
}

function loadRealDataset(baseDir) {
  const useDefaultPaths = !baseDir;
  const providersPath = useDefaultPaths
    ? DEFAULT_PROVIDERS_PATH
    : path.join(baseDir, 'data', 'providers.real.json');
  const reviewsPath = useDefaultPaths
    ? DEFAULT_REVIEWS_PATH
    : path.join(baseDir, 'data', 'reviews.real.json');
  // Static require() calls inside the fallback ensure serverless bundlers (e.g. Vercel @vercel/nft)
  // always trace and include data/*.real.json in the deployment bundle.
  const rawProviders = useDefaultPaths
    ? readBundledDefaultArray(providersPath, 'providers', () => require('./data/providers.real.json'))
    : readJsonArray(providersPath, 'providers');
  if (!rawProviders.length) return null;

  const rawReviews = useDefaultPaths
    ? readBundledDefaultArray(reviewsPath, 'reviews', () => require('./data/reviews.real.json'))
    : readJsonArray(reviewsPath, 'reviews');
  const seenPids = new Set();
  const providers = rawProviders.map((entry, idx) => {
    const serviceKey = String(entry.serviceKey || entry.service || '').trim();
    const governorateKey = String(entry.governorateKey || entry.gov || '').trim();
    const name = String(entry.name || '').trim();
    const district = String(entry.district || entry.area || '').trim();

    if (!VALID_SERVICE_KEYS.has(serviceKey)) {
      throw new Error(`Invalid serviceKey "${serviceKey}" at providers[${idx}] in data/providers.real.json`);
    }
    if (!VALID_GOV_KEYS.has(governorateKey)) {
      throw new Error(`Invalid governorateKey "${governorateKey}" at providers[${idx}] in data/providers.real.json`);
    }
    if (!name || name.startsWith('REPLACE_WITH_')) {
      throw new Error(`Missing or placeholder provider name at providers[${idx}] in data/providers.real.json`);
    }
    if (!district) {
      throw new Error(`Missing district/area at providers[${idx}] in data/providers.real.json`);
    }
    if (!Array.isArray(entry.packages) || !entry.packages.length) {
      throw new Error(`Missing packages array at providers[${idx}] in data/providers.real.json`);
    }
    for (const field of PROVENANCE_FIELDS) {
      const val = String((entry && entry[field]) || '').trim();
      if (!val || val.includes('REPLACE_WITH_')) {
        throw new Error(`Missing or placeholder provenance field "${field}" at providers[${idx}] in data/providers.real.json`);
      }
    }
    if (!ALLOWED_PROVIDER_SOURCE_TYPES.has(String(entry.sourceType).trim())) {
      throw new Error(`Invalid sourceType "${entry.sourceType}" at providers[${idx}] in data/providers.real.json`);
    }
    if (!isValidIsoDate(entry.collectedAt)) {
      throw new Error(`Invalid collectedAt date "${entry.collectedAt}" at providers[${idx}] in data/providers.real.json`);
    }

    const pid = Number.isInteger(entry.pid) ? entry.pid : idx;
    if (seenPids.has(pid)) {
      throw new Error(`Duplicate provider pid ${pid} in data/providers.real.json`);
    }
    seenPids.add(pid);

    const packages = entry.packages.map((pk, pIdx) => {
      const label = String((pk && pk.label) || '').trim();
      const price = Number(pk && pk.price);
      if (!label || !Number.isFinite(price) || price < 0) {
        throw new Error(`Invalid package[${pIdx}] for provider pid ${pid} in data/providers.real.json`);
      }
      return { label, price };
    });

    const photos = Array.isArray(entry.photos) && entry.photos.length
      ? entry.photos.map(String)
      : SERVICE_PHOTOS[serviceKey];

    return {
      pid,
      service: serviceKey,
      name,
      gov: governorateKey,
      area: district,
      maps: entry.maps ? String(entry.maps) : mapsUrl(name, district, governorateKey),
      rating: Number.isFinite(Number(entry.rating)) ? Number(entry.rating) : null,
      reviewCount: Number.isFinite(Number(entry.reviewCount)) ? Number(entry.reviewCount) : null,
      capacity: Number.isFinite(Number(entry.capacity)) && Number(entry.capacity) > 0 ? Number(entry.capacity) : 100,
      packages,
      blocked: Array.isArray(entry.blocked) ? entry.blocked.map(String) : [],
      photos
    };
  });

  const reviewsByPid = new Map();
  const reviews = rawReviews.map((rev, idx) => {
    const pid = Number(rev.pid);
    const author = String(rev.author || '').trim();
    const text = String(rev.text || '').trim();
    const rating = Number(rev.rating);
    if (!seenPids.has(pid)) {
      throw new Error(`Review[${idx}] references unknown provider pid ${rev.pid} in data/reviews.real.json`);
    }
    if (!author || author.startsWith('REPLACE_WITH_') || !text || text.startsWith('REPLACE_WITH_') || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      throw new Error(`Invalid review[${idx}] in data/reviews.real.json`);
    }
    for (const field of PROVENANCE_FIELDS) {
      const val = String((rev && rev[field]) || '').trim();
      if (!val || val.includes('REPLACE_WITH_')) {
        throw new Error(`Missing or placeholder provenance field "${field}" at reviews[${idx}] in data/reviews.real.json`);
      }
    }
    if (!ALLOWED_REVIEW_SOURCE_TYPES.has(String(rev.sourceType).trim())) {
      throw new Error(`Invalid sourceType "${rev.sourceType}" at reviews[${idx}] in data/reviews.real.json`);
    }
    if (!isValidIsoDate(rev.collectedAt)) {
      throw new Error(`Invalid collectedAt date "${rev.collectedAt}" at reviews[${idx}] in data/reviews.real.json`);
    }
    const clean = { pid, author, text, rating: Math.round(rating) };
    if (!reviewsByPid.has(pid)) reviewsByPid.set(pid, []);
    reviewsByPid.get(pid).push(clean);
    return clean;
  });

  providers.forEach(p => {
    const linked = reviewsByPid.get(p.pid) || [];
    if (p.reviewCount === null) p.reviewCount = linked.length;
    if (p.rating === null) {
      p.rating = linked.length
        ? +(linked.reduce((sum, r) => sum + r.rating, 0) / linked.length).toFixed(1)
        : 5.0;
    }
  });

  return { providers, reviews };
}

// today: days since epoch (UTC). Blocked dates cover the next 120 days — the
// default event date is today+75, so it is always inside the window.
function buildCatalog(today, baseDir) {
  const baseCatalog = {
    governorates: GOVS.map(([key, name, nameAr]) => ({ key, name, nameAr })),
    events: EV.map(([key, name, s], order) => ({ key, name, order, services: s.split(','), image: EVENT_IMG[key] })),
    services: SV.map(([key, name, unit, base, labels], order) => ({ key, name, order, unit, base, labels, image: SERVICE_PHOTOS[key][0] }))
  };

  if (process.env.USE_SYNTHETIC_SEED !== '1') {
    const real = loadRealDataset(baseDir);
    if (!real) {
      throw new Error(
        'Real dataset (data/providers.real.json) is missing or empty. ' +
        'Ensure data/*.real.json is bundled in deployment, or set USE_SYNTHETIC_SEED=1 explicitly.'
      );
    }
    return { ...baseCatalog, providers: real.providers, reviews: real.reviews, source: 'real' };
  }
  // Hand-written names keep their governorate from the old layout (old pid).
  const handwritten = {};
  SV.forEach(([key, , , , , names], si) => names.forEach((name, j) => {
    const oldPid = si * 6 + j, gov = govFor(oldPid, name);
    (handwritten[key + '|' + gov] = handwritten[key + '|' + gov] || [])
      .push({ name, area: areaFor(gov, oldPid) });
  }));
  const usedNames = new Set();
  Object.values(handwritten).flat().forEach(h => usedNames.add(h.name));

  const providers = [], reviews = [];
  SV.forEach(([key, , , base, labels]) => {
    GOVS.forEach(([gov, , , districts, factor]) => {
      const slots = (handwritten[key + '|' + gov] || []).map(h => ({ name: h.name, area: h.area }));
      const usedAreas = new Set(slots.map(s => s.area));
      const candidates = [];
      districts.forEach(d => NAME_TEMPLATES[key].forEach(t => candidates.push([d, t])));
      while (slots.length < 3) {
        let idx = candidates.findIndex(([d, t]) => !usedAreas.has(d) && !usedNames.has(t.replace('{p}', d)));
        if (idx < 0) idx = candidates.findIndex(([d, t]) => !usedNames.has(t.replace('{p}', d)));
        if (idx < 0) break; // cannot happen: >=12 candidates per pair, <=3 needed
        const [d, t] = candidates.splice(idx, 1)[0];
        const name = t.replace('{p}', d);
        usedNames.add(name); usedAreas.add(d);
        slots.push({ name, area: d });
      }
      slots.forEach(({ name, area }, k) => {
        const pid = providers.length, tier = [0.9, 1.1, 1.35][k], blocked = [];
        for (let d = 0; d < 120; d++) if (((today + d) * 3 + pid * 5) % 7 === 0) blocked.push(iso(today + d));
        providers.push({
          pid, service: key, name, gov, area, maps: mapsUrl(name, area, gov),
          rating: +(4.2 + pid * 37 % 8 / 10).toFixed(1), reviewCount: 18 + pid * 13 % 90, capacity: 80 + pid % 6 * 90,
          packages: labels.map((label, x) => ({ label, price: Math.round(base * tier * factor * [1, 1.7, 2.6][x] / 100) * 100 })),
          blocked, photos: [0, 1, 2, 3].map(i => SERVICE_PHOTOS[key][(pid + i) % 4])
        });
        [0, 1, 2].forEach(i => { const [author, text] = REVIEWS[(pid + i) % 8]; reviews.push({ pid, author, text, rating: i === 2 ? 4 : 5 }); });
      });
    });
  });
  return {
    ...baseCatalog,
    providers, reviews, source: 'synthetic'
  };
}

module.exports = {
  EV,
  SV,
  EVENT_IMG,
  SERVICE_PHOTOS,
  REVIEWS,
  VALID_SERVICE_KEYS,
  VALID_GOV_KEYS,
  PROVENANCE_FIELDS,
  ALLOWED_PROVIDER_SOURCE_TYPES,
  ALLOWED_REVIEW_SOURCE_TYPES,
  isValidIsoDate,
  buildCatalog,
  loadRealDataset
};
