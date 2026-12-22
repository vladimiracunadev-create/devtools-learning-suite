// Valida el banco y los perfiles.
//   node scripts/validate-bank.mjs          solo comprueba (CI)
//   node scripts/validate-bank.mjs --write  además mezcla alternativas y regenera índice e informes
// La validación es estructural: no demuestra que el contenido sea técnicamente correcto.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEVELS, TYPES, seededRandom, shuffle } from '../src/engine.js';
import { normalizeText } from '../src/learning.js';
import { validateBank, validateProfile } from '../src/validation.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const write = process.argv.includes('--write');
const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
const save = (p, content) => writeFileSync(join(root, p), content);

const catalog = read('data/profiles.json');
const files = readdirSync(join(root, 'data/questions')).filter((f) => f.endsWith('.json') && f !== 'index.json').sort();
const errors = [];
const ids = new Set();
const banks = [];

for (const file of files) {
  const bank = read(`data/questions/${file}`);
  if (write) {
    // Orden de alternativas estable y sin posición privilegiada para la correcta.
    for (const q of bank.questions) {
      if (q.options && q.type !== 'tf' && !bank.mixed?.includes(q.id)) q.options = shuffle(q.options, seededRandom(q.id));
    }
    bank.mixed = bank.questions.map((q) => q.id);
    save(`data/questions/${file}`, `${JSON.stringify(bank, null, 1)}\n`);
  }
  for (const e of validateBank(bank, ids)) errors.push(`${file} ${e}`);
  if (`${bank.area}.json` !== file) errors.push(`${file}: el área no coincide con el nombre`);
  if (!catalog.areas[bank.area]) errors.push(`${file}: área ausente del catálogo`);
  for (const q of bank.questions) {
    ids.add(q.id);
    if (!q.id.startsWith(`${bank.area}-`)) errors.push(`${file} ${q.id}: prefijo distinto del área`);
  }
  banks.push(bank);
}
for (const p of catalog.profiles) {
  for (const e of validateProfile(p)) errors.push(`${p.id}: ${e}`);
  for (const a of Object.keys(p.weights)) if (!banks.some((b) => b.area === a)) errors.push(`${p.id}: sin banco para ${a}`);
}

const all = banks.flatMap((b) => b.questions.map((q) => ({ ...q, area: b.area })));
const key = (q) => normalizeText(`${q.stem} ${q.code?.text || ''} ${(q.options || []).map((o) => o.t).sort().join(' ')} ${(q.items || []).join(' ')}`);
const seen = new Map();
for (const q of all) {
  const k = key(q);
  if (seen.has(k)) errors.push(`duplicado exacto: ${seen.get(k)} y ${q.id}`);
  seen.set(k, q.id);
}
const tokens = all.map((q) => new Set(normalizeText(`${q.stem} ${q.code?.text || ''}`).split(/[^a-z0-9_]+/).filter((w) => w.length > 2)));
const similar = [];
for (let i = 0; i < all.length; i++) {
  for (let j = i + 1; j < all.length; j++) {
    let common = 0;
    for (const w of tokens[i]) if (tokens[j].has(w)) common += 1;
    const jaccard = common / (tokens[i].size + tokens[j].size - common || 1);
    if (jaccard >= 0.7) similar.push([all[i].id, all[j].id, Math.round(jaccard * 100) / 100]);
  }
}

