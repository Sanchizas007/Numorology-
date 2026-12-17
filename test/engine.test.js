const test = require('node:test');
const assert = require('node:assert/strict');
const E = require('../engine.js');

test('свёртка и мастер-числа', () => {
  assert.equal(E.reduce(29), 11);
  assert.equal(E.reduce(29, false), 2);
  assert.equal(E.reduce(44), 8);
  assert.deepEqual(E.chain(49), [49, 13, 4]);
});

test('жизненный путь: день, месяц, год сводятся отдельно', () => {
  const a = E.lifePath('1993-04-17');
  assert.deepEqual(a.parts, { d: 8, m: 4, y: 22 });
  assert.equal(a.total, 34);
  assert.equal(a.n, 7);
  assert.equal(E.lifePath('1981-04-19').n, 6);
  assert.equal(E.lifePath('1990-11-29').parts.d, 11);
});

test('кармические долги ловятся по всей цепочке свёртки', () => {
  const k = E.lifePath('2000-05-09');
  assert.equal(k.total, 16);
  assert.equal(k.karmic, 16);
  assert.equal(k.n, 7);
  assert.equal(E.birthday('1990-03-13').karmic, 13);
  assert.equal(E.birthday('1990-03-14').karmic, 14);
  assert.equal(E.birthday('1990-03-15').karmic, null);
});

test('психоматрица Александрова: классический пример 24.06.1962', () => {
  const m = E.psychomatrix('1962-06-24');
  assert.deepEqual(m.work, [30, 3, 26, 8]);
  assert.deepEqual(m.counts.slice(1), [1, 3, 2, 1, 0, 3, 0, 1, 1]);
});

test('психоматрица: первая цифра дня берётся из записи ДД (для 05 это 0)', () => {
  const m = E.psychomatrix('1990-03-05');
  assert.equal(m.work[2], m.work[0]);
});

test('линии квадрата считают суммы по строкам, столбцам, диагоналям', () => {
  const m = E.psychomatrix('1962-06-24'), c = m.counts;
  assert.deepEqual(m.sums.rows, [c[1] + c[4] + c[7], c[2] + c[5] + c[8], c[3] + c[6] + c[9]]);
  assert.deepEqual(m.sums.cols, [c[1] + c[2] + c[3], c[4] + c[5] + c[6], c[7] + c[8] + c[9]]);
  assert.deepEqual(m.sums.diags, [c[1] + c[5] + c[9], c[3] + c[5] + c[7]]);
});

test('имя: выражение, душа, личность; кириллица и латиница', () => {
  const p = E.nameProfile('Анна');
  assert.equal(p.destiny.sum, 14);
  assert.equal(p.soul.sum, 2);
  assert.equal(p.personality.sum, 12);
  assert.equal(p.destiny.n, 5);
  assert.equal(p.destiny.karmic, 14);
  assert.deepEqual(p.passion, { numbers: [1, 6], count: 2 });
  assert.equal(E.nameProfile('John').destiny.sum, 1 + 6 + 8 + 5);
  assert.equal(E.nameProfile('123 !!').valid, false);
});

test('кармические уроки — цифры, которых нет в имени', () => {
  const p = E.nameProfile('Анна');
  assert.deepEqual(p.lessons, [2, 3, 4, 5, 7, 8, 9]);
});

test('личный год / месяц / день', () => {
  assert.equal(E.personalYear('1993-04-17', 2026), 4);
  assert.equal(E.personalMonth('1993-04-17', 2026, 12), 7);
  assert.equal(E.personalDay('1993-04-17', 2026, 12, 17), 6);
  for (let y = 2020; y < 2040; y++) assert.ok(E.personalYear('1987-09-30', y) >= 1 && E.personalYear('1987-09-30', y) <= 9);
});

test('девятилетний цикл идёт подряд 1..9', () => {
  const seq = Array.from({ length: 18 }, (_, i) => E.personalYear('1993-04-17', 2020 + i));
  for (let i = 1; i < seq.length; i++) assert.equal(seq[i], seq[i - 1] % 9 + 1);
});

test('пинаклы и вызовы', () => {
  const p = E.pinnacles('1993-04-17');
  assert.deepEqual(p.periods.map(x => x.n), [3, 3, 6, 8]);
  assert.deepEqual(p.periods.map(x => x.to), [29, 38, 47, null]);
  assert.deepEqual(p.periods.map(x => x.from), [0, 30, 39, 48]);
  assert.deepEqual(p.challenges, [4, 4, 0, 0]);
  assert.equal(E.currentPeriod('1993-04-17', new Date(2026, 11, 17)), 1);
});

test('совместимость симметрична и укладывается в 0..100', () => {
  const A = { path: 7, destiny: 5, soul: 2, personality: 3 }, B = { path: 3, destiny: 8, soul: 6, personality: 9 };
  const ab = E.compatibility(A, B), ba = E.compatibility(B, A);
  assert.equal(ab.percent, ba.percent);
  assert.ok(ab.percent > 0 && ab.percent <= 100);
  assert.equal(E.pairScore(11, 2), E.pairScore(2, 2));
  assert.ok(E.pairScore(4, 5) < E.pairScore(4, 8));
});

test('дни месяца получают тип по личному дню', () => {
  const days = E.monthDays('1993-04-17', 2026, 2);
  assert.equal(days.length, 28);
  assert.ok(days.every(d => ['start', 'build', 'bond', 'quiet'].includes(d.kind)));
  assert.deepEqual(E.resonantDates([7], 2026, 1), [7, 16, 25]);
});
