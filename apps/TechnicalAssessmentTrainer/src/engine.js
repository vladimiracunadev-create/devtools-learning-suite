// Motor puro de evaluación: sin DOM ni almacenamiento, por eso se prueba con `node --test`.

export const SCHEMA_VERSION = 1;
export const LEVELS = { 1: 'Fundamentos', 2: 'Intermedio', 3: 'Avanzado', 4: 'Profesional' };
export const TYPES = {
  single: 'Selección única', tf: 'Verdadero o falso', multi: 'Selección múltiple',
  numeric: 'Respuesta numérica', order: 'Ordenar pasos', match: 'Asociar conceptos', open: 'Abierta (rúbrica)',
};
export const QUICK_TYPES = ['single', 'tf', 'multi', 'numeric'];

export function seededRandom(seed) {
  let h = 2166136261;
  for (const c of String(seed)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
  let a = h >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, random = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Reparte `total` según los pesos (método de restos mayores), limitado por la disponibilidad.
export function allocate(weights, available, total) {
  const result = Object.fromEntries(Object.keys(weights).map((k) => [k, 0]));
  let pending = total;
  while (pending > 0) {
    const open = Object.keys(weights).filter((k) => weights[k] > 0 && result[k] < (available[k] || 0));
    if (!open.length) break;
    const sum = open.reduce((s, k) => s + weights[k], 0);
    const shares = open.map((k) => ({ k, exact: (pending * weights[k]) / sum }));
    let given = 0;
    for (const s of shares) {
      const n = Math.min(Math.floor(s.exact), available[s.k] - result[s.k]);
      result[s.k] += n;
      given += n;
    }
    if (!given) {
      shares.sort((x, y) => (y.exact % 1) - (x.exact % 1) || weights[y.k] - weights[x.k]);
      for (const s of shares.slice(0, pending)) {
        result[s.k] += 1;
        given += 1;
      }
    }
    pending -= given;
  }
  return result;
}

/**
 * Selección estratificada por área, sin repetidos.
 * `priority(q)` (opcional) ordena dentro de cada área: lo usa el modo adaptativo.
 */
export function selectQuestions(pool, { weights, count, levels, types, exclude = [], seed, priority } = {}) {
  const random = seededRandom(seed ?? `${Date.now()}-${Math.random()}`);
  const warnings = [];
  const excluded = new Set(exclude);
  const unique = [...new Map(pool.map((q) => [q.id, q])).values()];
  const base = unique.filter((q) => !excluded.has(q.id) && (!types?.length || types.includes(q.type)));
  let eligible = base.filter((q) => !levels?.length || levels.includes(q.level));
  if (eligible.length < count && eligible.length < base.length) {
    warnings.push(`El filtro de dificultad solo ofrece ${eligible.length} preguntas; se completó con otros niveles.`);
    const chosen = new Set(eligible.map((q) => q.id));
    eligible = [...eligible, ...shuffle(base.filter((q) => !chosen.has(q.id)), random).slice(0, count - eligible.length)];
  }

  const byArea = {};
  for (const q of shuffle(eligible, random)) (byArea[q.area] ||= []).push(q);
  if (priority) for (const list of Object.values(byArea)) list.sort((a, b) => priority(b) - priority(a));

  const usedWeights = weights && Object.keys(weights).length
    ? weights
    : Object.fromEntries(Object.entries(byArea).map(([k, v]) => [k, v.length]));
  const available = Object.fromEntries(Object.entries(byArea).map(([k, v]) => [k, v.length]));
  const plan = allocate(usedWeights, available, count);
  const selected = Object.entries(plan).flatMap(([area, n]) => (byArea[area] || []).slice(0, n));
  if (selected.length < count) warnings.push(`Solo hay ${selected.length} preguntas disponibles de las ${count} pedidas.`);
  return { questions: shuffle(selected, random), warnings };
}

// Asigna identificadores estables a alternativas e ítems: la corrección nunca depende de la posición.
export function normalizeQuestion(raw, area) {
  const q = { ...raw, area: raw.area || area };
  if (q.options) q.options = q.options.map((o, i) => ({ ...o, id: o.id || `o${i}` }));
  return q;
}

// Orden de presentación de un intento (se guarda para sobrevivir a una recarga).
export function presentationOrder(q, random, shuffleOptions = true) {
  let ids = [];
  if (q.options) ids = q.options.map((o) => o.id);
  else if (q.type === 'order') ids = q.items.map((_, i) => i);
  else if (q.type === 'match') ids = q.pairs.map((_, i) => i);
  if (q.type === 'tf') return ids;
  if (q.type === 'order' || q.type === 'match') {
    const mixed = shuffle(ids, random);
    return mixed.every((v, i) => v === ids[i]) ? [...mixed.slice(1), mixed[0]] : mixed;
  }
  return shuffleOptions ? shuffle(ids, random) : ids;
}

export function isAnswered(q, response) {
  if (response === undefined || response === null || response === '') return false;
  if (q.type === 'numeric') return Number.isFinite(parseNumber(response));
  if (q.type === 'match') return Object.values(response).some((v) => v !== '' && v !== null);
  if (Array.isArray(response)) return response.length > 0;
  return true;
}

export function parseNumber(value) {
  if (typeof value === 'number') return value;
  const text = String(value).trim().replace('%', '').replace(',', '.');
  return text === '' ? NaN : Number(text);
}

/** Crédito entre 0 y 1, o null cuando no corresponde corrección automática (pregunta abierta). */
export function gradeCredit(q, response, { partial = false } = {}) {
  if (q.type === 'open') return null;
  if (!isAnswered(q, response)) return 0;
  switch (q.type) {
    case 'numeric':
      return Math.abs(parseNumber(response) - q.answer) <= (q.tol ?? 0) + 1e-9 ? 1 : 0;
    case 'order': {
      const hits = response.filter((id, i) => Number(id) === i).length;
      const full = hits === q.items.length ? 1 : 0;
      return partial ? hits / q.items.length : full;
    }
    case 'match': {
      const hits = q.pairs.filter((_, i) => response[i] !== '' && response[i] !== null && Number(response[i]) === i).length;
      const full = hits === q.pairs.length ? 1 : 0;
      return partial ? hits / q.pairs.length : full;
    }
    default: {
      const chosen = new Set([response].flat());
      const correct = q.options.filter((o) => o.ok).map((o) => o.id);
      const hits = correct.filter((id) => chosen.has(id)).length;
      const wrong = chosen.size - hits;
      if (hits === correct.length && wrong === 0) return 1;
      return partial && q.type === 'multi' ? Math.max(0, (hits - wrong) / correct.length) : 0;
    }
  }
}

const ratio = (a, b) => (b > 0 ? a / b : 0);
export const percent = (a, b) => Math.round(ratio(a, b) * 1000) / 10;

/**
 * porcentaje = correctas / total * 100
 * precision  = correctas / respondidas * 100
 * promedio   = tiempo de respuesta / respondidas
 * ponderado  = max(0, Σ peso·crédito − penalización·Σ peso de erróneas) / Σ peso * 100
 */
export function scoreAttempt(questions, responses, times = {}, { penalty = 0, partial = false, levelWeights } = {}) {
  const items = questions.map((q) => {
    const response = responses[q.id];
    const answered = isAnswered(q, response);
    const credit = gradeCredit(q, response, { partial });
    let status = 'omitted';
    if (answered && credit === null) status = 'self';
    else if (answered) status = credit === 1 ? 'correct' : credit > 0 ? 'partial' : 'wrong';
    return { id: q.id, area: q.area, level: q.level, status, credit, seconds: times[q.id] || 0 };
  });
  const graded = items.filter((i) => i.credit !== null);
  const count = (s) => graded.filter((i) => i.status === s).length;
  const answered = graded.filter((i) => i.status !== 'omitted');
  const correct = count('correct');
  let max = 0;
  let sum = 0;
  let discount = 0;
  for (const i of graded) {
    const w = levelWeights?.[i.level] ?? 1;
    max += w;
    sum += w * i.credit;
    if (i.status === 'wrong') discount += w * penalty;
  }
  const group = (key) => {
    const out = {};
    for (const i of graded) {
      const g = (out[i[key]] ||= { total: 0, correct: 0 });
      g.total += 1;
      if (i.status === 'correct') g.correct += 1;
    }
    return out;
  };
  const answerSeconds = answered.reduce((s, i) => s + i.seconds, 0);
  return {
    total: graded.length,
    correct,
    wrong: count('wrong'),
    partial: count('partial'),
    omitted: count('omitted'),
    selfAssessed: items.length - graded.length,
    percentage: percent(correct, graded.length),
    precision: percent(correct, answered.length),
    weighted: percent(Math.max(0, sum - discount), max),
    avgSeconds: answered.length ? Math.round((answerSeconds / answered.length) * 10) / 10 : null,
    byArea: group('area'),
    byLevel: group('level'),
    items,
  };
}

// El tiempo se deriva de una fecha límite persistida: recargar, suspender o cambiar de pestaña no lo altera.
export const remainingMs = (attempt, now = Date.now()) => (attempt.deadline ? Math.max(0, attempt.deadline - now) : Infinity);
export const isExpired = (attempt, now = Date.now()) => remainingMs(attempt, now) === 0;

export function createAttempt(questions, config, { now = Date.now(), seed = String(now) } = {}) {
  const random = seededRandom(seed);
  return {
    schemaVersion: SCHEMA_VERSION,
    id: `a-${now}-${Math.floor(random() * 1e6)}`,
    config,
    seed,
    startedAt: now,
    deadline: config.minutes ? now + config.minutes * 60000 : null,
    finishedAt: null,
    index: 0,
    questionIds: questions.map((q) => q.id),
    orders: Object.fromEntries(questions.map((q) => [q.id, presentationOrder(q, random, config.shuffleOptions !== false)])),
    responses: {},
    times: {},
    marked: [],
    confidence: {},
  };
}

/** Idempotente: finalizar dos veces devuelve el mismo resultado. */
export function finishAttempt(attempt, questions, now = Date.now()) {
  if (attempt.finishedAt) return attempt;
  const finishedAt = attempt.deadline ? Math.min(now, attempt.deadline) : now;
  return {
    ...attempt,
    finishedAt,
    expired: Boolean(attempt.deadline && now >= attempt.deadline),
    usedMs: finishedAt - attempt.startedAt,
    result: scoreAttempt(questions, attempt.responses, attempt.times, attempt.config),
  };
}

export const MODES = [
  { id: 'diag', name: 'Diagnóstico rápido', count: 10, minutes: 15 },
  { id: 'std', name: 'Simulación estándar', count: 15, minutes: 15 },
  { id: 'mid', name: 'Simulación intermedia', count: 20, minutes: 15 },
  { id: 'hard', name: 'Simulación exigente', count: 25, minutes: 15 },
  { id: 'intense', name: 'Simulación intensiva', count: 30, minutes: 15 },
  { id: 'speed', name: 'Entrenamiento de velocidad', count: 40, minutes: 15 },
  { id: 'custom', name: 'Evaluación personalizada', count: 15, minutes: 15 },
  { id: 'free', name: 'Estudio sin límite', count: 20, minutes: 0 },
];
