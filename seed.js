require('dotenv').config();
const mongoose = require('mongoose');
const { Event, Service, Provider, Review, Booking, User, Feedback } = require('./models');
const { buildCatalog } = require('./catalog');
const { DEMO_ACCOUNTS, buildDemoUsers, buildSampleBookings, buildSampleFeedback } = require('./mem-store');
const { auditRealDataset, formatAuditReport } = require('./scripts/audit-data');

(async () => {
  const audit = auditRealDataset();
  console.log(formatAuditReport(audit));
  if (audit.activeMode === 'real' && audit.hasErrors) {
    throw new Error('Aborting seed: resolve validation errors in data/*.real.json before seeding MongoDB.');
  }
  const mongoUri = (process.env.MONGODB_URI || process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/planora').trim();
  await mongoose.connect(mongoUri);
  await Promise.all([Event, Service, Provider, Review].map(M => M.deleteMany({})));
  const today = Math.floor(Date.now() / 864e5);
  const catalog = buildCatalog(today);
  const { events, services, providers, reviews, source } = catalog;
  await Event.insertMany(events);
  await Service.insertMany(services);
  await Provider.insertMany(providers);
  await Review.insertMany(reviews);

  const demoEmails = DEMO_ACCOUNTS.map(a => a.email);
  await User.deleteMany({ email: { $in: demoEmails } });
  const defaultProviderPids = providers.slice(0, 3).map(p => p.pid);
  const demoUsers = buildDemoUsers(defaultProviderPids).map(({ _id, ...u }) => u);
  await User.insertMany(demoUsers);

  const sampleBookings = buildSampleBookings(catalog, today, defaultProviderPids);
  const sampleRefs = sampleBookings.map(b => b.ref);
  await Booking.deleteMany({ ref: { $in: sampleRefs } });
  await Booking.insertMany(sampleBookings);

  const existingFeedbackCount = await Feedback.countDocuments();
  let seededFeedbackCount = 0;
  if (existingFeedbackCount === 0) {
    const sampleFeedback = buildSampleFeedback().map(({ _id, ...fb }) => fb);
    await Feedback.insertMany(sampleFeedback);
    seededFeedbackCount = sampleFeedback.length;
  }

  console.log(
    `Seeded [${source}] ${events.length} events, ${services.length} services, ` +
    `${providers.length} providers, ${reviews.length} reviews, ${demoUsers.length} demo accounts, ` +
    `${sampleBookings.length} sample bookings` +
    (seededFeedbackCount ? `, ${seededFeedbackCount} sample feedback` : '')
  );
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
