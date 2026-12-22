// Adaptador opcional y de solo lectura sobre PythonEval3000. No copia ni modifica su dataset.

import { normalizeText } from './learning.js';

export const PYTHON_EVAL_URL = '../PythonEval3000/data/questions.quiz.json';

const SECTION_AREA = [
  [/pandas/i, 'pandas'],
  [/numpy/i, 'numpy'],
  [/machine learning/i, 'machine-learning'],
  [/^SQL/i, 'sql-datos'],
  [/visualizaci/i, 'visualizacion'],
  [/NLP|series temporales/i, 'ia-aplicada'],
  [/./, 'python'],
];
const LEVEL = { 'Básica': 1, 'Intermedia': 2, 'Avanzada': 3 };

export const areaFor = (section) => SECTION_AREA.find(([re]) => re.test(section))[1];

export function adaptPythonEval(data, ownQuestions = []) {
  if (!Array.isArray(data?.questions)) return { questions: [], skipped: 0, duplicates: 0 };
  const known = new Set(ownQuestions.map((q) => normalizeText(`${q.stem}|${q.code?.text || ''}`)));
  const out = [];
  let skipped = 0;
  let duplicates = 0;
  for (const raw of data.questions) {
    const valid = raw && typeof raw.prompt === 'string' && Array.isArray(raw.options) && raw.options.length === 4
      && Number.isInteger(raw.correct_index) && raw.options[raw.correct_index] !== undefined
      && (!raw.answer || raw.options[raw.correct_index] === raw.answer);
    if (!valid) {
      skipped += 1;
      continue;
    }
    const key = normalizeText(`${raw.prompt}|${raw.code || ''}`);
    if (known.has(key)) {
      duplicates += 1;
      continue;
    }
    known.add(key);
    out.push({
      id: `pe3000-${raw.id}`,
      area: areaFor(raw.section || ''),
      external: 'PythonEval3000',
      originId: raw.id,
      sub: raw.section,
      comp: raw.kind,
      level: LEVEL[raw.level] || 2,
      type: 'single',
      stem: raw.prompt,
      code: raw.code ? { lang: 'python', text: raw.code } : undefined,
      options: raw.options.map((t, i) => ({ id: `o${i}`, t, ok: i === raw.correct_index, why: '' })),
      concept: '',
      pitfall: '',
      sec: 45,
      refs: [],
      tags: ['pythoneval3000'],
      evidence: 'complementario',
      verified: 'razonado',
    });
  }
  return { questions: out, skipped, duplicates };
}

export async function loadPythonEval(ownQuestions, fetcher = fetch) {
  try {
    const response = await fetcher(PYTHON_EVAL_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return { ok: true, ...adaptPythonEval(await response.json(), ownQuestions) };
  } catch (error) {
    return { ok: false, error: String(error.message || error), questions: [] };
  }
}
