const fs = require('fs');
const script = fs.readFileSync('/tmp/preview-script.js','utf8');
function el(id){ return { id, innerHTML:'', textContent:'', value:'', href:'', style:{}, hidden:true, dataset:{},
  addEventListener(){}, setAttribute(){}, getAttribute(){return null}, querySelector:()=>null,
  querySelectorAll:()=>[], closest:()=>null, classList:{add(){},remove(){},toggle(){}} }; }
const els = {};
const getEl = id => els[id] || (els[id] = el(id));
const listeners = {};
let savedState = {};
const fetchCalls = [];
let fetchImpl = () => Promise.resolve({ ok:true, json: async () => ({ref:'PLN-123456'}) });
const fetchStub = (...a) => { fetchCalls.push(a); return fetchImpl(...a); };
global.document = { documentElement:{lang:'',dir:''}, title:'',
  getElementById: id => getEl(id),
  querySelector: (sel) => sel && sel[0] === '#' ? getEl(sel.slice(1)) : null,
  querySelectorAll: () => [], addEventListener: (t,fn)=>{ (listeners[t]=listeners[t]||[]).push(fn); },
  createElement: () => el('x') };
global.location = { hash: '' };
global.scrollTo = () => {};
global.window = { fetch: fetchStub, hatchWidget: { getState: (d) => Object.assign({}, d, savedState), setState: (st) => { savedState = st; } } };
global.fetch = fetchStub;
const hashListeners = [];
global.addEventListener = (t, fn) => { if (t === 'hashchange') hashListeners.push(fn); };
const fireHash = () => hashListeners.forEach(fn => fn());
const fireClick = (a) => listeners.click.forEach(fn => fn({ target: { id:'', closest: () => ({ dataset: a }) } }));
const sleep = ms => new Promise(r => setTimeout(r, ms));
function check(name, cond){ console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if(!cond) process.exitCode = 1; }
eval(script);
(async () => {
  await sleep(60);
  const app = () => els.app.innerHTML;
  // --- 1. server login path ---
  fetchImpl = (url, opts) => Promise.resolve({ ok:true, json: async () => ({name:'Maryam', email:'maryam@example.com', token:'tok123'}) });
  fireClick({a:'login'});
  getEl('au-email').value = 'maryam@example.com'; getEl('au-pass').value = 'secret';
  fireClick({a:'auth-go'});
  await sleep(30);
  check('server login: user shown', els.userbox.innerHTML.includes('Maryam'));
  check('server login: token saved', savedState.token === 'tok123');
  check('server login: called /api/auth/login', fetchCalls.some(c => c[0] === '/api/auth/login' && c[1].body.includes('maryam@example.com')));
  // --- 2. feedback posts to server with token ---
  getEl('fb-type').value = 'bug'; getEl('fb-rate').value = '5';
  fireClick({a:'fb'});
  getEl('fb-msg').value = 'The venue list is slow';
  fireClick({a:'fb-go'});
  await sleep(30);
  const fbCall = fetchCalls.find(c => c[0] === '/api/feedback');
  check('feedback POSTed to /api/feedback', !!fbCall);
  check('feedback sends Bearer token', fbCall && fbCall[1].headers.Authorization === 'Bearer tok123');
  check('feedback body type bug', fbCall && JSON.parse(fbCall[1].body).type === 'bug');
  check('feedback thanks shown', els.fbm.innerHTML.includes('Thanks!'));
  // --- 3. wrong password shows error, no login ---
  fireClick({a:'logout'});
  fetchImpl = () => Promise.resolve({ ok:false, json: async () => ({error:'Wrong email or password'}) });
  fireClick({a:'login'});
  getEl('au-email').value = 'maryam@example.com'; getEl('au-pass').value = 'wrong';
  fireClick({a:'auth-go'});
  await sleep(30);
  check('wrong password: error shown', getEl('au-err').textContent.includes('Wrong email or password'));
  check('wrong password: still logged out', els.userbox.innerHTML.includes('Log in'));
  // --- 4. offline fallback: local demo login still works ---
  fetchImpl = () => Promise.reject(new Error('offline'));
  fireClick({a:'login'});
  getEl('au-email').value = 'omar@example.com'; getEl('au-pass').value = 'pw';
  fireClick({a:'auth-go'});
  await sleep(30);
  check('offline fallback: local login works', els.userbox.innerHTML.includes('Omar'));
  // --- 5. masculine Arabic + footer socials/WhatsApp ---
  fireClick({a:'logout'});
  fireClick({a:'lang'});
  check('AR masculine celebrate', app().includes('بماذا تحتفل؟'));
  check('AR masculine hero', app().includes('خطط لها'));
  check('AR masculine follow label', els.socLbl.textContent === 'تابعنا');
  check('AR footer instagram link', els.soc.innerHTML.includes('instagram.com/assembli.eg'));
  check('AR footer facebook link', els.soc.innerHTML.includes('facebook.com/assembli.eg'));
  check('AR footer x link', els.soc.innerHTML.includes('x.com/assembli_eg'));
  check('AR footer tiktok link', els.soc.innerHTML.includes('tiktok.com/@assembli.eg'));
  check('AR WhatsApp chip href', els.wac.href === 'https://wa.me/201000000000');
  check('AR WhatsApp chip shows number', els.wac.innerHTML.includes('+20 100 000 0000'));
  check('AR floating WhatsApp href', els.waf.href === 'https://wa.me/201000000000');
  const fem = ['تحتفلين','اختاري','سجّلي','أخبرينا','اضغطي','احجزي','أنشئي','قارني','حددي','ابحثي','تصفحي','ابدئي','خططي','شاهدي','جرّبي','اكتبي','احفظي','استخدمي','راجعي','أزيلي','غيّري','تأكدي','حدّثي','أضيفي','لديكِ','أنتِ','تقرري','تحتاجين'];
  check('AR home: no feminine forms', !fem.some(w => app().includes(w)));
  location.hash = '#p-162-wedding'; fireHash();
  check('AR profile add button masculine', app().includes('أضف إلى حدثي'));
  location.hash = '#plan'; fireHash();
  check('AR plan book masculine', app().includes('احجز كل شيء'));
  fireClick({a:'fb'});
  check('AR feedback modal masculine', els.fbm.innerHTML.includes('أرسل ملاحظاتك'));
  fireClick({a:'login'});
  check('AR login modal masculine', els.auth.innerHTML.includes('سجّل الدخول'));
  check('AR no undefined/NaN', !app().includes('undefined') && !app().includes('NaN'));
  console.log('done, exit', process.exitCode || 0);
})();
