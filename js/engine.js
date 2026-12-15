/* Yojana Finder: eligibility engine (pure functions, no DOM) */
(function (root) {
  'use strict';

  // ---------- formatting ----------
  function trimNum(x) { return (Math.round(x * 100) / 100).toString(); }
  function inr(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    return '₹' + Math.round(n).toLocaleString('en-IN');
  }
  function inrShort(n) {
    if (n === null || n === undefined || isNaN(n)) return '—';
    if (n >= 1e7) return '₹' + trimNum(n / 1e7) + ' crore';
    if (n >= 1e5) return '₹' + trimNum(n / 1e5) + ' lakh';
    return inr(n);
  }

  // ---------- tri-state logic: true / false / null (unknown) ----------
  function known(v) { return v !== null && v !== undefined && v !== ''; }
  function or() {
    const vals = Array.prototype.slice.call(arguments);
    if (vals.some(v => v === true)) return true;
    if (vals.some(v => v === null || v === undefined)) return null;
    return false;
  }
  function and() {
    const vals = Array.prototype.slice.call(arguments);
    if (vals.some(v => v === false)) return false;
    if (vals.some(v => v === null || v === undefined)) return null;
    return true;
  }
  function not(v) { return v === null || v === undefined ? null : !v; }

  // ---------- profile helpers ----------
  function hasWork(p, list) {
    if (!p.work || !p.work.length) return null;
    return list.some(t => p.work.indexOf(t) !== -1);
  }
  function poor(p) {
    if (!known(p.ration)) return null;
    return p.ration === 'aay' || p.ration === 'phh' || p.ration === 'bpl';
  }
  function cultivator(p) {
    if (p.land === 'small' || p.land === 'large') return true;
    const w = hasWork(p, ['farmer']);
    if (w === true) return true;
    if (p.land === 'none' && w === false) return false;
    return null;
  }
  function scst(p) { return known(p.category) ? (p.category === 'sc' || p.category === 'st') : null; }
  const POST_MATRIC = ['school11_12', 'diploma', 'ug', 'pg', 'phd'];
  function studying(p, levels) {
    const s = hasWork(p, ['student']);
    if (s !== true) return s;
    if (!levels) return true;
    if (!known(p.course)) return null;
    return levels.indexOf(p.course) !== -1;
  }

  // ---------- rules ----------
  // A rule: { text, test(p) -> true|false|null, no(p) -> why it failed, ask -> what to answer }
  function rule(text, test, opts) { return Object.assign({ text: text, test: test }, opts || {}); }
  const CAT_LABEL = { gen: 'General', obc: 'OBC', sc: 'SC', st: 'ST' };

  const R = {
    custom: rule,
    age: function (min, max) {
      const text = (max === undefined || max === null) ? 'Age ' + min + ' or above' : 'Age ' + min + ' to ' + max;
      return rule(text, p => known(p.age) ? (p.age >= min && (max == null || p.age <= max)) : null,
        { no: p => 'Needs ' + text.toLowerCase() + '; you are ' + p.age + '.', ask: 'your age' });
    },
    incomeMax: function (lim, strict) {
      return rule('Family income ' + (strict ? 'below ' : 'up to ') + inrShort(lim) + ' a year',
        p => known(p.income) ? (strict ? p.income < lim : p.income <= lim) : null,
        { no: p => 'The limit is ' + inrShort(lim) + ' a year; your family income is ' + inrShort(p.income) + '.', ask: 'your yearly family income' });
    },
    female: function () {
      return rule('For women', p => known(p.gender) ? p.gender === 'female' : null,
        { no: () => 'This scheme is only for women.', ask: 'your gender' });
    },
    rural: function () {
      return rule('Lives in a village (rural area)', p => known(p.area) ? p.area === 'rural' : null,
        { no: () => 'You live in a town or city.', ask: 'whether you live in a village or a town' });
    },
    urban: function () {
      return rule('Lives in a town or city', p => known(p.area) ? p.area === 'urban' : null,
        { no: () => 'You live in a village.', ask: 'whether you live in a village or a town' });
    },
    cats: function (list, text) {
      return rule(text, p => known(p.category) ? list.indexOf(p.category) !== -1 : null,
        { no: p => 'Only for ' + text + ' applicants; your category is ' + CAT_LABEL[p.category] + '.', ask: 'your social category' });
    },
    work: function (list, text, no) {
      return rule(text, p => hasWork(p, list), { no: () => no || 'Your work does not match.', ask: 'what you do for work' });
    },
    yes: function (key, text, no, ask) {
      return rule(text, p => known(p[key]) ? p[key] === true : null, { no: () => no, ask: ask });
    },
    studying: function (levels, text) {
      return rule(text, p => studying(p, levels), {
        no: p => hasWork(p, ['student']) === false ? 'You are not studying right now.' : 'Your course level does not match.',
        ask: 'what you are studying'
      });
    }
  };

  // ---------- evaluation ----------
  function evaluate(s, p) {
    const checks = s.rules.map(r => {
      let v;
      try { v = r.test(p); } catch (e) { v = null; }
      if (v === undefined) v = null;
      return { rule: r, v: v };
    });
    const fails = checks.filter(c => c.v === false);
    const unknown = checks.filter(c => c.v === null);
    const status = fails.length ? 'no' : (unknown.length ? 'check' : 'yes');
    let you = null;
    if (status !== 'no' && typeof s.you === 'function') {
      try { you = s.you(p) || null; } catch (e) { you = null; }
    }
    return { status: status, checks: checks, fails: fails, unknown: unknown, you: you };
  }

  root.YF = Object.assign(root.YF || {}, {
    inr: inr, inrShort: inrShort, known: known, or: or, and: and, not: not,
    hasWork: hasWork, poor: poor, cultivator: cultivator, scst: scst, studying: studying,
    POST_MATRIC: POST_MATRIC, CAT_LABEL: CAT_LABEL, R: R, evaluate: evaluate
  });
})(typeof window !== 'undefined' ? window : globalThis);
