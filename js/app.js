/* Yojana Finder: user interface (English and Hindi) */
(function () {
  'use strict';
  const Y = window.YF;
  const SCHEMES = Y.SCHEMES, SECTORS = Y.SECTORS, EXAMPLES = Y.EXAMPLES, BLANK = Y.BLANK;
  const D = Y.UIDATA, SECTIONS = D.SECTIONS, QUESTIONS = D.QUESTIONS, WORK_SHORT = D.WORK_SHORT;
  const evaluate = Y.evaluate, inrShort = Y.inrShort, known = Y.known;
  const HI = Y.HI || { dict: {}, patterns: [], schemes: {} };
  const SECTOR_LABEL = Object.fromEntries(SECTORS.map(s => [s.id, s.label]));
  const hasOwn = Object.prototype.hasOwnProperty;

  // ---------- language ----------
  let LANG = 'en';
  function money(s) { return LANG === 'hi' ? String(s).replace(/ lakh\b/g, ' लाख').replace(/ crore\b/g, ' करोड़') : String(s); }
  function tr(s) {
    if (s === null || s === undefined) return '';
    s = String(s);
    if (LANG !== 'hi') return s;
    if (hasOwn.call(HI.dict, s)) return HI.dict[s];
    for (let i = 0; i < HI.patterns.length; i++) {
      const m = s.match(HI.patterns[i][0]);
      if (m) return money(HI.patterns[i][1](m, tr));
    }
    return money(s);
  }
  function sf(s, f) { const h = LANG === 'hi' && HI.schemes[s.id]; return h && h[f] !== undefined ? h[f] : s[f]; }
  function sl(s, f) {
    const en = s[f] || [];
    if (LANG !== 'hi') return en;
    if (f === 'docs') return en.map(tr);
    const h = HI.schemes[s.id];
    return h && Array.isArray(h[f]) && h[f].length === en.length ? h[f] : en;
  }
  function u(key) {
    const args = Array.prototype.slice.call(arguments, 1);
    const v = hasOwn.call(D.UI[LANG], key) ? D.UI[LANG][key] : D.UI.en[key];
    return typeof v === 'function' ? v.apply(null, args) : v;
  }
  const amount = v => LANG === 'hi' ? money(inrShort(v)) : inrShort(v);
  const stateName = s => tr(s).replace(/ \((Kerala|केरल)\)$/, '');

  // ---------- icons ----------
  function svg(paths, size) {
    const s = size || 16;
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
  }
  const ICON = {
    green: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2.5M12 19.5V22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M2 12h2.5M19.5 12H22M4.9 19.1l1.8-1.8M17.3 6.7l1.8-1.8"/>',
    agri: '<path d="M12 21v-8"/><path d="M12 13C12 8.6 9 6 4 6c0 4.4 3 7 8 7z"/><path d="M12 15.5c0-4 2.8-6.5 8-6.5 0 4-2.8 6.5-8 6.5z"/>',
    edu: '<path d="M2 9.5 12 5l10 4.5L12 14 2 9.5z"/><path d="M6 11.5V16c3.5 2.5 8.5 2.5 12 0v-4.5"/><path d="M22 9.5v5"/>',
    jobs: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3 12.5h18"/>',
    biz: '<path d="M7 5h11M7 9.5h11"/><path d="M7 5h3.5a4.25 4.25 0 0 1 0 8.5H7l7.5 6.5"/>',
    housing: '<path d="M3 11 12 4l9 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>',
    health: '<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><path d="M12 8v8M8 12h8"/>',
    pension: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6L12 3z"/><path d="m9 12 2 2 4-4"/>',
    women: '<circle cx="9" cy="7" r="3"/><path d="M3.5 20v-1.5a5.5 5.5 0 0 1 11 0V20"/><circle cx="17.5" cy="11" r="2"/><path d="M14.8 20a2.7 2.7 0 0 1 5.4 0"/>',
    social: '<path d="M19.6 12.4 12 20l-7.6-7.6a4.6 4.6 0 0 1 6.5-6.5L12 7l1.1-1.1a4.6 4.6 0 0 1 6.5 6.5z"/>'
  };
  const I = {
    check: '<path d="M5 12.5 10 17.5 19 7"/>',
    cross: '<path d="M7 7l10 10M17 7 7 17"/>',
    q: '<path d="M9.2 9.3a2.9 2.9 0 1 1 4 2.7c-.8.4-1.2 1-1.2 1.8v.7"/><path d="M12 17.8v.1"/>',
    chevron: '<path d="m6 9 6 6 6-6"/>',
    ext: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'
  };

  // ---------- helpers ----------
  const $ = sel => document.querySelector(sel);
  const clone = o => JSON.parse(JSON.stringify(o));
  const answered = v => Array.isArray(v) ? v.length > 0 : known(v);
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function host(url) { try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return url; } }
  function uniq(a) { return a.filter((x, i) => a.indexOf(x) === i); }

  // ---------- state (remembered on this device only) ----------
  const KEY = 'yojana-finder.v1';
  const store = {
    load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } },
    save(v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const saved = store.load();
  const state = {
    mode: 'example', ex: 'jobseeker', p: clone(EXAMPLES.jobseeker.p),
    mine: saved.mine ? Object.assign(clone(BLANK), saved.mine) : null,
    sectors: new Set(Array.isArray(saved.sectors) ? saved.sectors.filter(id => SECTOR_LABEL[id]) : []),
    tab: 'yes', q: '', open: new Set()
  };
  if (saved.mode === 'mine' && state.mine) { state.mode = 'mine'; state.p = clone(state.mine); }
  else if (saved.ex && EXAMPLES[saved.ex]) { state.ex = saved.ex; state.p = clone(EXAMPLES[saved.ex].p); }
  const hashLang = () => (location.hash === '#hi' || location.hash === '#en') ? location.hash.slice(1) : null;
  LANG = hashLang() || (saved.lang === 'hi' ? 'hi' : 'en');
  function persist() { store.save({ mode: state.mode, ex: state.ex, mine: state.mine, sectors: Array.from(state.sectors), lang: LANG }); }

  // ---------- elements ----------
  const form = $('#form'), panel = $('#panel'), listEl = $('#list'), chipsEl = $('#chips'), tilesEl = $('#tiles');
  const whoLine = $('#whoLine'), whoActions = $('#whoActions'), examplesEl = $('#examples'), caption = $('#caption');
  const progBar = $('#progBar'), progText = $('#progText'), doneBtn = $('#doneBtn'), qInput = $('#q');
  const mq = window.matchMedia('(min-width: 960px)');

  // ---------- static text in the page ----------
  function applyStatic() {
    document.documentElement.lang = LANG;
    document.querySelectorAll('[data-t]').forEach(el => { el.textContent = tr(el.dataset.t); });
    document.querySelectorAll('[data-tph]').forEach(el => { el.placeholder = tr(el.dataset.tph); });
    document.querySelectorAll('[data-taria]').forEach(el => { el.setAttribute('aria-label', tr(el.dataset.taria)); });
    document.querySelectorAll('[data-lang]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
    $('#foot').innerHTML = '<p>' + u('foot1', esc(tr(Y.CHECKED))) + '</p><p>' + u('foot2', SCHEMES.length) + '</p><p>' + esc(u('foot3')) + '</p>';
  }

  // ---------- form ----------
  function fieldHTML(q) {
    const help = q.help ? '<p class="help">' + esc(tr(q.help)) + '</p>' : '';
    let label = '<span class="q-label" id="l-' + q.id + '">' + esc(tr(q.label)) + '</span>';
    let ctl = '';
    if (q.type === 'choice' || q.type === 'yesno') {
      const opts = q.type === 'yesno' ? [['true', 'Yes'], ['false', 'No']] : q.opts;
      ctl = '<div class="pills" role="radiogroup" aria-labelledby="l-' + q.id + '">' + opts.map(o =>
        '<button type="button" class="opt" role="radio" aria-checked="false" data-q="' + q.id + '" data-v="' + esc(o[0]) + '">' + esc(tr(o[1])) + '</button>').join('') + '</div>';
    } else if (q.type === 'multi') {
      ctl = '<div class="pills" role="group" aria-labelledby="l-' + q.id + '">' + q.opts.map(o =>
        '<button type="button" class="opt" aria-pressed="false" data-multi="1" data-q="' + q.id + '" data-v="' + esc(o[0]) + '">' + esc(tr(o[1])) + '</button>').join('') + '</div>';
    } else if (q.type === 'select') {
      label = '<label class="q-label" for="f-' + q.id + '">' + esc(tr(q.label)) + '</label>';
      ctl = '<select id="f-' + q.id + '" data-q="' + q.id + '"><option value="">' + esc(tr('Select…')) + '</option>' +
        q.opts.map(o => '<option value="' + esc(o[0]) + '">' + esc(tr(o[1])) + '</option>').join('') + '</select>';
    } else if (q.type === 'number') {
      label = '<label class="q-label" for="f-' + q.id + '">' + esc(tr(q.label)) + '</label>';
      ctl = '<div class="num"><input id="f-' + q.id + '" data-q="' + q.id + '" type="number" inputmode="numeric" min="' + q.min + '" max="' + q.max + '" placeholder="' + esc(tr(q.placeholder || '')) + '">' +
        (q.suffix ? '<span class="suffix">' + esc(tr(q.suffix)) + '</span>' : '') + '</div>';
    } else if (q.type === 'money') {
      label = '<label class="q-label" for="f-' + q.id + '">' + esc(tr(q.label)) + '</label>';
      ctl = '<div class="num money"><span class="prefix">₹</span><input id="f-' + q.id + '" data-q="' + q.id + '" type="number" inputmode="numeric" min="0" step="1000" placeholder="' + esc(tr('Amount in rupees')) + '"></div>' +
        '<div class="presets" role="group" aria-label="' + esc(tr('Quick amounts')) + '">' + q.presets.map(v =>
          '<button type="button" class="preset" data-q="' + q.id + '" data-set="' + v + '">' + esc(v === 0 ? tr('None') : (LANG === 'hi' ? amount(v) : inrShort(v).replace(' lakh', 'L'))) + '</button>').join('') + '</div>' +
        '<p class="readout" data-read="' + q.id + '" data-per="' + q.per + '"></p>';
    }
    return '<div class="field" data-field="' + q.id + '">' + label + help + ctl + '</div>';
  }
  function renderForm() {
    form.innerHTML = SECTIONS.map(sec =>
      '<fieldset class="sec" data-sec="' + sec.id + '"><legend><span>' + esc(tr(sec.title)) + '</span><span class="sec-count" data-count="' + sec.id + '"></span></legend>' +
      QUESTIONS.filter(q => q.s === sec.id).map(fieldHTML).join('') + '</fieldset>').join('');
  }
  function visible(q, p) { return !q.showIf || q.showIf(p); }
  function syncForm() {
    const p = state.p;
    QUESTIONS.forEach(q => { form.querySelector('[data-field="' + q.id + '"]').hidden = !visible(q, p); });
    SECTIONS.forEach(sec => { form.querySelector('[data-sec="' + sec.id + '"]').hidden = sec.showIf ? !sec.showIf(p) : false; });
    form.querySelectorAll('.opt').forEach(b => {
      const id = b.dataset.q, v = b.dataset.v;
      if (b.dataset.multi) b.setAttribute('aria-pressed', String((p[id] || []).indexOf(v) !== -1));
      else b.setAttribute('aria-checked', String(String(p[id]) === v));
    });
    form.querySelectorAll('input[data-q], select[data-q]').forEach(el => {
      if (el === document.activeElement) return;
      const v = p[el.dataset.q];
      el.value = known(v) ? String(v) : '';
    });
    form.querySelectorAll('[data-read]').forEach(el => {
      const v = p[el.dataset.read];
      el.textContent = known(v) ? (v === 0 ? tr('No income') : u(el.dataset.per === 'year' ? 'perYear' : 'perMonth', amount(v))) : '';
    });
    let total = 0, done = 0;
    SECTIONS.forEach(sec => {
      const on = !sec.showIf || sec.showIf(p);
      const qs = QUESTIONS.filter(q => q.s === sec.id && visible(q, p));
      const d = qs.filter(q => answered(p[q.id])).length;
      if (on) { total += qs.length; done += d; }
      form.querySelector('[data-count="' + sec.id + '"]').textContent = u('secCount', d, qs.length);
    });
    progBar.style.width = (total ? Math.round(done / total * 100) : 0) + '%';
    progText.textContent = u('answered', done, total);
  }
  function setVal(id, v) {
    state.p[id] = v;
    state.mode = 'mine';
    state.mine = clone(state.p);
    persist();
    syncForm();
    renderWho();
    renderResults();
  }
  form.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b || !b.dataset.q) return;
    const id = b.dataset.q;
    if (b.dataset.set !== undefined) { setVal(id, Number(b.dataset.set)); return; }
    if (b.dataset.multi) {
      const arr = (state.p[id] || []).slice();
      const i = arr.indexOf(b.dataset.v);
      if (i === -1) arr.push(b.dataset.v); else arr.splice(i, 1);
      setVal(id, arr);
      return;
    }
    const raw = b.dataset.v;
    const v = raw === 'true' ? true : raw === 'false' ? false : raw;
    setVal(id, state.p[id] === v ? null : v);
  });
  form.addEventListener('input', e => {
    const el = e.target;
    if (el.tagName !== 'INPUT' || !el.dataset.q) return;
    let n = el.value === '' ? null : Number(el.value);
    if (n !== null && !isFinite(n)) n = null;
    if (n !== null && el.max) n = Math.min(n, Number(el.max));
    if (n !== null) n = Math.max(0, Math.round(n));
    setVal(el.dataset.q, n);
  });
  form.addEventListener('change', e => {
    const el = e.target;
    if (el.tagName === 'SELECT') setVal(el.dataset.q, el.value || null);
  });
  form.addEventListener('submit', e => e.preventDefault());

  // ---------- who card ----------
  function facts(p) {
    const b = [];
    if (known(p.age)) b.push(u('yrs', p.age));
    if (p.gender) b.push(tr({ male: 'Male', female: 'Female', trans: 'Transgender' }[p.gender]));
    const place = [p.area === 'rural' ? tr('Rural') : (p.area === 'urban' ? tr('Urban') : ''), p.state ? stateName(p.state) : ''].filter(Boolean).join(' ');
    if (place) b.push(place);
    if (p.work && p.work.length) b.push(p.work.map(w => tr(WORK_SHORT[w])).join(', '));
    if (known(p.income)) b.push(u('perYear', amount(p.income)));
    return b.join(' · ');
  }
  function renderWho() {
    const ex = state.mode === 'example' ? EXAMPLES[state.ex] : null;
    const f = facts(state.p);
    whoLine.innerHTML = (ex
      ? '<span class="badge badge-ex">' + esc(tr('Example')) + '</span><span class="who-name">' + esc(u('whoName', tr(ex.who), tr(ex.label))) + '</span>'
      : '<span class="badge badge-mine">' + esc(tr('Your profile')) + '</span>') +
      '<span class="who-facts">' + esc(f || tr('No answers yet. Fill in your profile to see the schemes that match you.')) + '</span>';
    whoActions.innerHTML = ex ? '<button type="button" class="btn btn-primary" data-act="mine">' + esc(tr(state.mine ? 'Back to my profile' : 'Enter my details')) + '</button>' : '';
    whoActions.hidden = !ex;
    examplesEl.querySelectorAll('[data-ex]').forEach(b => b.setAttribute('aria-pressed', String(!!ex && b.dataset.ex === state.ex)));
  }
  function renderExamples() {
    examplesEl.innerHTML = '<span class="examples-l">' + esc(tr('Try an example:')) + '</span>' + Object.keys(EXAMPLES).map(k =>
      '<button type="button" class="ex" aria-pressed="false" data-ex="' + k + '">' + esc(tr(EXAMPLES[k].label)) + '</button>').join('');
  }
  function loadExample(k) {
    state.mode = 'example'; state.ex = k; state.p = clone(EXAMPLES[k].p); state.tab = 'yes'; state.open.clear();
    persist(); syncForm(); renderWho(); renderResults();
  }
  function useMine() {
    state.mode = 'mine';
    state.p = state.mine ? clone(state.mine) : clone(BLANK);
    state.mine = clone(state.p); state.tab = 'yes'; state.open.clear();
    persist(); syncForm(); renderWho(); renderResults();
    openPanel(true);
  }
  $('#who').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.ex) loadExample(b.dataset.ex);
    else if (b.dataset.act === 'mine') useMine();
  });

  // ---------- results ----------
  function renderChips() {
    chipsEl.innerHTML = '<button type="button" class="chip" data-sector="all" aria-pressed="false">' + esc(tr('All areas')) + '</button>' + SECTORS.map(sec =>
      '<button type="button" class="chip" data-sector="' + sec.id + '" aria-pressed="false">' + svg(ICON[sec.id]) + esc(tr(sec.label)) +
      '<span class="cnt" data-cnt="' + sec.id + '" title="' + esc(tr('Likely eligible')) + '">0</span></button>').join('');
  }
  chipsEl.addEventListener('click', e => {
    const b = e.target.closest('[data-sector]');
    if (!b) return;
    const id = b.dataset.sector;
    if (id === 'all') state.sectors.clear();
    else if (state.sectors.has(id)) state.sectors.delete(id);
    else state.sectors.add(id);
    persist(); renderResults();
  });
  tilesEl.addEventListener('click', e => {
    const b = e.target.closest('[data-tab]');
    if (!b) return;
    state.tab = b.dataset.tab; renderResults();
  });
  qInput.addEventListener('input', () => { state.q = qInput.value; renderResults(); });
  listEl.addEventListener('toggle', e => {
    const d = e.target;
    if (!d.classList || !d.classList.contains('card')) return;
    if (d.open) state.open.add(d.dataset.id); else state.open.delete(d.dataset.id);
  }, true);

  // Search matches both languages, so "solar" and "सौर" both work in either mode.
  const HAY = {};
  SCHEMES.forEach(s => {
    const h = HI.schemes[s.id] || {};
    HAY[s.id] = [s.name, s.short, s.headline, s.ministry, h.name, h.short, h.headline, HI.dict[s.ministry]]
      .concat(s.sectors.map(id => SECTOR_LABEL[id]), s.sectors.map(id => HI.dict[SECTOR_LABEL[id]]))
      .filter(Boolean).join(' ').toLowerCase();
  });
  function computeAll() { return SCHEMES.map(s => ({ s: s, e: evaluate(s, state.p) })); }
  function filtered(all) {
    const q = state.q.trim().toLowerCase();
    return all.filter(x => (state.sectors.size === 0 || x.s.sectors.some(id => state.sectors.has(id))) && (!q || HAY[x.s.id].indexOf(q) !== -1));
  }
  // Rank by importance, then by how many of the person's own answers the scheme matched (specific beats generic).
  const score = x => (4 - x.s.pri) * 2 + x.e.checks.filter(c => c.v === true).length;
  const byPriority = (a, b) => (score(b) - score(a)) || a.s.name.localeCompare(b.s.name);

  function cardHTML(x) {
    const s = x.s, e = x.e, p = state.p;
    const st = { yes: ['yes', I.check, 'Likely eligible'], check: ['check', I.q, 'Need more info'], no: ['no', I.cross, 'Not eligible'] }[e.status];
    const tags = s.sectors.map(id => '<span class="tag">' + esc(tr(SECTOR_LABEL[id])) + '</span>').join('');
    let line = '';
    if (e.status === 'check') {
      const asks = uniq(e.unknown.map(c => c.rule.ask).filter(Boolean)).slice(0, 3).map(tr);
      line += '<p class="need"><b>' + esc(tr('To confirm:')) + '</b> ' + esc(asks.join('; ')) + '</p>';
    }
    if (e.status !== 'no' && e.you) line += '<p class="you"><b>' + esc(tr('For you:')) + '</b> ' + esc(tr(e.you)) + '</p>';
    if (e.status === 'no') {
      const f = e.fails[0];
      const more = e.fails.length > 1 ? u('andMore', e.fails.length - 1) : '';
      line = '<p class="why"><b>' + esc(tr('Why not:')) + '</b> ' + esc(tr(f.rule.no ? f.rule.no(p) : f.rule.text)) + esc(more) + '</p>';
    }
    const checks = e.checks.length ? '<ul class="checks">' + e.checks.map(c => {
      const k = c.v === true ? 'yes' : (c.v === false ? 'no' : 'check');
      const icon = k === 'yes' ? I.check : (k === 'no' ? I.cross : I.q);
      const detail = k === 'no' && c.rule.no ? tr(c.rule.no(p)) : (k === 'check' && c.rule.ask ? u('notSure', tr(c.rule.ask)) : '');
      const label = tr(k === 'yes' ? 'Meets' : (k === 'no' ? 'Does not meet' : 'Unknown'));
      return '<li class="c-' + k + '"><span class="ic" role="img" aria-label="' + esc(label) + '">' + svg(icon, 14) + '</span><span>' + esc(tr(c.rule.text)) +
        (detail ? '<small>' + esc(detail) + '</small>' : '') + '</span></li>';
    }).join('') + '</ul>' : '<p class="plain">' + esc(tr('Open to everyone.')) + '</p>';
    const list = (arr, cls, tag) => '<' + (tag || 'ul') + (cls ? ' class="' + cls + '"' : '') + '>' + arr.map(t => '<li>' + esc(t) + '</li>').join('') + '</' + (tag || 'ul') + '>';
    const note = sf(s, 'note'), confirm = sl(s, 'confirm');
    return '<details class="card st-' + e.status + '" data-id="' + s.id + '"' + (state.open.has(s.id) ? ' open' : '') + '>' +
      '<summary><div class="card-top"><span class="status ' + st[0] + '">' + svg(st[1], 14) + esc(tr(st[2])) + '</span>' + tags + '</div>' +
      '<h3>' + esc(sf(s, 'name')) + '</h3><p class="headline">' + esc(sf(s, 'headline')) + '</p>' + line +
      '<span class="more"><span class="when-closed">' + esc(tr('Details and how to apply')) + '</span><span class="when-open">' + esc(tr('Hide details')) + '</span>' + svg(I.chevron, 16) + '</span></summary>' +
      '<div class="card-body">' +
      (note ? '<p class="note"><b>' + esc(tr('Latest:')) + '</b> ' + esc(note) + '</p>' : '') +
      '<div><h4>' + esc(tr('What you get')) + '</h4>' + list(sl(s, 'benefits')) + '</div>' +
      '<div><h4>' + esc(tr('Your eligibility')) + '</h4>' + checks + '</div>' +
      (confirm.length ? '<div><h4>' + esc(tr('Also check before applying')) + '</h4>' + list(confirm) + '</div>' : '') +
      '<div><h4>' + esc(tr('Documents')) + '</h4>' + list(sl(s, 'docs'), 'docs') + '</div>' +
      '<div><h4>' + esc(tr('How to apply')) + '</h4>' + list(sl(s, 'apply'), '', 'ol') + '</div>' +
      '<div class="portal"><a class="btn btn-primary" href="' + esc(s.link) + '" target="_blank" rel="noopener noreferrer">' + esc(tr('Official portal')) + ' ' + svg(I.ext, 16) + '</a>' +
      '<p class="meta">' + esc(host(s.link)) + ' · ' + esc(tr(s.ministry)) + '</p></div>' +
      '</div></details>';
  }

  function renderResults() {
    const all = computeAll();
    SECTORS.forEach(sec => {
      const n = all.filter(x => x.e.status === 'yes' && x.s.sectors.indexOf(sec.id) !== -1).length;
      const el = chipsEl.querySelector('[data-cnt="' + sec.id + '"]');
      el.textContent = n;
      el.classList.toggle('zero', n === 0);
    });
    chipsEl.querySelectorAll('[data-sector]').forEach(b => {
      const id = b.dataset.sector;
      b.setAttribute('aria-pressed', String(id === 'all' ? state.sectors.size === 0 : state.sectors.has(id)));
    });
    const pool = filtered(all);
    const counts = { yes: 0, check: 0, no: 0 };
    pool.forEach(x => { counts[x.e.status]++; });
    tilesEl.querySelectorAll('[data-tab]').forEach(b => {
      b.setAttribute('aria-selected', String(b.dataset.tab === state.tab));
      b.querySelector('.n').textContent = counts[b.dataset.tab];
    });
    const shown = pool.filter(x => x.e.status === state.tab).sort(byPriority);
    const areas = state.sectors.size ? Array.from(state.sectors).map(id => tr(SECTOR_LABEL[id])).join(', ') : tr('all areas');
    caption.innerHTML = u('caption', shown.length, state.tab, esc(areas), esc(state.q.trim()));
    if (shown.length) listEl.innerHTML = shown.map(cardHTML).join('');
    else {
      let tip = '';
      if (state.tab === 'yes' && counts.check) tip = u('emptyMore', counts.check);
      if (state.sectors.size || state.q.trim()) tip += u('emptyClear');
      listEl.innerHTML = '<div class="empty"><p><b>' + esc(tr('Nothing here yet.')) + '</b>' + esc(tip) + '</p></div>';
    }
    doneBtn.textContent = u('show', counts.yes);
  }

  // ---------- copy list ----------
  let toastTimer = null;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }
  $('#copyBtn').addEventListener('click', () => {
    const yes = filtered(computeAll()).filter(x => x.e.status === 'yes').sort(byPriority);
    if (!yes.length) { toast(tr('No likely-eligible schemes to copy yet.')); return; }
    const text = u('copyHead', tr(Y.CHECKED)) + '\n' +
      yes.map((x, i) => (i + 1) + '. ' + sf(x.s, 'name') + ': ' + sf(x.s, 'headline') + ' (' + host(x.s.link) + ')').join('\n') +
      '\n\n' + u('copyFoot');
    try {
      navigator.clipboard.writeText(text).then(() => toast(u('copied', yes.length)), () => toast(tr('Your browser blocked copying.')));
    } catch (err) { toast(tr('Your browser blocked copying.')); }
  });

  // ---------- profile panel (sheet on phones) ----------
  function openPanel(focusFirst) {
    if (mq.matches) {
      if (focusFirst) { const first = form.querySelector('input, select, button'); if (first) first.focus(); }
      return;
    }
    panel.classList.add('open');
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    document.body.classList.add('lock');
    panel.scrollTop = 0;
    setTimeout(() => $('#closePanel').focus(), 60);
  }
  function closePanel() {
    panel.classList.remove('open');
    panel.removeAttribute('role');
    panel.removeAttribute('aria-modal');
    document.body.classList.remove('lock');
  }
  $('#closePanel').addEventListener('click', closePanel);
  doneBtn.addEventListener('click', () => { state.tab = 'yes'; renderResults(); closePanel(); window.scrollTo({ top: 0 }); });
  $('#fab').addEventListener('click', () => openPanel(false));
  $('#resetBtn').addEventListener('click', () => {
    state.mode = 'mine'; state.p = clone(BLANK); state.mine = clone(BLANK); state.open.clear();
    persist(); syncForm(); renderWho(); renderResults();
    toast(tr('Answers cleared.'));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && panel.classList.contains('open')) closePanel(); });
  const onMq = () => { if (mq.matches) closePanel(); };
  if (mq.addEventListener) mq.addEventListener('change', onMq); else if (mq.addListener) mq.addListener(onMq);

  // ---------- language switch ----------
  function renderAll() { applyStatic(); renderForm(); syncForm(); renderExamples(); renderChips(); renderWho(); renderResults(); }
  function setLang(l) {
    LANG = l === 'hi' ? 'hi' : 'en';
    persist();
    try { history.replaceState(null, '', '#' + LANG); } catch (e) { /* sandboxed */ }
    renderAll();
  }
  $('#lang').addEventListener('click', e => {
    const b = e.target.closest('[data-lang]');
    if (b && b.dataset.lang !== LANG) setLang(b.dataset.lang);
  });
  window.addEventListener('hashchange', () => { const h = hashLang(); if (h && h !== LANG) setLang(h); });

  // ---------- start ----------
  renderAll();
})();
