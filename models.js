const m = require('mongoose');
const { Schema } = m;
const str = { type: String, default: '' };

const Event = m.model('Event', new Schema({
  key: { type: String, unique: true }, name: String, order: Number,
  services: [String], image: str            // image: e.g. /img/wedding.jpg
}));

const Service = m.model('Service', new Schema({
  key: { type: String, unique: true }, name: String, order: Number,
  unit: str,                                 // '' = flat price, '/guest' = per guest
  base: Number, labels: [String], image: str
}));

const Provider = m.model('Provider', new Schema({
  pid: { type: Number, unique: true }, service: { type: String, index: true },
  name: String, area: String, gov: String, maps: String, rating: Number, reviewCount: Number, capacity: Number,
  packages: [{ _id: false, label: String, price: Number }],
  blocked: [String],                         // booked or unavailable dates (YYYY-MM-DD)
  photos: [String]                           // first photo is the card image
}));

const Review = m.model('Review', new Schema({
  pid: { type: Number, index: true }, author: String, rating: Number, text: String
}, { timestamps: true }));

const Booking = m.model('Booking', new Schema({
  ref: { type: String, unique: true }, event: String, date: String, guests: Number,
  userId: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  userEmail: { type: String, default: '', lowercase: true, trim: true, index: true },
  customer: { name: String, phone: String },
  items: [{ _id: false, pid: Number, service: String, providerName: String, packageLabel: String, price: Number }],
  depositPaid: {type:Boolean, default:false}, paymentMethod: String, paymentRef: String,
  total: Number, deposit: Number, status: { type: String, default: 'pending' }
}, { timestamps: true }));

// Accounts: password is stored as a salted PBKDF2 hash, never in plain text.
// tokens are random login tokens issued on signup/login; the frontend sends one
// as `Authorization: Bearer <token>` when it posts feedback.
const User = m.model('User', new Schema({
  name: String, email: { type: String, unique: true, lowercase: true, trim: true },
  role: { type: String, enum: ['admin', 'provider', 'user'], default: 'user' },
  providerPids: { type: [Number], default: [] },
  salt: String, hash: String, tokens: [String]
}, { timestamps: true }));

const Feedback = m.model('Feedback', new Schema({
  type: { type: String, enum: ['bug', 'idea', 'other'], default: 'other' },
  rate: { type: Number, min: 1, max: 5, default: 5 },
  msg: String, name: String, email: String,
  user: { type: Schema.Types.ObjectId, ref: 'User' }
}, { timestamps: true }));

module.exports = { Event, Service, Provider, Review, Booking, User, Feedback };
