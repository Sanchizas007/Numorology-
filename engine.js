/* NUMEN · расчётное ядро. Чистые функции без DOM: работает в браузере и в Node (см. test/engine.test.js).
   Системы: пифагорейская нумерология (путь, выражение, душа, личность, циклы, пинаклы, вызовы, кармические долги)
   и психоматрица А. Александрова (квадрат Пифагора). Даты везде в формате 'YYYY-MM-DD'. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.NumenEngine = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MASTERS = [11, 22, 33];
  const KARMIC = [13, 14, 16, 19];

  const sum = n => String(Math.abs(Math.trunc(+n || 0))).split('').reduce((s, d) => s + Number(d), 0);
  // Цепочка свёртки: [исходное, ..., итог]. Мастер-числа 11/22/33 останавливают свёртку, если masters=true.
  const chain = (n, masters = true) => {
    n = Math.abs(Math.trunc(+n || 0));
    const c = [n];
    while (n > 9 && !(masters && MASTERS.includes(n))) { n = sum(n); c.push(n); }
    return c;
  };
  const reduce = (n, masters = true) => chain(n, masters).at(-1);
  const base = n => (n > 9 ? sum(n) : n); // 11→2, 22→4, 33→6
  const karmicIn = c => c.find(x => KARMIC.includes(x)) ?? null;
  const split = s => String(s).split('-').map(Number); // [y, m, d]
  const pad = n => String(n).padStart(2, '0');

  /* ───────── Число жизненного пути: день, месяц и год сводятся отдельно, затем складываются ───────── */
  function lifePath(birth) {
    const [y, m, d] = split(birth);
    const dv = reduce(d), mv = reduce(m), yv = reduce(y);
    const total = dv + mv + yv, tc = chain(total);
    return {
      n: tc.at(-1), total, parts: { d: dv, m: mv, y: yv },
      karmic: karmicIn(tc),
      formula: `день ${d}→${dv} · месяц ${m}→${mv} · год ${y}→${yv} = ${total} → ${tc.at(-1)}`
    };
  }

  function birthday(birth) {
    const d = split(birth)[2], c = chain(d);
    return { n: c.at(-1), day: d, karmic: KARMIC.includes(d) ? d : null, formula: `${d} → ${c.at(-1)}` };
  }

  /* ───────── Имя: таблица букв (А=1 … Я=6, циклически), гласные/согласные ───────── */
  const CYR = 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ', LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', VOWELS = 'АЕЁИОУЫЭЮЯAEIOUY';
  const letterValue = ch => {
    ch = ch.toUpperCase();
    let i = CYR.indexOf(ch);
    if (i < 0) i = LAT.indexOf(ch);
    return i < 0 ? 0 : (i % 9) + 1;
  };

  function nameProfile(name) {
    const letters = [...String(name || '')].map(ch => ({ ch: ch.toUpperCase(), v: letterValue(ch) }))
      .filter(l => l.v > 0).map(l => ({ ...l, vowel: VOWELS.includes(l.ch) }));
    const tot = a => a.reduce((s, l) => s + l.v, 0);
    const all = tot(letters), vow = tot(letters.filter(l => l.vowel)), con = tot(letters.filter(l => !l.vowel));
    const freq = Array(10).fill(0);
    letters.forEach(l => freq[l.v]++);
    const top = Math.max(0, ...freq.slice(1));
    const mk = s => { const c = chain(s); return { n: c.at(-1), sum: s, karmic: karmicIn(c) }; };
    return {
      valid: letters.length > 0, letters,
      destiny: mk(all), soul: mk(vow), personality: mk(con),
      freq, lessons: top ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => !freq[n]) : [],
      passion: top ? { numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => freq[n] === top), count: top } : null
    };
  }

  const maturity = (lp, destiny) => reduce(lp + destiny);

  /* ───────── Психоматрица Александрова ─────────
     1-е доп. число = сумма цифр даты; 2-е = сумма цифр 1-го; 3-е = 1-е − 2×(первая цифра дня, записанного как ДД);
     4-е = сумма цифр 3-го. Нули в ячейки не попадают. */
  const GRID = [[1, 4, 7], [2, 5, 8], [3, 6, 9]];
  const LINES = {
    rows: [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
    cols: [[1, 2, 3], [4, 5, 6], [7, 8, 9]],
    diags: [[1, 5, 9], [3, 5, 7]]
  };
  function psychomatrix(birth) {
    const [y, m, d] = split(birth), digits = pad(d) + pad(m) + String(y);
    const w1 = sum(digits), w2 = sum(w1), w3 = Math.abs(w1 - 2 * Number(pad(d)[0])), w4 = sum(w3);
    const work = [w1, w2, w3, w4], counts = Array(10).fill(0);
    for (const ch of digits + work.join('')) counts[+ch]++;
    const line = cells => cells.reduce((s, n) => s + counts[n], 0);
    return {
      counts, work, digits,
      sums: {
        rows: LINES.rows.map(line), cols: LINES.cols.map(line), diags: LINES.diags.map(line)
      },
      formula: `${digits.split('').join('+')} = ${w1} · ${w1} → ${w2} · ${w1} − 2×${pad(d)[0]} = ${w3} · ${w3} → ${w4}`
    };
  }

  /* ───────── Циклы: личный год / месяц / день (без мастер-чисел) ───────── */
  function personalYear(birth, year) { const [, m, d] = split(birth); return reduce(sum(d) + sum(m) + sum(year), false); }
  function personalMonth(birth, year, month) { return reduce(personalYear(birth, year) + month, false); }
  function personalDay(birth, year, month, day) { return reduce(personalMonth(birth, year, month) + day, false); }
  const universalDay = date => reduce(sum(date.getFullYear()) + sum(date.getMonth() + 1) + sum(date.getDate()), false);

  /* ───────── Пинаклы (периоды жизни) и вызовы ───────── */
  function pinnacles(birth) {
    const [y, m, d] = split(birth), lp = base(lifePath(birth).n);
    const M = reduce(m, false), D = reduce(d, false), Y = reduce(y, false);
    const p1 = reduce(M + D), p2 = reduce(D + Y), p3 = reduce(p1 + p2), p4 = reduce(M + Y);
    const end1 = 36 - lp, ends = [end1, end1 + 9, end1 + 18, null], ns = [p1, p2, p3, p4];
    const c1 = Math.abs(M - D), c2 = Math.abs(D - Y), c3 = Math.abs(c1 - c2), c4 = Math.abs(M - Y);
    return {
      periods: ns.map((n, i) => ({ n, from: i ? ends[i - 1] + 1 : 0, to: ends[i], years: [y + (i ? ends[i - 1] + 1 : 0), ends[i] == null ? null : y + ends[i]] })),
      challenges: [c1, c2, c3, c4]
    };
  }
  const ageOn = (birth, date) => {
    const [y, m, d] = split(birth);
    let a = date.getFullYear() - y;
    if (date.getMonth() + 1 < m || (date.getMonth() + 1 === m && date.getDate() < d)) a--;
    return a;
  };
  const currentPeriod = (birth, date) => {
    const age = ageOn(birth, date), p = pinnacles(birth).periods;
    return p.findIndex(x => age >= x.from && (x.to == null || age <= x.to));
  };

  /* ───────── Совместимость ─────────
     Группы: 1-5-7 «ум и свобода», 2-4-8 «форма и опора», 3-6-9 «чувство и творчество». Мастер-числа берутся как 2/4/6.
     База пары: одно число 82, одна группа 88, ум+чувство 72, опора+чувство 76, ум+опора 56; точечные поправки — в PAIR_TUNE.
     Итог = путь 40% + выражение 25% + душа 20% + личность 15%. Это символическая модель, а не измерение отношений. */
  const groupOf = n => ({ 1: 0, 5: 0, 7: 0, 2: 1, 4: 1, 8: 1, 3: 2, 6: 2, 9: 2 })[base(n)];
  const PAIR_TUNE = { '1-8': 70, '2-6': 86, '3-5': 80, '1-3': 80, '1-2': 68, '4-5': 46, '1-4': 50, '2-5': 48, '5-6': 62, '7-8': 52, '3-4': 62, '3-7': 64, '2-9': 78, '6-7': 64 };
  function pairScore(a, b) {
    a = base(a); b = base(b);
    const key = [Math.min(a, b), Math.max(a, b)].join('-');
    if (PAIR_TUNE[key] != null) return PAIR_TUNE[key];
    if (a === b) return 82;
    const ga = groupOf(a), gb = groupOf(b);
    if (ga === gb) return 88;
    const g = [ga, gb].sort().join('');
    return g === '02' ? 72 : g === '12' ? 76 : 56;
  }
  function compatibility(A, B) {
    const parts = [
      ['path', 'Жизненный путь', A.path, B.path, .40], ['expr', 'Выражение', A.destiny, B.destiny, .25],
      ['soul', 'Душа', A.soul, B.soul, .20], ['pers', 'Личность', A.personality, B.personality, .15]
    ].map(([key, label, a, b, w]) => ({ key, label, a, b, w, score: pairScore(a, b) }));
    const percent = Math.round(parts.reduce((s, p) => s + p.score * p.w, 0));
    return { percent, parts, joint: reduce(A.path + B.path), groups: [groupOf(A.path), groupOf(B.path)] };
  }

  /* ───────── Удача: числа, даты месяца, виды дней ───────── */
  const dayKind = n => ({ 1: 'start', 3: 'start', 5: 'start', 4: 'build', 8: 'build', 2: 'bond', 6: 'bond', 7: 'quiet', 9: 'quiet' })[n];
  function monthDays(birth, year, month) {
    const days = new Date(year, month, 0).getDate();
    return Array.from({ length: days }, (_, i) => ({ day: i + 1, n: personalDay(birth, year, month, i + 1), kind: dayKind(personalDay(birth, year, month, i + 1)) }));
  }
  const resonantDates = (keys, year, month) =>
    Array.from({ length: new Date(year, month, 0).getDate() }, (_, i) => i + 1).filter(d => keys.map(base).includes(reduce(d, false)));

  return {
    MASTERS, KARMIC, GRID, LINES, sum, chain, reduce, base, letterValue, split,
    lifePath, birthday, nameProfile, maturity, psychomatrix,
    personalYear, personalMonth, personalDay, universalDay,
    pinnacles, ageOn, currentPeriod, groupOf, pairScore, compatibility, dayKind, monthDays, resonantDates
  };
});
