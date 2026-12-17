'use strict';
const E = NumenEngine, FX = NumenFX, I = NumenI18n;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app'), dialog = $('#profileDialog');
const TODAY = new Date(), currentYear = TODAY.getFullYear();
const pad = n => String(n).padStart(2, '0');
const dateKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseDate = s => new Date(s + 'T12:00:00');
const safe = s => String(s ?? '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const store = (k, v) => { try { localStorage.setItem('numen:' + k, JSON.stringify(v)); } catch {} };
const load = (k, f) => { try { return JSON.parse(localStorage.getItem('numen:' + k)) ?? f; } catch { return f; } };
const plural = (n, a, b, c) => (n % 10 === 1 && n % 100 !== 11 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c);
const first = name => name.trim().split(/\s+/)[0];

/* ───────── Язык ───────── */
const detectLang = () => (/^(ru|uk|be)/i.test(navigator.language || '') ? 'ru' : 'en');
let lang = load('lang', null); if (lang !== 'ru' && lang !== 'en') lang = detectLang();
I.lang = lang;
let C = NumenContent[lang], M = C.meanings, LOC = lang === 'en' ? 'en-GB' : 'ru-RU';
const t = (k, p) => I.t(k, p);
const times = c => (lang === 'en' ? (c === 1 ? 'time' : 'times') : plural(c, 'раз', 'раза', 'раз'));
const formatDate = (s, o = { day: 'numeric', month: 'long', year: 'numeric' }) => parseDate(s).toLocaleDateString(LOC, o);

function applyStatic() {
  document.documentElement.lang = lang;
  document.title = t('doc.title');
  $('meta[name=description]').setAttribute('content', t('doc.desc'));
  $$('[data-i18n]').forEach(e => { e.textContent = t(e.dataset.i18n); });
  $$('[data-i18n-ph]').forEach(e => { e.placeholder = t(e.dataset.i18nPh); });
  $$('[data-i18n-aria]').forEach(e => e.setAttribute('aria-label', t(e.dataset.i18nAria)));
  $$('[data-setlang]').forEach(b => { const on = b.dataset.setlang === lang; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
}
function setLang(next) {
  if (next === lang) return;
  const wName = $('#wName')?.value, wBirth = $('#wBirth')?.value, scroll = scrollY;
  lang = next; I.lang = lang; store('lang', lang);
  C = NumenContent[lang]; M = C.meanings; LOC = lang === 'en' ? 'en-GB' : 'ru-RU';
  $('#atlasDialog')?.open && $('#atlasDialog').close();
  applyStatic(); render(page, true);
  if (wName != null && $('#wName')) { $('#wName').value = wName; $('#wBirth').value = wBirth; }
  scrollTo({ top: scroll, behavior: 'instant' });
}

const colors = ['#dbf987', '#91c2b2', '#e6a17b', '#c5bd8c', '#a4cea2', '#cfa38d', '#d7d1a5', '#e1b46e', '#85abbd', '#dbbcf0', '#daba8a', '#b6d99c'];
const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 22, 33];
const tone = n => colors[Math.max(0, order.indexOf(n))];
const KIND = { start: '▲', build: '■', bond: '◆', quiet: '○' };

/* ───────── Профиль: никаких демо-данных, человек вводит всё сам ───────── */
const validBirth = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') && s >= '1900-01-01' && s <= dateKey(TODAY);
const validPerson = p => !!p && E.nameProfile(p.name || '').valid && validBirth(p.birth);
let profile = load('profile', null); if (!validPerson(profile) || profile.demo) profile = null; // demo-профили прошлой версии игнорируем
let partner = load('partner', null); if (!validPerson(partner)) partner = null;
let entries = load('entries', []);

let page = 'home', selectedOrbit = 'life', atlasFilter = 'all', matrixSelected = 1, lineSelected = '', periodSelected = -1;
let calYear = currentYear, calMonth = TODAY.getMonth() + 1, calSelected = TODAY.getDate(), mood = '◌', intent = 'start';
let frame = 0, orbitPaused = FX.reduced, orbitAngle = 0, zoom = 1;

const person = p => {
  const lp = E.lifePath(p.birth), nm = E.nameProfile(p.name);
  return { lp, nm, bd: E.birthday(p.birth), path: lp.n, destiny: nm.destiny.n, soul: nm.soul.n, personality: nm.personality.n };
};
const todayNumbers = () => {
  const y = TODAY.getFullYear(), m = TODAY.getMonth() + 1, d = TODAY.getDate();
  return { year: E.personalYear(profile.birth, y), month: E.personalMonth(profile.birth, y, m), day: E.personalDay(profile.birth, y, m, d) };
};

function metrics() {
  const P = person(profile), [y, m, d] = E.split(profile.birth), py = E.personalYear(profile.birth, currentYear), pa = P.lp.parts;
  const yearTotal = E.sum(d) + E.sum(m) + E.sum(currentYear);
  const mk = (id, n, formula, karmic) => ({ id, label: t('m.' + id), sub: t('m.' + id + '.s'), n, formula, karmic });
  return [
    mk('life', P.path, `${t('f.day')} ${d}→${pa.d} · ${t('f.month')} ${m}→${pa.m} · ${t('f.year')} ${y}→${pa.y} = ${P.lp.total} → ${P.path}`, P.lp.karmic),
    mk('destiny', P.destiny, `${t('f.all')}: ${P.nm.destiny.sum} → ${P.destiny}`, P.nm.destiny.karmic),
    mk('soul', P.soul, `${t('f.vowels')}: ${P.nm.soul.sum} → ${P.soul}`, P.nm.soul.karmic),
    mk('personality', P.personality, `${t('f.cons')}: ${P.nm.personality.sum} → ${P.personality}`, P.nm.personality.karmic),
    mk('birthday', P.bd.n, `${d} → ${P.bd.n}`, P.bd.karmic),
    mk('year', py, `${E.sum(d)} + ${E.sum(m)} + ${E.sum(currentYear)} = ${yearTotal} → ${py}`, null)
  ];
}

/* ───────── Общие куски разметки ───────── */
function header() {
  document.body.classList.toggle('gate', !profile);
  const bi = $('#birthInput'); bi.max = dateKey(TODAY);
  if (!profile) { $('#nameInput').value = ''; bi.value = ''; return; }
  const f = first(profile.name);
  $('#profileName').textContent = f; $('#initial').textContent = f[0].toUpperCase();
  $('#nameInput').value = profile.name; bi.value = profile.birth;
}
const basehead = (k, h, p, button = '') => `<div class="breadcrumb"><div class="kicker live">${k}</div><div class="datetime">${safe(TODAY.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' }))}</div></div><div class="pagehead"><div><h1>${h}</h1><p>${p}</p></div>${button}</div>`;
const editButton = () => `<button class="ghost" data-action="profile">${t('edit')}</button>`;
const glyph = n => `<span class="glyph"><canvas data-glyph="${n}" aria-hidden="true"></canvas></span>`;
const tags = a => `<div class="tags">${a.map(x => `<span class="tag">${x}</span>`).join('')}</div>`;
const karmicPlate = k => (k ? `<div class="detail-plate karmic"><strong>${C.karmicDebts[k][0]}</strong><p>${C.karmicDebts[k][1]}</p></div>` : '');
const metricCard = m => `<button class="card metric" data-metric="${m.id}" style="--tone:${tone(m.n)}"><span class="kicker">${m.label} <span>◎</span></span><span class="n" data-roll="${m.n}">${m.n}</span><span class="label">${M[m.n][0]}</span><p>${m.sub}</p>${glyph(m.n)}</button>`;

function fitCanvas(c) {
  const r = c.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2), w = Math.max(1, Math.round(r.width)), h = Math.max(1, Math.round(r.height));
  if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = w * d; c.height = h * d; }
  const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
  return { g, w, h };
}

