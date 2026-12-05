// All 27 governorates of Egypt — [key, English name, Arabic name, real districts, price factor].
// The factor is relative to Cairo/Giza (1.0): remote governorates are cheaper,
// which is how pricing really works across Egypt. Shared by seed.js and
// server.js so the seeded MongoDB data and the catalog the site serves always
// agree. build_preview.py keeps a mirror of this list.
const GOVS = [
  ['cairo', 'Cairo', 'القاهرة', ['Zamalek', 'Maadi', 'New Cairo', 'Nasr City', 'Heliopolis'], 1.0],
  ['giza', 'Giza', 'الجيزة', ['Dokki', 'Mohandessin', 'Sheikh Zayed', '6th of October'], 1.0],
  ['alex', 'Alexandria', 'الإسكندرية', ['Sidi Gaber', 'Smouha', 'Miami', 'Stanley'], 0.95],
  ['qalyubia', 'Qalyubia', 'القليوبية', ['Banha', 'Shubra El Kheima', 'Qalyub'], 0.85],
  ['portsaid', 'Port Said', 'بورسعيد', ['Port Fouad', 'El Arab', 'El Manakh'], 0.85],
  ['suez', 'Suez', 'السويس', ['El Arbaeen', 'Attaka', 'Faisal'], 0.85],
  ['ismailia', 'Ismailia', 'الإسماعيلية', ['Ismailia City', 'Fayed', 'Qantara'], 0.85],
  ['fayoum', 'Fayoum', 'الفيوم', ['Fayoum City', 'Tamiya', 'Sinnuris'], 0.75],
  ['benisuef', 'Beni Suef', 'بني سويف', ['Beni Suef City', 'El Wasta', 'Nasser'], 0.75],
  ['minya', 'Minya', 'المنيا', ['Minya City', 'Mallawi', 'Samalut'], 0.75],
  ['assiut', 'Assiut', 'أسيوط', ['Assiut City', 'Manfalut', 'Dayrut'], 0.75],
  ['sohag', 'Sohag', 'سوهاج', ['Sohag City', 'Tahta', 'Akhmim'], 0.75],
  ['qena', 'Qena', 'قنا', ['Qena City', 'Nag Hammadi', 'Qus'], 0.75],
  ['luxor', 'Luxor', 'الأقصر', ['Luxor City', 'Karnak', 'Esna'], 0.7],
  ['aswan', 'Aswan', 'أسوان', ['Aswan City', 'Edfu', 'Kom Ombo'], 0.7],
  ['redsea', 'Red Sea', 'البحر الأحمر', ['Hurghada', 'El Gouna', 'Marsa Alam'], 0.7],
  ['newvalley', 'New Valley', 'الوادي الجديد', ['Kharga', 'Dakhla', 'Farafra'], 0.65],
  ['matrouh', 'Matrouh', 'مطروح', ['Marsa Matrouh', 'El Alamein', 'Siwa'], 0.65],
  ['northsinai', 'North Sinai', 'شمال سيناء', ['Arish', 'Bir El Abd', 'Sheikh Zuweid'], 0.65],
  ['southsinai', 'South Sinai', 'جنوب سيناء', ['Sharm El Sheikh', 'Dahab', 'Nuweiba'], 0.65],
  ['dakahlia', 'Dakahlia', 'الدقهلية', ['Mansoura', 'Talkha', 'Mit Ghamr'], 0.85],
  ['damietta', 'Damietta', 'دمياط', ['Damietta City', 'Ras El Bar', 'New Damietta'], 0.85],
  ['sharqia', 'Sharqia', 'الشرقية', ['Zagazig', '10th of Ramadan', 'Belbeis'], 0.85],
  ['gharbia', 'Gharbia', 'الغربية', ['Tanta', 'El Mahalla El Kubra', 'Kafr El Zayat'], 0.85],
  ['monufia', 'Monufia', 'المنوفية', ['Shebin El Kom', 'Menouf', 'Sadat City'], 0.85],
  ['beheira', 'Beheira', 'البحيرة', ['Damanhour', 'Kafr El Dawwar', 'Rosetta'], 0.85],
  ['kafr', 'Kafr El Sheikh', 'كفر الشيخ', ['Kafr El Sheikh City', 'Desouk', 'Baltim'], 0.75]
];

// Name templates for generated providers — {p} is a real district of the
// governorate, so every generated name is a plausible local business and
// unique by construction (districts never repeat across governorates).
const NAME_TEMPLATES = {
  venue: ['{p} Grand Hall', '{p} Royal Hall', '{p} Garden Hall', '{p} Palace Hall'],
  decor: ['{p} Decor House', '{p} Floral Studio', '{p} Bloom Studio', '{p} Event Decor'],
  catering: ['{p} Kitchen', '{p} Table', '{p} Feast House', '{p} Catering Co.'],
  cakes: ['{p} Cake House', '{p} Sweet Lab', '{p} Bakery', '{p} Cake Studio'],
  photo: ['{p} Lens Studio', '{p} Photography', '{p} Frame Studio', '{p} Photo House'],
  video: ['{p} Films', '{p} Motion Studio', '{p} Video House', '{p} Reel Studio'],
  makeup: ['{p} Beauty Studio', '{p} Glam House', '{p} Makeup Atelier', '{p} Glow Studio'],
  hair: ['{p} Hair Studio', '{p} Salon', '{p} Hair House', '{p} Styling Lounge'],
  planner: ['{p} Events', '{p} Planning Co.', '{p} Moments', '{p} Event Studio'],
  dj: ['{p} Sound', '{p} Beats', '{p} Music House', '{p} DJ Studio'],
  entertainment: ['{p} Fun House', '{p} Party Team', '{p} Show House', '{p} Magic Studio'],
  supplies: ['{p} Party Store', '{p} Celebration Shop', '{p} Balloon House', '{p} Party Box']
};

// Provider names tied to a place stay in that governorate; every other
// provider is spread across all 27 by a stride (7 is coprime with 27,
// so pid*7 mod 27 hits every governorate).
const GOV_PIN = {
  'Dokki Social Hall': 'giza', 'Cairo Night Sound': 'cairo', 'Reel Cairo': 'cairo',
  'Cinema Nile': 'cairo', 'Nile Table': 'cairo',
  'Alexandria Corniche Hall': 'alex', 'Luxor Nile Palace': 'luxor',
  'Aswan Floral House': 'aswan', 'Red Sea Feast': 'redsea', 'Sinai Sweets': 'southsinai',
  'Siwa Lens Studio': 'matrouh', 'Glow Studio Alex': 'alex', 'Dahab Beauty Bar': 'southsinai',
  'Mansoura Hair House': 'dakahlia', 'Sohag Celebrations': 'sohag',
  'Sharm Sound Co.': 'southsinai', 'Hurghada Fun Team': 'redsea',
  'Zagazig Party Store': 'sharqia', 'Delta Kitchen': 'gharbia',
  'Bloom & Co.': 'benisuef'  // keeps every governorate covered
};

function govFor(pid, name) {
  if (GOV_PIN[name]) return GOV_PIN[name];
  return GOVS[(pid * 7) % GOVS.length][0];
}
function areaFor(gov, pid) {
  const g = GOVS.find(x => x[0] === gov);
  return g[3][pid % g[3].length];
}
function mapsUrl(name, area, gov) {
  const g = GOVS.find(x => x[0] === gov);
  return 'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(name + ', ' + area + ', ' + g[1] + ', Egypt');
}

module.exports = { GOVS, GOV_PIN, govFor, areaFor, mapsUrl, NAME_TEMPLATES };
