import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';
import { adaptPythonEval, loadPythonEval } from '../src/python-eval.js';
import { csvCell, migrateBackup, questionErrors, validateBank, validateProfile } from '../src/validation.js';

const root = new URL('..', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const good = {
  id: 'x-1', stem: '¿?', type: 'single', level: 1, sub: 's', comp: 'c', concept: 'k', pitfall: 'p', sec: 30, evidence: 'requisito', verified: 'razonado', refs: [],
  options: ['a', 'b', 'c', 'd'].map((t, i) => ({ t, ok: i === 0, why: 'w' })),
};

test('el banco publicado pasa la validación y el índice coincide', () => {
  execFileSync(process.execPath, ['scripts/validate-bank.mjs'], { cwd: root, stdio: 'pipe' });
  const index = read('data/questions/index.json');
  const files = readdirSync(new URL('data/questions/', root)).filter((f) => f !== 'index.json');
  const total = files.reduce((s, f) => s + read(`data/questions/${f}`).questions.length, 0);
  assert.equal(index.total, total);
  assert.equal(Object.keys(index.areas).length, files.length);
});

test('rechaza estructuras inconsistentes, duplicados y fuentes peligrosas', () => {
  assert.deepEqual(questionErrors(good), []);
  assert.ok(questionErrors({ ...good, options: good.options.slice(1) }).length);
  assert.ok(questionErrors({ ...good, verified: 'doc' }).includes('sin referencias'));
  assert.ok(questionErrors({ ...good, refs: ['nada'] }, new Set()).length);
  const bank = { schemaVersion: 1, area: 'xx', questions: [good, good] };
  assert.ok(validateBank(bank).some((e) => e.includes('duplicado')));
  assert.ok(validateBank({ ...bank, sources: [{ id: 's', title: 't', url: 'javascript:alert(1)' }] }).some((e) => e.includes('fuente')));
  assert.ok(validateBank(null).length);
  assert.ok(validateProfile({ id: 'ok-id', role: 'r', weights: { a: 1 }, url: 'javascript:alert(1)' }).length);
});

test('CSV neutraliza fórmulas y conserva números negativos', () => {
  assert.equal(csvCell('=HYPERLINK("x")'), '"\'=HYPERLINK(""x"")"');
  assert.equal(csvCell(-3), '"-3"');
});

test('migración de respaldos: descarta lo inválido y rechaza archivos ajenos', () => {
  const out = migrateBackup({ app: 'TechnicalAssessmentTrainer', version: 0, attempts: [{ id: 'a', result: {} }, { id: 'b' }], banks: [{}] });
  assert.deepEqual([out.version, out.attempts.length, out.banks.length], [1, 1, 0]);
  assert.throws(() => migrateBackup({ app: 'otro' }));
  assert.throws(() => migrateBackup({ app: 'TechnicalAssessmentTrainer', version: 99 }));
});

test('adaptador PythonEval3000: lee el dataset real sin copiarlo', () => {
  const data = read('../PythonEval3000/data/questions.quiz.json');
  const out = adaptPythonEval(data);
  assert.equal(out.questions.length + out.skipped + out.duplicates, data.questions.length);
  assert.ok(out.questions.length > 1000);
  const q = out.questions[0];
  assert.equal(q.id, `pe3000-${q.originId}`);
  assert.equal(q.options.filter((o) => o.ok).length, 1);
});

test('adaptador: degrada si no está disponible o cambia el formato', async () => {
  assert.deepEqual(adaptPythonEval({ otra: 1 }).questions, []);
  const down = await loadPythonEval([], async () => ({ ok: false, status: 404 }));
  assert.deepEqual([down.ok, down.questions.length], [false, 0]);
});