/* ───────── Стартовый экран ───────── */
function welcome() {
  app.innerHTML = `<section class="welcome"><div class="welcome-bg" aria-hidden="true"><i></i><i></i><i></i><b></b></div>
    <div class="welcome-card"><div class="kicker live">${t('w.kicker')}</div><h1>${t('w.title')}</h1><p class="lead">${t('w.lead')}</p>
    <form id="welcomeForm" autocomplete="off"><label>${t('dlg.name')}<input id="wName" maxlength="60" required placeholder="${safe(t('dlg.namePh'))}" autocomplete="off"></label>
    <label>${t('dlg.birth')}<input id="wBirth" type="date" min="1900-01-01" max="${dateKey(TODAY)}" required></label>
    <button class="primary wide" type="submit">${t('w.go')} <span>✳</span></button></form>
    <div class="tags">${['w.f1', 'w.f2', 'w.f3', 'w.f4'].map(k => `<span class="tag">${t(k)}</span>`).join('')}</div><p class="notice">${t('dlg.notice')}</p></div></section>`;
  $('#welcomeForm').addEventListener('submit', e => { e.preventDefault(); submitProfile($('#wName').value, $('#wBirth').value, false); });
  FX.scramble($('.welcome h1 em'));
  if (!matchMedia('(pointer: coarse)').matches) setTimeout(() => $('#wName')?.focus({ preventScroll: true }), 300);
}

/* ───────── Обсерватория ───────── */
function home() {
  const ms = metrics(), n = ms[0].n, T = todayNumbers(), dayColor = C.fortune[T.day].colors[0];
  app.innerHTML = basehead(t('home.kicker'), t('home.h1', { n: safe(first(profile.name)) }), t('home.sub', { d: formatDate(profile.birth) }), editButton()) +
    `<div class="dashboard"><section class="card hero" aria-label="${t('hero.aria')}"><div class="hero-image"></div><div class="hero-top"><div class="kicker">${t('hero.kicker')}</div><div class="hero-tools"><button class="iconbtn" data-action="pause" title="${t('hero.pause')}" aria-label="${t('hero.pause')}">${orbitPaused ? '▷' : 'Ⅱ'}</button><button class="iconbtn" data-action="zoom" title="${t('hero.zoom')}" aria-label="${t('hero.zoom')}">⊕</button><button class="iconbtn" data-action="reset" title="${t('hero.reset')}" aria-label="${t('hero.reset')}">⟲</button></div></div>
    <div class="hero-text"><div class="kicker">${t('hero.centerK')}</div><h2>${t('hero.h2')}</h2><p>${t('hero.p')}</p><button class="smallbtn" data-metric="life">${t('hero.btn')}</button></div>
    <div class="orbit-wrap" id="orbit"><canvas aria-hidden="true" id="orbCanvas"></canvas><div class="orbital-number"><strong data-roll="${n}">${n}</strong><small>${t('hero.life')}</small></div>${ms.slice(1).map(m => `<button class="orbit-node" data-metric="${m.id}" style="--node:${tone(m.n)}" aria-label="${m.label}: ${m.n}">${m.n}<span class="node-label">${t('node.' + m.id)}</span></button>`).join('')}</div>
    <div class="legend"><span><i style="background:var(--lime)"></i> ${t('legend.core')}</span><span><i style="background:var(--copper)"></i> ${t('legend.orbits')}</span></div><div class="orbit-hint">${t('hero.hint')}</div></section><aside class="card inspector" id="inspector"></aside></div>
    <div class="section-title"><h2>${t('home.keyTitle')}</h2><span>${t('home.keyHint')}</span></div><div class="metricrow" data-stagger>${ms.slice(0, 4).map(metricCard).join('')}</div>
    <div class="lower-grid" data-stagger><section class="card today"><div class="disc" data-roll="${T.day}">${T.day}</div><div><div class="kicker">${t('today.k')} · <span class="dot" style="background:${dayColor[1]}"></span> ${dayColor[0]}</div><h3>${M[T.day][0]}</h3><p>${C.day[T.day]} ${M[T.day][3]}</p><button class="smallbtn" data-route="cycles">${t('today.cal')}</button> <button class="smallbtn" data-route="fortune">${t('today.fortune')}</button></div></section>
    <section class="card next-card"><div class="kicker">${t('rel.k')}</div><h3>${t('rel.h')}</h3><p>${t('rel.p')}</p><div><button class="smallbtn" data-route="synastry">${t('rel.btn')}</button></div></section></div>`;
  showInspector(selectedOrbit); startOrbit(); drawGlyphs();
}

function showInspector(id) {
  selectedOrbit = id;
  const ms = metrics(), m = ms.find(x => x.id === id) || ms[0], d = M[m.n], el = $('#inspector');
  if (!el) return;
  el.innerHTML = `<div class="inspector-top"><div class="kicker">${t('insp.k')}</div><span class="pill">${m.n > 9 ? t('insp.master') : m.label.toUpperCase()}</span></div><div class="number" style="color:${tone(m.n)}">${m.n}</div><h3>${d[0]}</h3><p>${d[1]}</p>${tags(d[2])}${karmicPlate(m.karmic)}<div class="detail-divider"><small>${t('insp.how')}</small><p class="formula">${safe(m.formula)}</p><small>${t('insp.q')}</small><p>${d[3]}</p><button class="ghost" data-atlas="${m.n}">${t('insp.more')}</button></div>`;
  $$('.orbit-node').forEach(x => x.classList.toggle('active', x.dataset.metric === id));
  FX.roll($('.number', el), m.n, 520);
}

