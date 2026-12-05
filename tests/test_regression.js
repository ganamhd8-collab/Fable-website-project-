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
setTimeout(() => {
  const app = () => els.app.innerHTML;
  check('EN home celebrate', app().includes('What are you celebrating?'));
  check('EN home marquee', app().includes('rev-marquee') || app().includes('What people say'));
  check('EN no undefined/NaN', !app().includes('undefined') && !app().includes('NaN'));
  fireClick({a:'lang'});
  check('AR dir rtl', document.documentElement.dir === 'rtl');
  check('AR home celebrate fusha', app().includes('بماذا تحتفل؟'));
  check('AR event name زفاف', app().includes('زفاف'));
  check('AR service قاعات', app().includes('قاعات'));
  check('AR marquee title fusha', app().includes('ماذا يقول الناس'));
  check('AR marquee mixed: Egyptian review', app().includes('وصلوا في معادهم'));
  check('AR marquee mixed: English review', app().includes('Great value'));
  const dial = ['بتحتفلي','بتاعك','مفيش','عشان','دلوقتي','بيتظبط','هتلاقيه','تحتفلين','اختاري','سجّلي','أخبرينا','اضغطي','احجزي','أنشئي','قارني','حددي','ابحثي','تصفحي','ابدئي','خططي','شاهدي','جرّبي','اكتبي','احفظي','استخدمي','راجعي','أزيلي','غيّري','تأكدي','حدّثي','أضيفي','لديكِ','أنتِ','تقرري','تحتاجين'];
  check('AR no dialect leftovers', !dial.some(w => app().includes(w)));
  check('AR no undefined/NaN', !app().includes('undefined') && !app().includes('NaN'));
  location.hash = '#e-wedding'; fireHash();
  check('AR hub everything need fusha', app().includes('كل ما تحتاجه'));
  location.hash = '#s-wedding-venue'; fireHash();
  check('AR list heading fusha', app().includes('قاعات لـ زفاف'));
  check('AR list fav only', app().includes('المفضلة فقط'));
  location.hash = '#p-162-wedding'; fireHash();
  check('AR profile packages title', app().includes('الباقات والأسعار'));
  check('AR profile package بوفيه', app().includes('بوفيه'));
  check('AR profile add button', app().includes('أضف إلى حدثي'));
  location.hash = '#plan'; fireHash();
  check('AR plan review+book fusha', app().includes('احجز كل شيء'));
  fireClick({a:'lang'});
  check('EN again dir ltr', document.documentElement.dir === 'ltr');
  location.hash = '#home'; fireHash();
  check('EN again celebrate', app().includes('What are you celebrating?'));
  location.hash = '#p-162-wedding'; fireHash();
  check('EN again package Buffet restored', app().includes('Buffet'));
  check('EN again packages title', app().includes('Packages and prices'));
  console.log('done, exit', process.exitCode || 0);
}, 50);
