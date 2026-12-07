import assert from 'node:assert/strict';
import test from 'node:test';
import { DAY, buildPlan, detectAreas, isMastered, planUntil, priorityOf, recommend, review } from '../src/learning.js';

test('repaso espaciado: sube de caja al acertar y vuelve a cero al fallar', () => {
  let s = review(undefined, true, { now: 0 });
  assert.deepEqual([s.box, s.due], [1, DAY]);
  s = review(review(s, true, { now: 0 }), true, { now: 0 });
  assert.equal(isMastered(s), true);
  s = review(s, false, { now: 0 });
  assert.deepEqual([s.box, s.wrong, s.due], [0, 1, 0]);
  assert.ok(priorityOf(s, { now: 1 }) > priorityOf(review(undefined, true, { now: 0 }), { now: 1 }));
});

test('las recomendaciones priorizan peso y debilidad y explican el motivo', () => {
  const qs = [{ id: 'a1', area: 'a' }, { id: 'b1', area: 'b' }];
  const out = recommend(qs, { a1: review(undefined, true), b1: review(undefined, false) }, { a: 1, b: 1 });
  assert.equal(out[0].area, 'b');
  assert.match(out[0].reason, /Aciertas 0%/);
});

test('planes por duración y hasta una fecha', () => {
  const ranked = [{ area: 'a' }, { area: 'b' }];
  assert.equal(buildPlan(ranked, { days: 3, minutes: 120 }).length, 3);
  for (const minutes of [30, 60, 240]) {
    const total = buildPlan(ranked, { days: 1, minutes })[0].blocks.reduce((s, b) => s + b.minutes, 0);
    assert.equal(total, minutes);
  }
  assert.equal(planUntil(ranked, 2.5 * DAY, { now: 0 }).length, 3);
  assert.deepEqual(planUntil(ranked, 0, { now: 1 }), []);
});

test('detección de tecnologías sin falsos positivos por subcadenas', () => {
  const areas = detectAreas('Se requiere Python, Power BI y estadística; manejo de GitHub.').map((a) => a.area);
  assert.deepEqual(new Set(areas), new Set(['python', 'powerbi', 'estadistica', 'git']));
  assert.deepEqual(detectAreas('Gestión semanal de digitalización'), []);
});