function startOrbit() {
  const el = $('#orbit'), c = $('#orbCanvas'), nodes = $$('.orbit-node', el), frac = v => ((v % 1) + 1) % 1, clamp = (v, a, b) => Math.max(a, Math.min(v, b));
  const stars = Array.from({ length: 115 }, (_, i) => ({ x: frac(Math.sin(i * 719.31) * 43758.54), y: frac(Math.sin(i * 129.5 + 5) * 2757.33), r: .35 + (i % 5) * .21 }));
  const configs = [{ a: 1.01, b: .59, r: -.48 }, { a: .90, b: .68, r: .6 }, { a: 1.07, b: .47, r: .18 }, { a: .86, b: .65, r: -.83 }, { a: 1.02, b: .72, r: 1.15 }];
  const strokes = ['#cfa27b60', '#aacfaf75', '#d3e29775', '#d29d6a65', '#7ba7a975'], toneList = metrics().slice(1).map(m => tone(m.n));
  let drag = false, px = 0, last = performance.now(), time = 0, zoomNow = zoom;
  function tick(ts) {
    if (page !== 'home' || !el.isConnected) return;
    const dt = Math.min((ts - last) / 1000, .05); last = ts;
    if (!orbitPaused && !drag) time += dt;
    zoomNow += (zoom - zoomNow) * .12;
    const { g, w, h } = fitCanvas(c), cx = w / 2, cy = h / 2, base = Math.min(w * .46, h * .45) * zoomNow;
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i]; g.globalAlpha = .2 + .5 * (Math.sin(time * .9 + i) + 1) / 2; g.fillStyle = i % 7 === 0 ? '#e1bb81' : '#c3d3c0';
      g.beginPath(); g.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1; g.strokeStyle = '#a7b89c31'; g.lineWidth = 1; g.setLineDash([2, 6]);
    g.beginPath(); g.arc(cx, cy, base * .73, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(cx, cy, base * .42, 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
    const ping = (time % 4.5) / 4.5;
    g.strokeStyle = `rgba(219,249,135,${(1 - ping) * .26})`; g.beginPath(); g.arc(cx, cy, base * (.3 + ping * .82), 0, Math.PI * 2); g.stroke();
    configs.forEach((o, i) => {
      const a = base * o.a, b = base * o.b, rot = o.r + orbitAngle;
      g.strokeStyle = strokes[i]; g.lineWidth = i === 1 ? 1.2 : .85; g.beginPath(); g.ellipse(cx, cy, a, b, rot, 0, Math.PI * 2); g.stroke();
      const ph = -2.7 + i * Math.PI * 2 / 5 + time * .055 + orbitAngle, rr = 1 / Math.sqrt((Math.cos(ph - rot) / a) ** 2 + (Math.sin(ph - rot) / b) ** 2);
      const x = clamp(cx + rr * Math.cos(ph), 27, w - 27), y = clamp(cy + rr * Math.sin(ph), 23, h - 38);
      nodes[i].style.left = x + 'px'; nodes[i].style.top = y + 'px';
      const halo = g.createRadialGradient(x, y, 2, x, y, 38); halo.addColorStop(0, toneList[i] + '55'); halo.addColorStop(1, toneList[i] + '00');
      g.fillStyle = halo; g.beginPath(); g.arc(x, y, 38, 0, Math.PI * 2); g.fill();
      g.strokeStyle = '#b9c6aa35'; g.beginPath(); g.moveTo(cx, cy); g.lineTo(x, y); g.stroke();
      for (let k = 0; k < 10; k++) {
        const tt = k * Math.PI / 5 + time * .025;
        g.fillStyle = '#d7d9b18c'; g.fillRect(cx + a * Math.cos(tt) * Math.cos(rot) - b * Math.sin(tt) * Math.sin(rot) - .7, cy + a * Math.cos(tt) * Math.sin(rot) + b * Math.sin(tt) * Math.cos(rot) - .7, 1.4, 1.4);
      }
    });
    g.strokeStyle = '#d5eab768'; g.beginPath(); g.arc(cx, cy, base * .32, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = '#deae7e88'; g.beginPath(); g.arc(cx, cy, base * .35, -.5 + time * .3, 1.8 + time * .3); g.stroke();
    frame = requestAnimationFrame(tick);
  }
  const down = e => { if (e.target.closest('button')) return; drag = true; px = e.clientX; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; };
  const move = e => { if (!drag) return; orbitAngle += (e.clientX - px) * .007; px = e.clientX; };
  const end = e => { if (drag) { drag = false; el.style.cursor = 'grab'; try { el.releasePointerCapture(e.pointerId); } catch {} } };
  el.style.cursor = 'grab';
  el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move); el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  frame = requestAnimationFrame(tick);
}

function drawGlyphs() {
  for (const c of $$('canvas[data-glyph]')) {
    const n = +c.dataset.glyph, { g, w, h } = fitCanvas(c), cx = w / 2, cy = h / 2, r = Math.min(w, h) * .36;
    g.strokeStyle = tone(n) + '88'; g.lineWidth = .75;
    for (let j = 0; j < 3; j++) { g.beginPath(); g.arc(cx, cy, r * (1 + j * .13), 0, Math.PI * 2); g.stroke(); }
    const count = n > 9 ? E.reduce(n, false) + 4 : Math.max(n, 3);
    const pts = Array.from({ length: count }, (_, i) => [cx + r * Math.cos(i * Math.PI * 2 / count - Math.PI / 2), cy + r * Math.sin(i * Math.PI * 2 / count - Math.PI / 2)]);
    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) { g.globalAlpha = (i + j) % 2 === 0 ? .65 : .28; g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[j]); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = tone(n); g.beginPath(); g.arc(...pts[i], 1.6, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1; g.fillStyle = tone(n); g.beginPath(); g.arc(cx, cy, 2, 0, Math.PI * 2); g.fill();
  }
}

/* ───────── Матрица ───────── */
function matrix() {
  const pm = E.psychomatrix(profile.birth), P = person(profile), nm = P.nm, matur = E.maturity(P.path, P.destiny);
  const lineGroups = [['cols', t('mx.cols')], ['rows', t('mx.rows')], ['diags', t('mx.diags')]];
  const bars = lineGroups.map(([key, title]) => `<div class="linegroup"><small>${title}</small>${C.lines[key].map((l, i) => {
    const s = pm.sums[key][i], id = key + '-' + i;
    return `<button class="barline ${lineSelected === id ? 'active' : ''}" data-line="${id}"><span class="barhead"><b>${l.name}</b><em>${s} · ${C.lineBands[C.lineBand(s)]}</em></span><span class="track"><i style="--width:${Math.min(100, s / 8 * 100)}%;--tone:var(--lime)"></i></span></button>`;
  }).join('')}</div>`).join('');
  const lessons = nm.lessons.length ? tags(nm.lessons.map(n => `${n} · ${C.lessons[n]}`)) : `<p class="notice">${t('mx.noLessons')}</p>`;
  const debts = [P.lp.karmic, P.bd.karmic, nm.destiny.karmic, nm.soul.karmic, nm.personality.karmic].filter((k, i, a) => k && a.indexOf(k) === i);
  const AND = lang === 'en' ? ' and ' : ' и ';
  const passion = nm.passion ? t('mx.passionP', { nums: nm.passion.numbers.map(n => `<b>${n}</b>`).join(AND), c: nm.passion.count, names: nm.passion.numbers.map(n => M[n][0].toLowerCase()).join(' / ') }) : '—';
  app.innerHTML = basehead(t('mx.kicker'), t('mx.h1'), t('mx.p'), editButton()) +
    `<div class="layout"><section class="card panel"><div class="kicker">${t('mx.sq', { d: safe(profile.birth.split('-').reverse().join('.')) })}</div><h2>${t('mx.crystal')}</h2>
    <div class="matrix" data-stagger>${[1, 4, 7, 2, 5, 8, 3, 6, 9].map(n => `<button class="matrixcell ${pm.counts[n] ? '' : 'empty'} ${n === matrixSelected ? 'active' : ''}" data-cell="${n}"><small>${t('mx.digit', { n, c: pm.counts[n] })}</small><strong>${pm.counts[n] ? String(n).repeat(pm.counts[n]) : '—'}</strong><span>${C.cells[n].name}</span></button>`).join('')}</div>
    <div class="detail-plate" id="matrixInfo"></div>
    <div class="workrow"><small>${t('mx.work')}</small>${pm.work.map(w => `<span class="chip">${w}</span>`).join('')}</div><p class="formula">${safe(pm.formula)}</p>
    <div class="kicker" style="margin-top:22px">${t('mx.lines')}</div><div class="lines">${bars}</div><div class="detail-plate" id="lineInfo" ${lineSelected ? '' : 'hidden'}></div>
    <p class="notice">${t('mx.note')}</p></section>
    <section class="card panel"><div class="kicker">${t('mx.letters')}</div><h2>${t('mx.code')}</h2><p>${t('mx.codeP', { name: safe(profile.name) })}</p>
    <div class="statlist">${metrics().slice(1, 4).map(x => `<button class="statline" data-atlas="${x.n}"><strong>${x.n}</strong><span><b>${x.label}</b><small>${x.sub} · ${safe(x.formula)}</small></span><span class="arr">◎</span></button>`).join('')}
    <button class="statline" data-atlas="${matur}"><strong>${matur}</strong><span><b>${t('mx.maturity')}</b><small>${t('mx.maturity.s')}</small></span><span class="arr">◎</span></button></div>
    <div class="detail-plate"><strong>${t('mx.lessonsT')}</strong><p>${t('mx.lessonsP')}</p>${lessons}</div>
    <div class="detail-plate"><strong>${t('mx.passionT')}</strong><p>${passion}</p></div>
    ${debts.length ? debts.map(karmicPlate).join('') : `<p class="notice">${t('mx.noDebts')}</p>`}
    <p class="notice">${t('mx.nameNote')}</p><button class="primary wide" data-route="atlas">${t('mx.openAtlas')}</button></section></div>`;
  matrixDetail(matrixSelected);
  if (lineSelected) lineDetail(lineSelected);
  growBars();
}
const growBars = () => setTimeout(() => $$('.track i').forEach(i => i.classList.add('on')), 80);
function matrixDetail(n) {
  matrixSelected = n;
  const cnt = E.psychomatrix(profile.birth).counts[n], tier = C.cells[n].tiers[Math.min(cnt, 4)];
  $('#matrixInfo').innerHTML = `<strong>${n} · ${C.cells[n].name}</strong><p>${cnt ? t('mx.count', { n, c: cnt, times: times(cnt) }) : t('mx.noCount', { n })}${tier}</p>`;
  $$('.matrixcell').forEach(x => x.classList.toggle('active', +x.dataset.cell === n));
}
function lineDetail(id) {
  lineSelected = id;
  const [key, i] = id.split('-'), l = C.lines[key][+i], s = E.psychomatrix(profile.birth).sums[key][+i], box = $('#lineInfo');
  box.hidden = false;
  box.innerHTML = `<strong>${l.name} · ${s}</strong><p>${l.what} ${t('mx.level')}: <b>${C.lineBands[C.lineBand(s)]}</b>. ${t('mx.cellsLbl')}: ${l.cells.join(' · ')}.</p>`;
  $$('.barline').forEach(x => x.classList.toggle('active', x.dataset.line === id));
}

/* ───────── Связь (совместимость) ───────── */
function synastry() {
  const A = person(profile), has = !!partner, B = has ? person(partner) : null, res = has ? E.compatibility(A, B) : null;
  const na = first(profile.name), nb = has ? first(partner.name) : '';
  const partsKeys = { path: 'sy.p.path', expr: 'sy.p.expr', soul: 'sy.p.soul', pers: 'sy.p.pers' };
  let right, below = '';
  if (has) {
    const band = C.bands.find(b => res.percent >= b[0]), joint = res.joint, ca = C.compat[E.base(A.path)], cb = C.compat[E.base(B.path)], ga = res.groups[0], gb = res.groups[1];
    right = `<section class="card panel result"><div class="kicker">${t('sy.harmony')}</div><div class="ringrow"><div class="ringwrap"><svg viewBox="0 0 120 120" class="ring" aria-hidden="true"><defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#dbf987"/><stop offset="1" stop-color="#d29265"/></linearGradient></defs><circle class="ring-bg" cx="60" cy="60" r="52" pathLength="100"/><circle class="ring-fg" id="ringFg" cx="60" cy="60" r="52" pathLength="100" stroke="url(#rg)" style="stroke-dasharray:0 100"/></svg><div class="ringnum"><span data-count="${res.percent}" data-suffix="%">${res.percent}%</span></div></div><div><h2>${band[1]}</h2><p>${band[2]}</p></div></div>
      <div class="bars" data-stagger>${res.parts.map(p => `<div class="bar"><div class="barhead"><b>${t(partsKeys[p.key])}</b><em>${p.a} ↔ ${p.b} · ${p.score}%</em></div><div class="track"><i style="--width:${p.score}%;--tone:${p.score >= 72 ? 'var(--lime)' : p.score >= 58 ? 'var(--gold)' : 'var(--copper)'}"></i></div></div>`).join('')}</div>
      <div class="detail-plate"><strong>${t('sy.joint', { n: joint, name: M[joint][0] })}</strong><p>${M[joint][1]}</p></div>
      <p class="notice">${t('sy.calcNote')}</p></section>`;
    below = `<div class="section-title"><h2>${t('sy.inside')}</h2><span>${C.groups[ga]} ↔ ${C.groups[gb]}</span></div>
      <div class="trio" data-stagger><div class="card panel"><div class="kicker">${safe(na)} · ${A.path}</div><h3>${t('sy.brings')}</h3><p>${ca[0]}.</p><small>${t('sy.expects', { x: ca[1] })}</small></div>
      <div class="card panel"><div class="kicker">${safe(nb)} · ${B.path}</div><h3>${t('sy.brings')}</h3><p>${cb[0]}.</p><small>${t('sy.expects', { x: cb[1] })}</small></div>
      <div class="card panel hot"><div class="kicker">${t('sy.hotK')}</div><h3>${t('sy.hotH')}</h3><p>${t('sy.hotP', { a: safe(na), b: safe(nb), fa: ca[2], fb: cb[2], ea: ca[1], eb: cb[1] })}</p></div></div>
      <div class="card panel advice"><div class="kicker">${t('sy.charK')}</div><p>${C.groupRelation(ga, gb)}</p><div class="detail-plate"><strong>${t('sy.dialog')}</strong><p>${M[joint][3]}</p></div></div>`;
  } else {
    right = `<section class="card panel result empty"><div class="kicker">${t('sy.harmony')}</div><div class="empty-orb" aria-hidden="true"><i></i><b>?</b></div><h2>${t('sy.emptyT')}</h2><p>${t('sy.emptyP')}</p><p class="notice">${t('sy.calcNote')}</p></section>`;
  }
  app.innerHTML = basehead(t('sy.kicker'), t('sy.h1'), t('sy.p')) +
    `<div class="layout"><section class="card panel"><div class="kicker">${t('sy.orbit')}</div><div class="pair-figure"><canvas id="pairCanvas" aria-hidden="true"></canvas><div class="pair-number a"><span data-roll="${A.path}">${A.path}</span><small>${safe(na)}</small></div><div class="pair-number b"><span ${has ? `data-roll="${B.path}"` : ''}>${has ? B.path : '?'}</span><small>${safe(nb)}</small></div><div class="pair-center">${has ? res.joint : '·'}<small>${t('sy.link')}</small></div></div>
    <div class="fieldrow"><div><label>${t('sy.you')}<input value="${safe(profile.name)}" disabled></label><label>${t('dlg.birth')}<input type="date" value="${profile.birth}" disabled></label></div>
    <form id="partnerForm" autocomplete="off"><label>${t('sy.pname')}<input id="partnerName" maxlength="60" value="${has ? safe(partner.name) : ''}" placeholder="${safe(t('dlg.namePh'))}" required></label><label>${t('dlg.birth')}<input id="partnerBirth" type="date" min="1900-01-01" max="${dateKey(TODAY)}" value="${has ? partner.birth : ''}" required></label><button class="primary wide" type="submit">${has ? t('sy.rebuild') : t('sy.build')}</button></form></div></section>${right}</div>${below}`;
  $('#partnerForm').addEventListener('submit', e => {
    e.preventDefault();
    const next = { name: $('#partnerName').value.trim(), birth: $('#partnerBirth').value };
    if (!validPerson(next)) return toast(t('toast.partner'));
    partner = next; store('partner', partner); synastry(); FX.play(app); toast(t('toast.orbit'));
  });
  FX.stagger(app); growBars();
  if (has) requestAnimationFrame(() => setTimeout(() => { const r = $('#ringFg'); if (r) r.style.strokeDasharray = res.percent + ' 100'; }, 120));
  startPair();
}
function startPair() {
  const c = $('#pairCanvas'); if (!c) return;
  const parts = Array.from({ length: 46 }, (_, i) => ({ t: Math.random(), s: .0025 + Math.random() * .004, dir: i % 2 ? 1 : -1, off: (Math.random() - .5) * 26, r: .6 + Math.random() * 1.4 }));
  const dust = Array.from({ length: 70 }, (_, i) => [((Math.sin(i * 58.12) * 9999) % 1 + 1) % 1, ((Math.cos(i * 17.12) * 9999) % 1 + 1) % 1]);
  let time = 0;
  (function tick() {
    if (page !== 'synastry' || !c.isConnected) return;
    if (!FX.reduced) time += .016;
    const { g, w, h } = fitCanvas(c), r = Math.min(w * .25, h * .38), cy = h / 2, ax = w * .28, bx = w * .72;
    dust.forEach(([x, y], i) => { g.fillStyle = i % 3 ? '#cbd4b65c' : '#d9c2a2a0'; g.fillRect(x * w, y * h, 1, 1); });
    for (const [x, col, sgn] of [[ax, '#d29265', 1], [bx, '#8dbbb0', -1]]) {
      for (let i = 0; i < 4; i++) { g.strokeStyle = col + (i % 2 ? '50' : '9f'); g.lineWidth = .9; g.beginPath(); g.ellipse(x, cy, r * (.72 + i * .12), r * (.72 + i * .12) * (.7 + i * .07), i * .7 + time * .25 * sgn, 0, Math.PI * 2); g.stroke(); }
      const grd = g.createRadialGradient(x, cy, 4, x, cy, r); grd.addColorStop(0, col + '30'); grd.addColorStop(1, col + '00'); g.fillStyle = grd; g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fill();
    }
    g.strokeStyle = '#dbf98744'; g.setLineDash([3, 5]); g.lineDashOffset = -time * 14; g.beginPath(); g.moveTo(ax, cy); g.lineTo(bx, cy); g.stroke(); g.setLineDash([]);
    if (partner) for (const p of parts) {
      if (!FX.reduced) { p.t += p.s; if (p.t > 1) p.t -= 1; }
      const k = p.dir > 0 ? p.t : 1 - p.t, x = ax + (bx - ax) * k, y = cy + Math.sin(k * Math.PI) * p.off;
      g.globalAlpha = Math.sin(k * Math.PI) * .9; g.fillStyle = p.dir > 0 ? '#e0a47c' : '#9ccfc2'; g.beginPath(); g.arc(x, y, p.r, 0, Math.PI * 2); g.fill();
    }
    g.globalAlpha = 1; g.strokeStyle = '#dbf987'; g.lineWidth = 1; g.beginPath(); g.arc(w / 2, cy, 36 + Math.sin(time * 2) * 2, 0, Math.PI * 2); g.stroke();
    frame = requestAnimationFrame(tick);
  })();
}

/* ───────── Циклы и прогноз ───────── */
function cycles() {
  const date = new Date(calYear, calMonth - 1, 1), days = new Date(calYear, calMonth, 0).getDate(), offset = (date.getDay() + 6) % 7;
  calSelected = Math.min(calSelected, days);
  const ynum = E.personalYear(profile.birth, calYear), mn = E.personalMonth(profile.birth, calYear, calMonth), dn = E.personalDay(profile.birth, calYear, calMonth, calSelected);
  const md = E.monthDays(profile.birth, calYear, calMonth), yf = C.year[ynum];
  const pin = E.pinnacles(profile.birth), curPeriod = E.currentPeriod(profile.birth, TODAY);
  if (periodSelected < 0) periodSelected = Math.max(0, curPeriod);
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i); return { d, n: E.personalDay(profile.birth, d.getFullYear(), d.getMonth() + 1, d.getDate()) }; });
  const wk = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(LOC, { weekday: 'short' }));
  const kindGroups = Object.keys(C.dayKinds).map(k => `<div class="kindgroup"><div class="kicker">${KIND[k]} &nbsp; ${C.dayKinds[k][0]} · ${C.dayKinds[k][2]}</div><p>${C.dayKinds[k][1]}</p><div class="daychips">${md.filter(x => x.kind === k).map(x => `<button class="chip ${x.day === calSelected ? 'on' : ''}" data-day="${x.day}">${x.day}</button>`).join('') || '—'}</div></div>`).join('');
  const P = pin.periods[periodSelected], ch = pin.challenges[periodSelected];
  app.innerHTML = basehead(t('cy.kicker'), t('cy.h1'), t('cy.p')) +
    `<section class="card forecast" style="--tone:${tone(ynum)}"><div class="fdisc"><span data-roll="${ynum}">${ynum}</span><small>${t('cy.py', { y: calYear })}</small></div><div class="ftext"><div class="kicker">${t('cy.yearK')}</div><h2>${yf[0]}</h2><p>${yf[1]}</p><div class="dodont"><div><small>${t('cy.good')}</small>${yf[2].map(x => `<span class="do">✓ ${x}</span>`).join('')}</div><div><small>${t('cy.care')}</small>${yf[3].map(x => `<span class="dont">× ${x}</span>`).join('')}</div></div></div></section>
    <div class="card panel" style="margin:16px 0"><div class="kicker">${t('cy.week')}</div><div class="weekstrip" data-stagger>${week.map((x, i) => `<button class="weekday-card ${i === 0 ? 'now' : ''}" style="--tone:${tone(x.n)}" data-goto="${dateKey(x.d)}"><small>${i === 0 ? t('cy.today') : x.d.toLocaleDateString(LOC, { weekday: 'short' })}</small><strong>${x.n}</strong><span>${KIND[E.dayKind(x.n)]} ${x.d.getDate()} ${x.d.toLocaleDateString(LOC, { month: 'short' }).replace('.', '')}</span></button>`).join('')}</div></div>
    <div class="card panel" style="margin-bottom:16px"><div class="kicker">${t('cy.nine')}</div><div class="yearline" data-stagger>${Array.from({ length: 9 }, (_, i) => { const y = calYear - ynum + 1 + i; return `<button class="yearbox ${y === calYear ? 'active' : ''}" data-year="${y}"><small>${y}</small><b>${E.personalYear(profile.birth, y)}</b></button>`; }).join('')}</div></div>
    <div class="layout"><section class="card panel"><div class="cycle-head"><div><div class="kicker">${t('cy.cal')}</div><h2 style="text-transform:capitalize">${date.toLocaleDateString(LOC, { month: 'long', year: 'numeric' })}</h2></div><div class="pager"><button data-cal="-1" title="${t('cy.prev')}" aria-label="${t('cy.prev')}">‹</button><button data-cal="1" title="${t('cy.next')}" aria-label="${t('cy.next')}">›</button></div></div>
    <div class="calendar">${wk.map(x => `<div class="weekday">${x}</div>`).join('')}${Array.from({ length: offset }, () => '<div></div>').join('')}${md.map(x => { const now = calYear === currentYear && calMonth === TODAY.getMonth() + 1 && x.day === TODAY.getDate(); return `<button class="calday ${x.day === calSelected ? 'active ' : ''}${now ? 'now' : ''}" style="--tone:${tone(x.n)}" data-day="${x.day}" aria-label="${t('cy.dayAria', { d: x.day, n: x.n })}"><small>${x.day} <i>${KIND[x.kind]}</i></small><strong>${x.n}</strong></button>`; }).join('')}</div>
    <p class="legend2">${Object.keys(KIND).map(k => `<span>${KIND[k]} ${C.dayKinds[k][0].toLowerCase()}</span>`).join('')}</p><button class="smallbtn" style="margin-top:12px" data-action="today">${t('cy.back')}</button></section>
    <section class="card panel"><div class="kicker">${t('cy.pdK', { d: `${calSelected}.${pad(calMonth)}.${calYear}` })}</div><div class="cycle-number" style="color:${tone(dn)}" data-roll="${dn}">${dn}</div><h2>${M[dn][0]}</h2><p>${C.day[dn]} ${M[dn][1]}</p>
    <div class="detail-plate"><strong>${t('cy.theme')}</strong><p>${M[dn][3]}</p></div><div class="detail-plate"><strong>${t('cy.monthTheme', { n: mn })}</strong><p>${C.month[mn]}</p></div>
    <div class="statlist" style="margin-top:15px"><div class="statline"><strong>${ynum}</strong><span><b>${t('cy.pyear')}</b><small>${yf[0]}</small></span></div><div class="statline"><strong>${mn}</strong><span><b>${t('cy.pmonth')}</b><small>${M[mn][0]}</small></span></div></div>
    <p class="notice">${t('cy.formula')}</p><button class="ghost wide" data-route="journal">${t('cy.journal')}</button></section></div>
    <div class="section-title"><h2>${t('cy.best')}</h2><span>${t('cy.bestHint')}</span></div><div class="kindgrid" data-stagger>${kindGroups}</div>
    <div class="section-title"><h2>${t('cy.chapters')}</h2><span>${t('cy.chaptersHint')}</span></div>
    <div class="periods" data-stagger>${pin.periods.map((p, i) => `<button class="card period ${i === periodSelected ? 'active' : ''} ${i === curPeriod ? 'current' : ''}" style="--tone:${tone(p.n)}" data-period="${i}"><small>${i === curPeriod ? t('cy.now') : ''}${t('cy.chapter', { n: i + 1 })}</small><strong>${p.n}</strong><span>${p.to == null ? t('cy.ages', { a: p.from, b: '…' }) : t('cy.ages', { a: p.from, b: p.to })}</span><em>${p.years[0]}${p.years[1] ? '–' + p.years[1] : '→'}</em></button>`).join('')}</div>
    <div class="card panel" id="periodInfo"><div class="kicker">${t('cy.chK', { n: periodSelected + 1, num: P.n, name: M[P.n][0].toUpperCase() })}</div><p>${M[P.n][1]}</p><div class="detail-plate"><strong>${t('cy.challenge', { n: ch })}</strong><p>${C.challenges[ch]}</p></div><p class="notice">${t('cy.pinNote')}</p></div>`;
  FX.stagger(app);
}

