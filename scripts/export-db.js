const fs = require('fs');
const path = require('path');
const { buildCatalog } = require('../catalog');
const { buildDemoUsers, buildSampleBookings, buildSampleFeedback } = require('../mem-store');

const today = Math.floor(Date.now() / 864e5);
const catalog = buildCatalog(today);
const users = buildDemoUsers().map(({ _id, tokens, ...u }) => ({
  name: u.name,
  email: u.email,
  role: u.role,
  salt: u.salt,
  hash: u.hash,
  createdAt: u.createdAt.toISOString()
}));
const bookings = buildSampleBookings(catalog, today).map(bk => ({
  ...bk,
  createdAt: bk.createdAt.toISOString()
}));
const feedback = buildSampleFeedback().map(fb => ({
  ...fb,
  createdAt: fb.createdAt.toISOString()
}));

const outDir = path.join(__dirname, '..', 'database');
fs.mkdirSync(outDir, { recursive: true });
const outFile = path.join(outDir, 'fable-db.json');

const payload = {
  exportedAt: new Date().toISOString(),
  service: 'FABLE',
  version: '1.0.0',
  counts: {
    governorates: catalog.governorates.length,
    events: catalog.events.length,
    services: catalog.services.length,
    providers: catalog.providers.length,
    reviews: catalog.reviews.length,
    users: users.length,
    bookings: bookings.length,
    feedback: feedback.length
  },
  governorates: catalog.governorates,
  events: catalog.events,
  services: catalog.services,
  providers: catalog.providers,
  reviews: catalog.reviews,
  users,
  bookings,
  feedback
};

fs.writeFileSync(outFile, JSON.stringify(payload, null, 2), 'utf8');
console.log(
  `Exported FABLE database to ${outFile} ` +
  `(${catalog.events.length} events, ${catalog.services.length} services, ` +
  `${catalog.providers.length} providers, ${catalog.reviews.length} reviews, ` +
  `${users.length} users, ${bookings.length} bookings, ${feedback.length} feedback)`
);
