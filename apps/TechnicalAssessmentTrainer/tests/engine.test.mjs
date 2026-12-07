import assert from 'node:assert/strict';
import test from 'node:test';
import {
  allocate, createAttempt, finishAttempt, gradeCredit, isExpired, normalizeQuestion, remainingMs, scoreAttempt, selectQuestions, seededRandom, shuffle,
} from '../src/engine.js';

const single = (id, area = 'a', level = 1) => normalizeQuestion({
  id, type: 'single', level, options: [{ t: 'bien', ok: true }, { t: 'x', ok: false }, { t: 'y', ok: false }, { t: 'z', ok: false }],
}, area);

test('la mezcla es reproducible con semilla y no altera la respuesta correcta', () => {
  assert.deepEqual(shuffle([1, 2, 3, 4, 5], seededRandom('s')), shuffle([1, 2, 3, 4, 5], seededRandom('s')));
  const q = single('a-1');
  const mixed = { ...q, options: shuffle(q.options, seededRandom('otra')) };
  assert.equal(gradeCredit(mixed, 'o0'), 1);
  assert.equal(gradeCredit(mixed, 'o1'), 0);
});

test('reparto estratificado respeta pesos y disponibilidad', () => {
  assert.deepEqual(allocate({ a: 3, b: 1 }, { a: 50, b: 50 }, 20), { a: 15, b: 5 });
  assert.deepEqual(allocate({ a: 9, b: 1 }, { a: 2, b: 50 }, 10), { a: 2, b: 8 });
  assert.equal(Object.values(allocate({ a: 1, b: 1, c: 1 }, { a: 9, b: 9, c: 9 }, 10)).reduce((s, n) => s + n, 0), 10);
});

test('selección sin duplicados, con semilla y con aviso cuando faltan preguntas', () => {
  const pool = [...Array(30)].map((_, i) => single(`a-${i}`, i % 2 ? 'a' : 'b'));
  const one = selectQuestions([...pool, ...pool], { count: 10, seed: '7', weights: { a: 1, b: 1 } });
  const two = selectQuestions(pool, { count: 10, seed: '7', weights: { a: 1, b: 1 } });
  assert.equal(new Set(one.questions.map((q) => q.id)).size, 10);
  assert.deepEqual(one.questions.map((q) => q.id), two.questions.map((q) => q.id));
  assert.equal(selectQuestions(pool, { count: 99, seed: '1' }).warnings.length, 1);
  assert.match(selectQuestions(pool, { count: 5, seed: '1', levels: [4] }).warnings[0], /dificultad/);
});

test('crédito parcial, numéricas, orden y asociación', () => {
  const multi = { type: 'multi', options: [{ id: 'a', ok: true }, { id: 'b', ok: true }, { id: 'c', ok: false }, { id: 'd', ok: false }] };
  assert.equal(gradeCredit(multi, ['a']), 0);
  assert.equal(gradeCredit(multi, ['a'], { partial: true }), 0.5);
  assert.equal(gradeCredit(multi, ['a', 'c'], { partial: true }), 0);
  assert.equal(gradeCredit(multi, ['b', 'a']), 1);
  assert.equal(gradeCredit({ type: 'numeric', answer: 0.25, tol: 0.01 }, '0,255'), 1);
  assert.equal(gradeCredit({ type: 'numeric', answer: 5, tol: 0 }, 'abc'), 0);
  assert.equal(gradeCredit({ type: 'order', items: ['a', 'b', 'c'] }, [0, 1, 2]), 1);
  assert.equal(gradeCredit({ type: 'match', pairs: [[1, 2], [3, 4]] }, { 0: '0', 1: '0' }, { partial: true }), 0.5);
  assert.equal(gradeCredit({ type: 'open' }, 'texto'), null);
});

test('puntuación: porcentaje, precisión, penalización y división por cero', () => {
  const qs = [single('a-1'), single('a-2'), single('a-3'), single('a-4')];
  const r = scoreAttempt(qs, { 'a-1': 'o0', 'a-2': 'o1', 'a-3': 'o0' }, { 'a-1': 10, 'a-2': 20, 'a-3': 30 }, { penalty: 0.5 });
  assert.deepEqual([r.correct, r.wrong, r.omitted, r.percentage, r.precision, r.weighted, r.avgSeconds], [2, 1, 1, 50, 66.7, 37.5, 20]);
  const empty = scoreAttempt(qs, {});
  assert.deepEqual([empty.precision, empty.avgSeconds, empty.percentage], [0, null, 0]);
});

test('el temporizador usa la fecha límite persistida y finalizar es idempotente', () => {
  const qs = [single('a-1')];
  const attempt = createAttempt(qs, { minutes: 15 }, { now: 1000, seed: 'x' });
  const reloaded = JSON.parse(JSON.stringify(attempt));
  assert.equal(remainingMs(reloaded, 1000 + 60000), 14 * 60000);
  assert.equal(isExpired(reloaded, 1000 + 16 * 60000), true);
  const done = finishAttempt(reloaded, qs, 1000 + 60 * 60000);
  assert.equal(done.expired, true);
  assert.equal(done.usedMs, 15 * 60000);
  assert.equal(finishAttempt(done, qs, 9e12), done);
  assert.equal(remainingMs(createAttempt(qs, { minutes: 0 })), Infinity);
});