/* ───────── Удача ───────── */
function nextDays(kind, count = 5) {
  const out = [];
  for (let i = 0; i < 90 && out.length < count; i++) {
    const d = new Date(TODAY.getFullYear(), TODAY.getMonth(), TODAY.getDate() + i), n = E.personalDay(profile.birth, d.getFullYear(), d.getMonth() + 1, d.getDate());
    if (E.dayKind(n) === kind) out.push({ d, n });
  }
  return out;
}
function fortune() {
  const P = person(profile), T = todayNumbers(), f = C.fortune[E.base(P.path)], fd = C.fortune[T.day], fe = C.fortune[E.base(P.destiny)];
  const key = [...new Set([P.path, P.destiny, P.soul, T.year])], resonant = E.resonantDates([P.path, P.destiny], TODAY.getFullYear(), TODAY.getMonth() + 1);
  const swatch = ([name, hex]) => `<button class="swatch" style="--c:${hex}" data-copy="${hex}" title="${t('fo.copy', { c: hex })}"><i></i><span>${name}</span><small>${hex}</small></button>`;
  const picks = nextDays(intent), role = n => (n === P.path ? 'fo.r.path' : n === P.destiny ? 'fo.r.expr' : n === P.soul ? 'fo.r.soul' : 'fo.r.year');
  app.innerHTML = basehead(t('fo.kicker'), t('fo.h1'), t('fo.p')) +
    `<section class="card fortune-hero" style="--c:${fd.colors[0][1]};--tone:${tone(T.day)}"><div class="orb"><i></i><b data-roll="${T.day}">${T.day}</b></div><div class="ftext"><div class="kicker">${t('fo.heroK')}</div><h2>${fd.colors[0][0]} · ${M[T.day][0]}</h2><p>${t('fo.heroP', { d: C.day[T.day], m: fd.motto, w: lang === 'en' ? fd.day : fd.day.toLowerCase() })}</p><div class="swatches">${fd.colors.map(swatch).join('')}</div></div></section>
    <div class="fortune-grid" data-stagger>
    <section class="card panel"><div class="kicker">${t('fo.numsK')}</div><h2>${t('fo.code')}</h2><div class="numchips">${key.map(n => `<span class="numchip" style="--tone:${tone(n)}"><b data-roll="${n}">${n}</b><small>${t(role(n))}</small></span>`).join('')}</div><p>${t('fo.numsP')}</p></section>
    <section class="card panel"><div class="kicker">${t('fo.colorsK')}</div><h2>${t('fo.palette')}</h2><div class="swatches">${[...f.colors, ...fe.colors.filter(c => !f.colors.some(x => x[0] === c[0]))].map(swatch).join('')}</div><p>${t('fo.colorsP', { p: P.path, e: P.destiny })}</p></section>
    <section class="card panel"><div class="kicker">${t('fo.planetK', { p: f.planet.toUpperCase() })}</div><h2>${f.stone}</h2><div class="statlist"><div class="statline"><strong>◷</strong><span><b>${t('fo.powerDay')}</b><small>${f.day}</small></span></div><div class="statline"><strong>✧</strong><span><b>${t('fo.motto', { n: E.base(P.path) })}</b><small>${f.motto}</small></span></div></div><p>${t('fo.planetsP')}</p></section></div>
    <div class="layout" style="margin-top:16px"><section class="card panel"><div class="kicker">${t('fo.plannerK')}</div><h2>${t('fo.when')}</h2><div class="intents">${Object.keys(KIND).map(k => `<button class="smallbtn ${intent === k ? 'selected' : ''}" data-intent="${k}">${KIND[k]} ${t('intent.' + k)}</button>`).join('')}</div><p>${t('fo.plannerP', { k: C.dayKinds[intent][1] })}</p>
    <div class="datelist" data-stagger>${picks.map(x => `<button class="dateitem" style="--tone:${tone(x.n)}" data-goto="${dateKey(x.d)}"><strong>${x.n}</strong><span><b>${x.d.toLocaleDateString(LOC, { weekday: 'long', day: 'numeric', month: 'long' })}</b><small>${C.day[x.n]}</small></span><em>›</em></button>`).join('')}</div></section>
    <section class="card panel"><div class="kicker">${t('fo.resK', { m: TODAY.toLocaleDateString(LOC, { month: 'long' }).toUpperCase() })}</div><h2>${t('fo.resH')}</h2><p>${t('fo.resP')}</p><div class="daychips big">${resonant.map(d => `<span class="chip on">${d}</span>`).join('') || '—'}</div>
    <div class="detail-plate"><strong>${t('fo.howT')}</strong><p>${t('fo.howP')}</p></div><button class="ghost wide" data-route="cycles">${t('fo.openCal')}</button></section></div>`;
  FX.stagger(app);
}

