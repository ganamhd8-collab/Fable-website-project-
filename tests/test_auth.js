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
global.location = { hash: '' };
global.scrollTo = () => {};
global.window = { fetch: () => Promise.resolve({ ok:true, json: () => Promise.resolve({ref:'PLN-123456'}) }),
  hatchWidget: { getState: (d) => Object.assign({}, d, savedState), setState: (st) => { savedState = st; } } };
global.fetch = global.window.fetch;
const hashListeners = [];
global.addEventListener = (t, fn) => { if (t === 'hashchange') hashListeners.push(fn); };
const fireHash = () => hashListeners.forEach(fn => fn());
const fireClick = (a) => listeners.click.forEach(fn => fn({ target: { id:'', closest: () => ({ dataset: a }) } }));
function check(name, cond){ console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if(!cond) process.exitCode = 1; }
eval(script);
setTimeout(async () => {
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const app = () => els.app.innerHTML;
  check('EN nav shows Log in', els.userbox.innerHTML.includes('Log in'));
  check('EN footer has feedback button', els.fbbtn.textContent === 'Give feedback');
  check('EN home has feedback CTA', app().includes('Something missing? Tell us.'));
  fireClick({a:'login'});
  check('login modal opens', els.auth.hidden === false && els.auth.innerHTML.includes('Welcome back'));
  getEl('au-email').value = 'maryam@example.com'; getEl('au-pass').value = 'secret';
  fireClick({a:'auth-go'});
  await sleep(30);
  check('logged in as Maryam', els.userbox.innerHTML.includes('Maryam') && savedState.user && savedState.user.name === 'Maryam');
  location.hash = '#e-wedding'; fireHash();
  location.hash = '#plan'; fireHash();
  check('plan prefills name from account', app().includes('value="Maryam"'));
  check('plan shows no login hint when logged in', !app().includes('Log in to save this event'));
  fireClick({a:'logout'});
  check('logout works', els.userbox.innerHTML.includes('Log in') && savedState.user === null);
  location.hash = '#plan'; fireHash();
  check('plan shows login hint when logged out', app().includes('Log in to save this event'));
  fireClick({a:'fb'});
  check('feedback modal opens', els.fbm.hidden === false && els.fbm.innerHTML.includes('Give feedback'));
  getEl('fb-msg').value = 'Love the site, add more venues!';
  fireClick({a:'fb-go'});
  check('feedback thanks shown', els.fbm.innerHTML.includes('Thanks!'));
  check('feedback saved', savedState.fb && savedState.fb.length === 1 && savedState.fb[0].msg.includes('Love the site'));
  // signup mode
  fireClick({a:'login'});
  fireClick({a:'auth-mode'});
  check('signup mode shows name field', els.auth.innerHTML.includes('Create your account') && els.auth.innerHTML.includes('au-name'));
  getEl('au-name').value = 'Sara'; getEl('au-email').value = 'sara@example.com'; getEl('au-pass').value = 'pw123';
  fireClick({a:'auth-go'});
  await sleep(30);
  check('signed up as Sara', els.userbox.innerHTML.includes('Sara'));
  fireClick({a:'logout'});
  // Arabic
  fireClick({a:'lang'});
  check('AR nav shows تسجيل الدخول', els.userbox.innerHTML.includes('تسجيل الدخول'));
  check('AR footer feedback', els.fbbtn.textContent === 'أرسل ملاحظاتك');
  fireClick({a:'fb'});
  check('AR feedback modal', els.fbm.innerHTML.includes('أرسل ملاحظاتك'));
  fireClick({a:'fx'});
  fireClick({a:'login'});
  check('AR login modal', els.auth.innerHTML.includes('أهلًا بعودتك'));
  getEl('au-email').value = 'maryam@example.com'; getEl('au-pass').value = 'secret';
  fireClick({a:'auth-go'});
  await sleep(30);
  check('AR greeting after login', els.userbox.innerHTML.includes('أهلًا، Maryam'));
  check('AR no undefined/NaN', !app().includes('undefined') && !app().includes('NaN'));
  console.log('done, exit', process.exitCode || 0);
}, 50);