const tally = (list, fn) => list.reduce((out, x) => {
  const k = fn(x);
  out[k] = (out[k] || 0) + 1;
  return out;
}, {});
const positions = tally(all.filter((q) => q.type === 'single'), (q) => q.options.findIndex((o) => o.ok) + 1);
const longest = all.filter((q) => q.type === 'single').filter((q) => {
  const ok = q.options.find((o) => o.ok).t.length;
  return q.options.every((o) => o.ok || o.t.length < ok);
}).length;
const profiles = catalog.profiles.map((p) => {
  const list = all.filter((q) => p.weights[q.area] > 0);
  return {
    id: p.id, role: p.role, total: list.length, target: p.bankTarget, missing: Math.max(0, p.bankTarget - list.length),
    byLevel: tally(list, (q) => q.level), byEvidence: tally(list, (q) => q.evidence), byVerified: tally(list, (q) => q.verified),
  };
});
const report = {
  total: all.length, areas: tally(all, (q) => q.area), levels: tally(all, (q) => q.level), types: tally(all, (q) => q.type),
  verified: tally(all, (q) => q.verified), evidence: tally(all, (q) => q.evidence), withoutSource: all.filter((q) => !q.refs.length).length,
  secondReading: tally(all.filter((q) => q.review), (q) => q.review), correctPosition: positions, singleWithLongestCorrect: longest, humanReviewPending: all.length, profiles, similar, errors,
};

if (write && !errors.length) {
  save('data/questions/index.json', `${JSON.stringify({ schemaVersion: 1, total: all.length, areas: report.areas }, null, 1)}\n`);
  save('docs/INFORME_BANCO.json', `${JSON.stringify(report, null, 1)}\n`);
  const rows = (obj, label = (k) => k) => Object.entries(obj).map(([k, v]) => `| ${label(k)} | ${v} |`).join('\n');
  const md = (title, obj, label) => `## ${title}\n\n| Valor | Preguntas |\n| :--- | ---: |\n${rows(obj, label)}\n`;
  save('docs/INFORME_BANCO.md', [
    '# Informe del banco (generado)\n',
    `Generado por \`scripts/validate-bank.mjs --write\`. Preguntas propias: **${all.length}**. Pendientes de revisión humana: **${all.length}**.\n`,
    'La validación es estructural; no sustituye la revisión técnica del contenido.\n',
    `## Perfiles\n\n| Perfil | Preguntas | Objetivo | Faltan |\n| :--- | ---: | ---: | ---: |\n${profiles.map((p) => `| ${p.role} | ${p.total} | ${p.target} | ${p.missing} |`).join('\n')}\n`,
    md('Por área', report.areas, (k) => catalog.areas[k]),
    md('Por dificultad', report.levels, (k) => LEVELS[k]),
    md('Por tipo', report.types, (k) => TYPES[k]),
    md('Verificación del autor', report.verified),
    md('Segunda lectura independiente', report.secondReading),
    md('Evidencia', report.evidence),
    `## Señales de calidad\n\n- Preguntas sin fuente: ${report.withoutSource}.\n- Posición de la correcta en selección única: ${Object.entries(positions).map(([k, v]) => `${k}ª ${v}`).join(', ')}.\n- Selección única donde la correcta es la alternativa más larga: ${longest} (pista involuntaria a revisar).\n- Pares con enunciado muy similar: ${similar.length}.\n`,
  ].join('\n'));
  // Matriz de trazabilidad: convocatoria → área → pregunta → evidencia → fuente → estado.
  const matrix = ['perfil;area;pregunta;subcategoria;evidencia;verificacion;fuentes;revision_humana'];
  for (const p of catalog.profiles) {
    for (const b of banks.filter((x) => p.weights[x.area] > 0)) {
      const urls = new Map(b.sources.map((s) => [s.id, s.url]));
      for (const q of b.questions) {
        matrix.push([p.id, b.area, q.id, `"${q.sub.replaceAll('"', "'")}"`, q.evidence, q.verified, q.refs.map((r) => urls.get(r)).join(' '), 'pendiente'].join(';'));
      }
    }
  }
  save('docs/MATRIZ_TRAZABILIDAD.csv', `${matrix.join('\n')}\n`);
}

console.log(`Preguntas: ${all.length} | áreas: ${banks.length} | similares: ${similar.length} | sin fuente: ${report.withoutSource}`);
for (const p of profiles) console.log(`  ${p.role}: ${p.total}/${p.target}`);
if (errors.length) {
  console.error(`${errors.length} errores:\n${errors.slice(0, 60).join('\n')}`);
  process.exit(1);
}