/* ───────── Атлас ───────── */
function atlas() {
  const ns = atlasFilter === 'master' ? [11, 22, 33] : atlasFilter === 'base' ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : order;
  app.innerHTML = basehead(t('at.kicker'), t('at.h1'), t('at.p')) +
    `<div class="filterbar">${[['all', t('at.all')], ['base', t('at.base')], ['master', t('at.master')]].map(([k, x]) => `<button class="smallbtn ${atlasFilter === k ? 'selected' : ''}" data-filter="${k}">${x}</button>`).join('')}</div>
    <div class="atlasgrid" data-stagger>${ns.map(n => `<button class="card atlas-card" style="--tone:${tone(n)}" data-atlas="${n}">${glyph(n)}<div class="kicker">${n > 9 ? t('insp.master') : t('at.arch')}</div><strong>${n}</strong><h3>${M[n][0]}</h3><p>${M[n][2].join(' · ')}</p></button>`).join('')}</div>
    <p class="notice">${t('at.note')}</p>`;
  drawGlyphs(); FX.stagger(app);
}
function openAtlas(n) {
  const d = M[n]; if (!d) return;
  let box = $('#atlasDialog');
  if (!box) { box = document.createElement('dialog'); box.id = 'atlasDialog'; document.body.appendChild(box); }
  box.innerHTML = `<button type="button" class="close" data-action="close-atlas" aria-label="${t('dlg.close')}">×</button><div class="kicker">${n > 9 ? t('insp.master') : t('at.archN')}</div><div class="cycle-number" style="color:${tone(n)}">${n}</div><h2>${d[0]}</h2><p>${d[1]}</p>${tags(d[2])}<div class="detail-plate"><strong>${t('at.shadow')}</strong><p>${d[4]}</p></div><div class="detail-plate"><strong>${t('at.question')}</strong><p>${d[3]}</p></div><button class="primary wide" data-action="atlas-page">${t('at.openAll')}</button>`;
  if (!box.open) box.showModal();
}

