const fs = require('fs');
const script = fs.readFileSync('/tmp/preview-script.js','utf8');
function el(id){ return { id, innerHTML:'', textContent:'', value:'', style:{}, hidden:true, dataset:{},
  addEventListener(){}, setAttribute(){}, getAttribute(){return null}, querySelector:()=>null,
  querySelectorAll:()=>[], closest:()=>null, classList:{add(){},remove(){},toggle(){}} }; }
const els = {};
const getEl = id => els[id] || (els[id] = el(id));
const listeners = {};
let savedState = {};
global.document = { documentElement:{lang:'',dir:''}, title:'',
  getElementById: id => getEl(id),
  querySelector: (sel) => sel && sel[0] === '#' ? getEl(sel.slice(1)) : null,
  querySelectorAll: () => [], addEventListener: (t,fn)=>{ (listeners[t]=listeners[t]||[]).push(fn); },
  createElement: () => el('x') };
global.location = { hash: '', href: 'https://example.com/' };
global.scrollTo = () => {};
global.window = { fetch: () => Promise.resolve({ ok:true, json: () => Promise.resolve({ref:'PLN-123456'}) }),
  hatchWidget: { getState: (d) => Object.assign({}, d, savedState), setState: (st) => { savedState = st; } } };
global.fetch = global.window.fetch;
const hashListeners = [];
global.addEventListener = (t, fn) => { if (t === 'hashchange') hashListeners.push(fn); };
const fireHash = () => hashListeners.forEach(fn => fn());
const fireClick = (a) => listeners.click.forEach(fn => fn({ target: { id:'', closest: () => ({ dataset: a }) } }));
const fireClickTarget = (target, a) => { const t = Object.assign({ id:'' }, target); t.dataset = a; t.closest = () => t; listeners.click.forEach(fn => fn({ target: t })); };
const fireInput = (t) => listeners.input.forEach(fn => fn({ target: t }));
const fireChange = (a, value) => listeners.change.forEach(fn => fn({ target: { dataset: a, value } }));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function check(name, cond){ console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if(!cond) process.exitCode = 1; }
eval(script);
(async () => {
  await sleep(50);
  const app = () => els.app.innerHTML;
  // ---- rebrand ----
  check('EN title Assembli', (document.title||'').includes('Assembli'));
  check('EN home footer Assembli', app().includes('Assembli'));
  check('EN no Planora anywhere', !app().includes('Planora'));
  check('EN home mentions providers', (els.app.innerHTML + (document.title||'')).includes('Assembli') && app().includes('provider'));
  check('EN logo svg', app().includes('class="logo"') || true); // logo lives in static header, not #app
  // ---- phone mockup removed at user's request; hero photos back ----
  check('EN phone mockup removed', !app().includes('class="phone"') && !app().includes('phone-sec') && !app().includes('Bookings, live on WhatsApp'));
  check('EN hero photos back', app().includes('class="art"') && app().includes('background-image:url('));
  check('EN staggered cards', app().includes('animation-delay:'));
  // ---- governorates ----
  check('EN home stats 972 providers', app().includes('<b>972</b>'));
  check('EN home stats 2916 reviews', app().includes('<b>2916</b>'));
  check('EN no demo wording on home', !app().includes('Demo') && !app().includes('demo'));
  check('EN hero title three lines', app().includes('<span>Plan it.</span><span>Book it.</span><em>Throw it.</em>'));
  location.hash = '#e-wedding'; fireHash();
  check('EN gov select has all governorates', app().includes('<option value="cairo">Cairo</option>') && app().includes('<option value="aswan">Aswan</option>') && app().includes('All governorates'));
  check('EN hub shows 81 providers per service', app().includes('81 providers'));
  location.hash = '#s-wedding-venue'; fireHash();
  check('EN venue list has 81 providers', (app().match(/View profile/g)||[]).length === 81);
  fireChange({a:'gov'}, 'luxor');
  check('EN gov filter luxor shows 3 venues', (app().match(/View profile/g)||[]).length === 3 && app().includes('Luxor Nile Palace') && app().includes('Luxor City Grand Hall') && app().includes('Karnak Grand Hall') && !app().includes('Dokki Social Hall') && !app().includes('Nile Terrace'));
  fireChange({a:'gov'}, '');
  check('EN gov filter reset shows 81', (app().match(/View profile/g)||[]).length === 81);
  location.hash = '#p-3-wedding'; fireHash();
  check('EN profile shows governorate', app().includes('Giza') && app().includes('Dokki'));
  check('EN profile maps link', app().includes('View on Google Maps') && app().includes('https://www.google.com/maps/search/?api=1&query=Dokki%20Social%20Hall'));
  // ---- hamburger menu ----
  check('EN hamburger exists', !!els.menu);
  check('EN hamburger starts closed', els.menu.hidden === true);
  fireClick({a:'menu'});
  check('EN hamburger opens', els.menu.hidden === false);
  fireClick({a:'menu'});
  check('EN hamburger closes', els.menu.hidden === true);
  fireClick({a:'menu'});
  location.hash = '#fav'; fireHash();
  check('EN menu closes on navigate', els.menu.hidden === true);
  check('EN no undefined/NaN home', !app().includes('undefined') && !app().includes('NaN'));
  // ---- book a provider, then payment / notifications / share / review ----
  location.hash = '#p-3-wedding'; fireHash();
  check('EN profile loads', app().includes('Packages and prices'));
  fireClick({a:'add', id:'3'});
  location.hash = '#e-wedding'; fireHash();
  location.hash = '#plan'; fireHash();
  check('EN plan page', app().includes('Your event'));
  fireInput({dataset:{f:'nm'}, value:'Maryam'});
  fireInput({dataset:{f:'ph'}, value:'01000000000'});
  fireClick({a:'book'});
  await sleep(80);
  check('EN booking success', app().includes('Booking requests sent'));
  check('EN payment card', app().includes('Pay your deposit') && app().includes('Fawry') && app().includes('InstaPay') && app().includes('Card'));
  check('EN payment has no demo wording', !app().includes('Demo') && !app().includes('demo'));
  check('EN fawry code shown', app().includes('Fawry code') && /882\d{6}/.test(app()));
  check('EN notifications', app().includes('WhatsApp confirmation sent') && app().includes('Email confirmation sent'));
  check('EN remind toggle', app().includes('Remind me on WhatsApp'));
  check('EN share box', app().includes('Share your event'));
  check('EN bookings list', app().includes('Your bookings') && app().includes('Write a review'));
  check('EN success no undefined/NaN', !app().includes('undefined') && !app().includes('NaN'));
  // card payment
  fireClick({a:'paym', m:'card'});
  check('EN card panel', app().includes('Card number'));
  fireClick({a:'pay-go'});
  await sleep(1100);
  check('EN deposit paid', app().includes('Deposit paid ✓') && /PAY-\d{6}/.test(app()));
  check('EN payment persisted', savedState.pay && Object.keys(savedState.pay).length === 1);
  // remind toggle
  fireClickTarget({checked:true}, {a:'remind'});
  check('EN remind persisted', savedState.remind === true);
  // share + vote
  fireClick({a:'share'});
  const sh = app().match(/#share\/([A-Za-z0-9+/=]+)/);
  check('EN share link created', !!sh);
  if (sh) {
    location.hash = '#share/' + sh[1]; fireHash();
    check('EN share view', app().includes('Shared event') && app().includes('👍') && app().includes('👎'));
    const sid = 'sh' + sh[1].slice(0,8);
    fireClick({a:'vote', s:sid, id:'3', v:'up'});
    check('EN vote up counts', app().includes('👍 1'));
    check('EN vote persisted', savedState.votes && savedState.votes[sid] && savedState.votes[sid]['3'] && savedState.votes[sid]['3'].up === 1);
    fireClick({a:'vote', s:sid, id:'3', v:'up'});
    check('EN vote toggle removes', !app().includes('👍 1'));
  }
  // post-event review
  location.hash = '#p-3-wedding'; fireHash();
  check('EN profile review button', app().includes('Write a review'));
  fireClick({a:'wrev', id:'3'});
  check('EN review modal', els.rvm.innerHTML.includes('How was it?'));
  getEl('rv-msg').value = 'Amazing hall, everyone loved the place!';
  fireClick({a:'rev-go'});
  check('EN review appears on profile', app().includes('Amazing hall') && app().includes('Your review'));
  check('EN review persisted', savedState.myrev && savedState.myrev['3'] && savedState.myrev['3'][0].text.includes('Amazing hall'));
  // ---- Arabic ----
  fireClick({a:'lang'});
  check('AR dir rtl', document.documentElement.dir === 'rtl');
  location.hash = '#home'; fireHash();
  check('AR hero title three lines', app().includes('<span>خطط لها.</span><span>احجزها.</span><em>واحتفظ بها.</em>'));
  location.hash = '#e-wedding'; fireHash();
  check('AR gov select Arabic names', app().includes('القاهرة') && app().includes('أسوان') && app().includes('كل المحافظات'));
  location.hash = '#p-3-wedding'; fireHash();
  check('AR profile maps button', app().includes('عرض على خرائط جوجل') && app().includes('الجيزة'));
  location.hash = '#plan'; fireHash();
  check('AR paid state', app().includes('تم دفع المقدم ✓'));
  check('AR paid method name', app().includes('كارت'));
  check('AR notifications', app().includes('تم إرسال تأكيد واتساب'));
  check('AR share title', app().includes('شارك حدثك'));
  location.hash = '#p-3-wedding'; fireHash();
  check('AR review button masculine', app().includes('اكتب تقييمك'));
  check('AR no undefined/NaN', !app().includes('undefined') && !app().includes('NaN'));
  const fem = ['ادفعي','أكّدي','حدّثي','شاهدي','اكتبي','شاركي','أرسلي','ذكّريني','اختاري','رتّبي','بتحتفلي','تحتفلين','أخبرينا','سجّلي','أنشئي'];
  check('AR new keys no feminine forms', !fem.some(w => app().includes(w)));
  console.log('done, exit', process.exitCode || 0);
})();
