// Sanity + persona tests for the eligibility engine. Run: node test/test.js
const path = require('path');
require(path.join(__dirname, '../src/engine.js'));
require(path.join(__dirname, '../src/schemes.js'));
const Y = globalThis.YF;

let problems = 0;
const fail = m => { problems++; console.log('  ✗ ' + m); };

// ---- data sanity ----
const ids = new Set();
const sectorIds = new Set(Y.SECTORS.map(s => s.id));
for (const s of Y.SCHEMES) {
  if (ids.has(s.id)) fail('duplicate id ' + s.id);
  ids.add(s.id);
  for (const k of ['name', 'short', 'ministry', 'headline', 'link']) if (!s[k]) fail(s.id + ' missing ' + k);
  if (!/^https:\/\//.test(s.link)) fail(s.id + ' link not https');
  if (!Array.isArray(s.rules)) fail(s.id + ' rules not array');
  if (!s.benefits || !s.benefits.length) fail(s.id + ' no benefits');
  if (!s.apply || !s.apply.length) fail(s.id + ' no apply steps');
  if (!s.docs || !s.docs.length) fail(s.id + ' no docs');
  if (!s.sectors.every(x => sectorIds.has(x))) fail(s.id + ' bad sector');
  s.rules.forEach((r, i) => { if (!r.text || typeof r.test !== 'function') fail(s.id + ' rule ' + i + ' malformed'); });
}
console.log('Schemes:', Y.SCHEMES.length, '| per sector:',
  Y.SECTORS.map(sec => sec.id + '=' + Y.SCHEMES.filter(s => s.sectors.includes(sec.id)).length).join(' '));

// ---- blank profile: nothing should throw; universal schemes should be "yes" ----
const blank = Object.assign({}, Y.BLANK);
const blankRes = Y.SCHEMES.map(s => [s.id, Y.evaluate(s, blank).status]);
const blankYes = blankRes.filter(x => x[1] === 'yes').map(x => x[0]);
const blankNo = blankRes.filter(x => x[1] === 'no').map(x => x[0]);
console.log('Blank profile → yes:', blankYes.join(', ') || '(none)', '| no:', blankNo.join(', ') || '(none)');
if (blankNo.length) fail('blank profile should not produce "not eligible": ' + blankNo.join(', '));

// ---- personas ----
function run(key) {
  const ex = Y.EXAMPLES[key];
  const res = Y.SCHEMES.map(s => ({ s, e: Y.evaluate(s, ex.p) }));
  const by = st => res.filter(r => r.e.status === st);
  console.log('\n=== ' + ex.who + ' (' + ex.label + ') → yes ' + by('yes').length + ' · check ' + by('check').length + ' · no ' + by('no').length);
  console.log('  YES:   ' + by('yes').map(r => r.s.id + (r.e.you ? '*' : '')).join(', '));
  console.log('  CHECK: ' + by('check').map(r => r.s.id + '[' + r.e.unknown.map(u => u.rule.ask).join('; ') + ']').join(', '));
  return Object.fromEntries(res.map(r => [r.s.id, r.e]));
}
const expect = (out, who, id, st) => { if (!out[id]) return fail(who + ': unknown id ' + id); if (out[id].status !== st) fail(who + ': ' + id + ' expected ' + st + ' got ' + out[id].status + (out[id].fails[0] ? ' (' + out[id].fails[0].rule.text + ')' : '')); };

const j = run('jobseeker');
['surya-ghar', 'pm-kisan', 'pm-internship', 'pmkvy', 'vb-g-ram-g', 'mudra', 'pmegp', 'apy', 'pmgkay', 'ddugky'].forEach(id => expect(j, 'jobseeker', id, 'yes'));
['pmay-g', 'standup-india', 'csss', 'pmmvy', 'old-age-pension', 'vay-vandana'].forEach(id => expect(j, 'jobseeker', id, 'no'));
expect(j, 'jobseeker', 'pmjay', 'check'); expect(j, 'jobseeker', 'pm-vbry', 'check');
console.log('  PMEGP note:', j['pmegp'].you);

const f = run('farmer');
['pm-kisan', 'pmfby', 'kcc', 'pm-kmy', 'pmksy', 'sukanya', 'nps-vatsalya', 'e-shram', 'nlm'].forEach(id => expect(f, 'farmer', id, 'yes'));
expect(f, 'farmer', 'pm-internship', 'no');
console.log('  PMKSY note:', f['pmksy'].you);

const s = run('student');
['pms-sc', 'csss', 'pragati', 'pmkvy', 'pmsby', 'pmjjby'].forEach(id => expect(s, 'student', id, 'yes'));
['pms-st', 'pms-obc', 'pm-kisan', 'pmay-g'].forEach(id => expect(s, 'student', id, 'no'));
expect(s, 'student', 'pm-internship', 'no'); // 19, not final year
expect(s, 'student', 'vidyalaxmi', 'no');    // not a top institution
expect(s, 'student', 'pmay-u', 'yes');

const e = run('entrepreneur');
['standup-india', 'mudra', 'pmegp', 'cgtmse', 'udyam', 'sukanya', 'pmay-u'].forEach(id => expect(e, 'entrepreneur', id, 'no' === 'x' ? 'no' : (id === 'pmay-u' ? 'no' : 'yes')));
console.log('  PMEGP note:', e['pmegp'].you);

const o = run('senior');
['old-age-pension', 'vay-vandana', 'pmjay', 'pmay-g', 'pmgkay', 'vayoshri', 'udid', 'adip', 'scss', 'ujjwala'].forEach(id => expect(o, 'senior', id, id === 'ujjwala' ? 'no' : 'yes'));
console.log('  Pension note:', o['old-age-pension'].you, '| PMAY-G note:', o['pmay-g'].you);

const w = run('salaried');
['apy', 'pm-sym', 'e-shram', 'pmay-u', 'pm-internship', 'pmgkay', 'pmjay'].forEach(id => expect(w, 'salaried', id, id === 'pmay-u' ? 'no' : 'no'));
expect(w, 'salaried', 'pm-vbry', 'yes');

// ---- edge: final-year 18-year-old for PM Internship ----
const fy = Object.assign({}, Y.EXAMPLES.student.p, { age: 20, finalYear: true });
const fyRes = Y.evaluate(Y.SCHEMES.find(x => x.id === 'pm-internship'), fy);
if (fyRes.status !== 'yes') fail('final-year 20-year-old should qualify for PM Internship, got ' + fyRes.status);

// ---- formatting ----
const fmt = [Y.inrShort(240000), Y.inrShort(250000), Y.inrShort(1200000), Y.inrShort(15000), Y.inrShort(10000000)];
console.log('\nFormatting:', fmt.join(' | '));
if (fmt[0] !== '₹2.4 lakh' || fmt[3] !== '₹15,000' || fmt[4] !== '₹1 crore') fail('formatting off');

console.log(problems ? '\n' + problems + ' problem(s)' : '\nAll checks passed');
process.exit(problems ? 1 : 0);