/* ───────── Журнал ───────── */
const moodChoices = [['☼', 'mood.joy'], ['◌', 'mood.calm'], ['✳', 'mood.insp'], ['☁', 'mood.tired'], ['◑', 'mood.anx']];
function journal() {
  const dn = todayNumbers().day;
  app.innerHTML = basehead(t('jr.kicker'), t('jr.h1'), t('jr.p')) +
    `<div class="journal-grid"><section class="card panel"><div class="kicker">${t('jr.today', { n: dn })}</div><h2>${M[dn][0]}</h2><div class="detail-plate"><strong>${t('jr.qDay')}</strong><p>${M[dn][3]}</p></div><form id="journalForm"><label>${t('jr.feel')}</label><div class="moods">${moodChoices.map(([v, k]) => `<button type="button" class="mood ${mood === v ? 'active' : ''}" data-mood="${v}" title="${t(k)}" aria-label="${t(k)}">${v}</button>`).join('')}</div><label for="entryText">${t('jr.entry')}<textarea id="entryText" maxlength="4000" placeholder="${safe(t('jr.ph'))}" required></textarea></label><button class="primary wide" type="submit">${t('jr.save')}</button></form></section>
    <section class="card panel"><div class="kicker">${t('jr.archive', { n: entries.length })}</div><h2>${t('jr.mine')}</h2><div id="entries">${entries.length ? entries.map(e => `<div class="entry"><button data-delete="${safe(e.id)}" title="${t('jr.del')}" aria-label="${t('jr.del')}">×</button><small>${safe(e.iso ? formatDate(e.iso) : e.date)} · ${safe(e.mood)} · ${t('jr.num', { n: e.n })}</small><p>${safe(e.text)}</p></div>`).join('') : `<div class="empty-state">${t('jr.empty')}</div>`}</div></section></div>`;
  $('#journalForm').addEventListener('submit', e => {
    e.preventDefault();
    const text = $('#entryText').value.trim(); if (!text) return;
    entries.unshift({ id: Date.now().toString(), iso: dateKey(TODAY), mood, n: dn, text }); store('entries', entries); journal(); toast(t('toast.saved'));
  });
}

