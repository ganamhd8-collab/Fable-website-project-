require('dotenv').config();
const mongoose = require('mongoose');
const { Event, Service, Provider, Review, User } = require('./models');
const { buildCatalog } = require('./catalog');
const { DEMO_ACCOUNTS, buildDemoUsers } = require('./mem-store');

(async () => {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/planora');
  await Promise.all([Event, Service, Provider, Review].map(M => M.deleteMany({})));
  const today = Math.floor(Date.now() / 864e5);
  const { events, services, providers, reviews } = buildCatalog(today);
  await Event.insertMany(events);
  await Service.insertMany(services);
  await Provider.insertMany(providers);
  await Review.insertMany(reviews);

  const demoEmails = DEMO_ACCOUNTS.map(a => a.email);
  await User.deleteMany({ email: { $in: demoEmails } });
  const demoUsers = buildDemoUsers().map(({ _id, ...u }) => u);
  await User.insertMany(demoUsers);

  console.log(
    `Seeded ${events.length} events, ${services.length} services, ` +
    `${providers.length} providers, ${reviews.length} reviews, ${demoUsers.length} demo accounts`
  );
  await mongoose.disconnect();
})().catch(e => { console.error(e); process.exit(1); });
