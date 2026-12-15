// Collect every English string that the Hindi translator must cover. Used by dump and by the coverage test.
const fs = require('fs'), path = require('path');
const src = f => path.join(__dirname, '../src', f);
['engine.js', 'schemes.js', 'ui_data.js'].forEach(f => require(src(f)));
const Y = globalThis.YF, D = Y.UIDATA;

function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];
function profiles(n) {
  const r = rng(42), out = Object.values(Y.EXAMPLES).map(e => e.p);
  const works = D.WORK_OPTS.map(w => w[0]);
  for (let i = 0; i < n; i++) {
    const p = Object.assign({}, Y.BLANK);
    const maybe = (v) => r() < 0.15 ? null : v;
    p.age = maybe(pick(r, [10, 16, 17, 19, 20, 22, 23, 25, 30, 38, 42, 45, 55, 62, 65, 72, 85]));
    p.gender = maybe(pick(r, ['male', 'female', 'trans']));
    p.state = maybe(pick(r, ['Uttar Pradesh', 'Maharashtra', 'Assam', 'Kerala', 'Gujarat', 'Himachal Pradesh', 'Delhi']));
    p.area = maybe(pick(r, ['rural', 'urban']));
    p.category = maybe(pick(r, ['gen', 'obc', 'sc', 'st']));
    p.minority = maybe(r() < 0.3);
    p.disability = maybe(pick(r, ['none', 'none', '40', '80']));
    p.marital = maybe(pick(r, ['single', 'married', 'widowed', 'separated']));
    p.work = r() < 0.1 ? [] : Array.from(new Set([pick(r, works), r() < 0.3 ? pick(r, works) : pick(r, works)]));
    p.edu = maybe(pick(r, D.EDU_OPTS.map(x => x[0])));
    p.income = maybe(pick(r, [0, 90000, 180000, 240000, 300000, 420000, 600000, 850000, 950000, 1400000, 25000000]));
    p.ownIncome = maybe(pick(r, [0, 8000, 15000, 22000, 60000, 150000]));
    ['taxpayer', 'formal', 'govtFamily', 'roof', 'bank', 'lpg', 'daughter10', 'kids18', 'pregnant', 'shg', 'techCourse', 'topInst', 'finalYear'].forEach(k => { p[k] = maybe(r() < 0.5); });
    p.biz = maybe(pick(r, ['new', 'expand', 'no']));
    p.house = maybe(pick(r, ['own_pucca', 'own_kutcha', 'none']));
    p.land = maybe(pick(r, ['none', 'small', 'large']));
    p.ration = maybe(pick(r, ['none', 'phh', 'aay', 'bpl']));
    p.course = maybe(pick(r, D.COURSE_OPTS.map(x => x[0])));
    p.marks12 = maybe(pick(r, [45, 58, 66, 79, 82, 88, 96]));
    out.push(p);
  }
  return out;
}

function collect() {
  const S = { rule: new Set(), dyn: new Set(), docs: new Set(), misc: new Set(), ui: new Set() };
  for (const s of Y.SCHEMES) {
    s.rules.forEach(r => { S.rule.add(r.text); if (r.ask) S.rule.add(r.ask); });
    s.docs.forEach(d => S.docs.add(d));
    S.misc.add(s.ministry);
  }
  for (const p of profiles(4000)) {
    for (const s of Y.SCHEMES) {
      s.rules.forEach(r => { let v; try { v = r.test(p); } catch (e) { v = null; } if (v === false && r.no) S.dyn.add(r.no(p)); });
      if (s.you) { try { const y = s.you(p); if (y) S.dyn.add(y); } catch (e) {} }
    }
  }
  Y.STATES.forEach(x => S.misc.add(x));
  Y.SECTORS.forEach(x => S.misc.add(x.label));
  Object.values(Y.EXAMPLES).forEach(e => { S.misc.add(e.who); S.misc.add(e.label); });
  S.misc.add(Y.CHECKED);
  D.SECTIONS.forEach(x => S.ui.add(x.title));
  D.QUESTIONS.forEach(q => { ['label', 'help', 'placeholder', 'suffix'].forEach(k => q[k] && S.ui.add(q[k])); (q.opts || []).forEach(o => S.ui.add(o[1])); });
  Object.values(D.WORK_SHORT).forEach(x => S.ui.add(x));
  const app = fs.readFileSync(src('app.js'), 'utf8');
  for (const m of app.matchAll(/tr\('((?:[^'\\]|\\.)*)'\)/g)) S.ui.add(m[1].replace(/\\'/g, "'"));
  for (const m of app.matchAll(/\[(?:'yes'|'check'|'no'), I\.\w+, '([^']+)'\]/g)) S.ui.add(m[1]);
  ['Yes', 'No', 'Male', 'Female', 'Transgender', 'Meets', 'Does not meet', 'Unknown', 'Back to my profile', 'Enter my details'].forEach(x => S.ui.add(x));
  const tpl = fs.readFileSync(src('template.html'), 'utf8');
  for (const m of tpl.matchAll(/data-t(?:ph|aria)?="([^"]+)"/g)) S.ui.add(m[1]);
  S.ui.delete('%');
  return S;
}
module.exports = { collect, profiles, Y };
if (require.main === module) {
  const S = collect();
  const shape = s => s.replace(/₹[\d,.]+( lakh| crore)?/g, '₹#').replace(/\d+/g, '#');
  const shapes = new Map();
  for (const d of S.dyn) { const k = shape(d); if (!shapes.has(k)) shapes.set(k, d); }
  const out = [];
  out.push('### RULE TEXT + ASK (' + S.rule.size + ')', ...S.rule);
  out.push('### DYNAMIC no()/you() SHAPES (' + shapes.size + ')', ...[...shapes.keys()]);
  out.push('### DOCS (' + S.docs.size + ')', ...S.docs);
  out.push('### MISC (' + S.misc.size + ')', ...S.misc);
  out.push('### UI (' + S.ui.size + ')', ...S.ui);
  fs.writeFileSync(path.join(__dirname, 'strings.txt'), out.join('\n'));
  console.log('rule', S.rule.size, 'dynShapes', shapes.size, 'docs', S.docs.size, 'misc', S.misc.size, 'ui', S.ui.size);
}