/* ───────── Каркас ───────── */
function toast(s) { const e = $('#toast'); e.textContent = s; e.classList.add('show'); clearTimeout(toast.timer); toast.timer = setTimeout(() => e.classList.remove('show'), 2400); }
const pages = { home, matrix, synastry, cycles, fortune, atlas, journal };
function render(next, keep) {
  if (!pages[next]) next = 'home';
  cancelAnimationFrame(frame); page = next;
  $$('#nav button').forEach(b => { const on = b.dataset.page === page; b.classList.toggle('active', on && !!profile); if (on && profile) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  header();
  if (!profile) welcome(); else pages[page]();
  FX.play(app); FX.stagger(app); if (profile) FX.scramble($('.pagehead h1 em'));
  if (!keep) window.scrollTo({ top: 0, behavior: 'instant' });
}
function go(next) { if (!pages[next]) return; if (location.hash === '#' + next) render(next); else location.hash = next; }

function ritualSteps(p) {
  const [y, m, d] = E.split(p.birth), lp = E.lifePath(p.birth), nm = E.nameProfile(p.name), pm = E.psychomatrix(p.birth), py = E.personalYear(p.birth, currentYear);
  return [
    t('rt.date', { d: `${pad(d)}.${pad(m)}.${y}` }),
    t('rt.parts', { d, dv: lp.parts.d, m, mv: lp.parts.m, y, yv: lp.parts.y }),
    `${lp.parts.d} + ${lp.parts.m} + ${lp.parts.y} = ${lp.total} → ${lp.n}`,
    t('rt.name', { n: first(p.name), a: nm.destiny.sum, an: nm.destiny.n, v: nm.soul.sum, vn: nm.soul.n }),
    t('rt.matrix', { w: pm.work.join(' · ') }),
    t('rt.year', { y: currentYear, n: py })
  ];
}

async function submitProfile(name, birth, fromDialog) {
  name = (name || '').trim();
  if (!E.nameProfile(name).valid) return toast(t('toast.name'));
  if (!validBirth(birth)) return toast(t('toast.birth'));
  profile = { name, birth }; store('profile', profile); selectedOrbit = 'life'; lineSelected = ''; periodSelected = -1;
  if (fromDialog) dialog.close();
  await FX.ritual(ritualSteps(profile), { n: E.lifePath(birth).n, label: t('rt.label') }, { kicker: t('rt.kicker'), skip: t('rt.skip') });
  if (location.hash.slice(1) === 'home') render('home'); else location.hash = 'home';
  toast(t('toast.built'));
}

$('#profileButton').addEventListener('click', () => { header(); dialog.showModal(); });
$('#closeProfile').addEventListener('click', () => dialog.close());
$('#profileForm').addEventListener('submit', e => { e.preventDefault(); submitProfile($('#nameInput').value, $('#birthInput').value, true); });

document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.setlang) setLang(d.setlang);
  else if (d.page) go(d.page);
  else if (d.route) go(d.route);
  else if (d.metric) showInspector(d.metric);
  else if (d.atlas) openAtlas(+d.atlas);
  else if (d.cell) matrixDetail(+d.cell);
  else if (d.line) lineDetail(d.line);
  else if (d.filter) { atlasFilter = d.filter; atlas(); }
  else if (d.year) { calYear = +d.year; cycles(); FX.play(app); }
  else if (d.cal) { const m = new Date(calYear, calMonth - 1 + (+d.cal), 1); calYear = m.getFullYear(); calMonth = m.getMonth() + 1; calSelected = 1; cycles(); }
  else if (d.day) { calSelected = +d.day; cycles(); FX.play(app); }
  else if (d.goto) { const g = parseDate(d.goto); calYear = g.getFullYear(); calMonth = g.getMonth() + 1; calSelected = g.getDate(); go('cycles'); }
  else if (d.period) { periodSelected = +d.period; cycles(); }
  else if (d.intent) { intent = d.intent; fortune(); FX.play(app); }
  else if (d.copy) { navigator.clipboard?.writeText(d.copy).then(() => toast(t('toast.color', { c: d.copy })), () => toast(d.copy)); }
  else if (d.mood) { mood = d.mood; $$('.mood').forEach(x => x.classList.toggle('active', x.dataset.mood === mood)); }
  else if (d.delete) { entries = entries.filter(x => x.id !== d.delete); store('entries', entries); journal(); toast(t('toast.deleted')); }
  else if (d.action) {
    switch (d.action) {
      case 'profile': header(); dialog.showModal(); break;
      case 'pause': orbitPaused = !orbitPaused; b.textContent = orbitPaused ? '▷' : 'Ⅱ'; break;
      case 'zoom': zoom = zoom === 1 ? .82 : 1; b.textContent = zoom === 1 ? '⊕' : '⊖'; break;
      case 'reset': orbitAngle = 0; zoom = 1; toast(t('toast.reset')); break;
      case 'today': calYear = currentYear; calMonth = TODAY.getMonth() + 1; calSelected = TODAY.getDate(); cycles(); break;
      case 'close-atlas': $('#atlasDialog').close(); break;
      case 'atlas-page': $('#atlasDialog').close(); atlasFilter = 'all'; go('atlas'); break;
    }
  }
});
document.addEventListener('click', e => {
  if (e.target instanceof HTMLDialogElement) {
    const r = e.target.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) e.target.close();
  }
});
addEventListener('hashchange', () => render(location.hash.substring(1)));
addEventListener('resize', () => { drawGlyphs(); });

applyStatic(); FX.ambient(); FX.pointerFX();
render(location.hash.substring(1) || 'home');
