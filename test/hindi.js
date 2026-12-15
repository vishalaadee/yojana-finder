// Hindi coverage test. Run: node test/hindi.js
const path = require('path');
const { collect, Y } = require('./strings.js');
['hi_dict.js', 'hi_schemes_1.js', 'hi_schemes_2.js'].forEach(f => require(path.join(__dirname, '../src', f)));
const HI = Y.HI;
let problems = 0;
const fail = m => { problems++; if (problems <= 60) console.log('  ✗ ' + m); };
const DEV = /[ऀ-ॿ]/;

const money = s => String(s).replace(/ lakh\b/g, ' लाख').replace(/ crore\b/g, ' करोड़');
function tr(s, track) {
  s = String(s);
  if (Object.prototype.hasOwnProperty.call(HI.dict, s)) { track && (track.hit = true); return HI.dict[s]; }
  for (const [re, fn] of HI.patterns) { const m = s.match(re); if (m) { track && (track.hit = true); return money(fn(m, x => tr(x))); } }
  return money(s);
}
const ACRONYM_OK = new Set(['OBC', 'SC', 'ST', '40–79%']);
function check(s, where) {
  const t = { hit: false };
  const out = tr(s, t);
  if (!t.hit) return fail(where + ': no Hindi for "' + s + '"');
  if (!DEV.test(out) && !ACRONYM_OK.has(s)) fail(where + ': translation has no Hindi text: "' + s + '" → "' + out + '"');
  if (/\blakh\b|\bcrore\b/.test(out)) fail(where + ': English money word left in "' + out + '"');
}

// 1. scheme content
for (const s of Y.SCHEMES) {
  const h = HI.schemes[s.id];
  if (!h) { fail('missing Hindi scheme ' + s.id); continue; }
  ['name', 'short', 'headline'].forEach(k => { if (!h[k] || !DEV.test(h[k])) fail(s.id + '.' + k + ' missing'); });
  if (!!s.note !== !!h.note) fail(s.id + ': note present in one language only');
  ['benefits', 'confirm', 'apply'].forEach(k => {
    const en = s[k] || [], hi = h[k] || [];
    if (en.length !== hi.length) fail(s.id + '.' + k + ': ' + en.length + ' English vs ' + hi.length + ' Hindi');
    hi.forEach((x, i) => { if (!DEV.test(x)) fail(s.id + '.' + k + '[' + i + '] not Hindi'); });
  });
}
const extra = Object.keys(HI.schemes).filter(id => !Y.SCHEMES.some(s => s.id === id));
if (extra.length) fail('Hindi entries for unknown ids: ' + extra.join(', '));

// 2. every string the UI can show
const S = collect();
S.rule.forEach(x => check(x, 'rule'));
S.dyn.forEach(x => check(x, 'reason'));
S.docs.forEach(x => check(x, 'doc'));
S.misc.forEach(x => check(x, 'misc'));
S.ui.forEach(x => check(x, 'ui'));

// 3. sentence templates exist in both languages
const enKeys = Object.keys(Y.UIDATA.UI.en), hiKeys = Object.keys(Y.UIDATA.UI.hi);
enKeys.filter(k => !hiKeys.includes(k)).forEach(k => fail('UI.hi missing ' + k));

// 4. unused dictionary entries (informational)
const used = new Set([...S.rule, ...S.dyn, ...S.docs, ...S.misc, ...S.ui]);
const unused = Object.keys(HI.dict).filter(k => !used.has(k));

console.log('Schemes with Hindi:', Object.keys(HI.schemes).length, '/', Y.SCHEMES.length);
console.log('Strings checked:', used.size, '| dictionary entries:', Object.keys(HI.dict).length, '| unused entries:', unused.length ? unused.join(' | ') : 'none');
console.log('Samples:');
['Needs age 18 to 40; you are 45.', 'The limit is ₹8 lakh a year; your family income is ₹9.5 lakh.', 'Family income below ₹8 lakh a year',
 'Only for Scheduled Caste applicants; your category is General.', 'Special category: about 35% subsidy, with 5% own contribution.',
 'In your state: ₹1,400 for a hospital delivery.'].forEach(x => console.log('  ' + x + '\n   → ' + tr(x)));
console.log(problems ? '\n' + problems + ' problem(s)' : '\nHindi coverage: all checks passed');
process.exit(problems ? 1 : 0);
