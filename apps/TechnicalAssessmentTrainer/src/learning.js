// Repaso espaciado, recomendaciones y planificador. Reglas locales y transparentes, sin IA.

import { percent } from './engine.js';

export const DAY = 86400000;
// Cajas de Leitner: tras acertar, la pregunta vuelve cada vez más tarde; al fallar regresa a la caja 0.
export const BOX_INTERVALS = [0, 1, 3, 7, 14, 30];

export function review(state, correct, { now = Date.now(), confidence } = {}) {
  const prev = state || { box: 0, seen: 0, wrong: 0 };
  let box = correct ? Math.min(prev.box + 1, BOX_INTERVALS.length - 1) : 0;
  if (correct && confidence === 'low') box = Math.max(1, prev.box);
  return {
    ...prev,
    box,
    seen: prev.seen + 1,
    wrong: prev.wrong + (correct ? 0 : 1),
    lastCorrect: correct,
    last: now,
    due: now + BOX_INTERVALS[box] * DAY,
  };
}

// "Dominada" = caja 3 o superior. Es un indicador de estudio, no una certificación.
export const isMastered = (state) => Boolean(state && state.box >= 3);

export function priorityOf(state, { now = Date.now(), flagged = false } = {}) {
  let score = flagged ? 3 : 0;
  if (!state) return score + 2;
  if (state.lastCorrect === false) score += 5;
  if (state.due <= now) score += 2;
  score += Math.min(state.wrong, 3) - state.box;
  return score;
}

export function areaStats(questions, progress) {
  const out = {};
  for (const q of questions) {
    const a = (out[q.area] ||= { total: 0, studied: 0, mastered: 0, seen: 0, wrong: 0 });
    a.total += 1;
    const p = progress[q.id];
    if (!p?.seen) continue;
    a.studied += 1;
    a.seen += p.seen;
    a.wrong += p.wrong;
    if (isMastered(p)) a.mastered += 1;
  }
  for (const a of Object.values(out)) a.accuracy = a.seen ? percent(a.seen - a.wrong, a.seen) : null;
  return out;
}

/** Ordena áreas por urgencia = peso del perfil × (error observado + parte no estudiada). */
export function recommend(questions, progress, weights, limit = 5) {
  const stats = areaStats(questions, progress);
  return Object.entries(stats)
    .map(([area, s]) => {
      const weight = weights[area] ?? 1;
      const error = s.accuracy === null ? 0.5 : 1 - s.accuracy / 100;
      const unseen = 1 - s.studied / s.total;
      const reason = s.accuracy === null
        ? 'Aún no la practicas.'
        : `Aciertas ${s.accuracy}% y te quedan ${s.total - s.studied} preguntas sin ver.`;
      return { area, score: weight * (error + unseen / 2), weight, reason: `${reason} Peso en el plan: ${weight}.` };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

export const PLAN_PRESETS = [
  { id: '30m', name: '30 minutos', minutes: 30, days: 1 },
  { id: '1h', name: '1 hora', minutes: 60, days: 1 },
  { id: '2h', name: '2 horas', minutes: 120, days: 1 },
  { id: '4h', name: '4 horas', minutes: 240, days: 1 },
  { id: '1d', name: '1 día', minutes: 360, days: 1 },
  { id: '3d', name: '3 días', minutes: 180, days: 3 },
  { id: '7d', name: '7 días', minutes: 120, days: 7 },
  { id: '14d', name: '14 días', minutes: 90, days: 14 },
  { id: '30d', name: '30 días', minutes: 60, days: 30 },
];

/**
 * Bloques de ~25 minutos en orden de urgencia; el último bloque de cada día es una simulación de 15 minutos.
 */
export function buildPlan(ranked, { days, minutes, start = Date.now() }) {
  const sessions = [];
  let cursor = 0;
  const areas = ranked.length ? ranked : [{ area: null }];
  for (let d = 0; d < days; d++) {
    const blocks = [];
    let left = minutes;
    while (left >= 40) {
      blocks.push({ kind: 'study', area: areas[cursor++ % areas.length].area, minutes: 25 });
      left -= 25;
    }
    if (left > 15) blocks.push({ kind: 'study', area: areas[cursor++ % areas.length].area, minutes: left - 15 });
    blocks.push({ kind: 'sim', area: null, minutes: Math.min(15, left) });
    sessions.push({ day: d + 1, date: start + d * DAY, blocks });
  }
  return sessions;
}

/** Plan hasta una fecha de evaluación que indica la persona; no se asumen horarios oficiales. */
export function planUntil(ranked, examAt, { now = Date.now(), hoursPerDay = 2 } = {}) {
  const ms = examAt - now;
  if (!(ms > 0)) return [];
  const days = Math.max(1, Math.min(60, Math.ceil(ms / DAY)));
  const minutes = Math.max(15, Math.min(Math.round(hoursPerDay * 60), Math.floor(ms / 60000)));
  return buildPlan(ranked, { days, minutes, start: now });
}

export const normalizeText = (text) => String(text).normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

const KEYWORDS = {
  prontus: ['prontus'], wordpress: ['wordpress'], frontend: ['html', 'css', 'sass', 'bootstrap', 'frontend'],
  javascript: ['javascript'], php: ['php'], 'node-mvc': ['node', 'mvc', 'eloquent', 'laravel', 'express'],
  'bases-datos': ['mysql', 'mariadb', 'mongodb'], infraestructura: ['linux', 'windows server', 'apache', 'nginx', 'tomcat', 'redes', 'active directory', 'devops', 'servidor'],
  seguridad: ['seguridad', 'owasp', 'ciberseguridad'], git: ['git', 'github', 'gitlab'],
  analitica: ['analytics', 'looker'], seo: ['seo', 'sem', 'posicionamiento'],
  diseno: ['photoshop', 'illustrator', 'dreamweaver', 'canva', 'capcut', 'adobe'], gestion: ['scrum', 'kanban', 'agil', 'proyectos'],
  'office-ingles': ['office', 'excel', 'ingles'], python: ['python'], r: ['r studio', 'rstudio', 'lenguaje r', 'python o r'],
  pandas: ['pandas'], numpy: ['numpy'], 'sql-datos': ['sql'], estadistica: ['estadistica'], probabilidad: ['probabilidad', 'matematicas'],
  'machine-learning': ['machine learning', 'aprendizaje automatico', 'ciencia de datos'], sklearn: ['scikit', 'sklearn'],
  powerbi: ['power bi', 'powerbi', 'dax'], bigdata: ['big data', 'hadoop', 'spark', 'nube', 'cloud'],
  etl: ['etl', 'limpieza', 'transformacion de datos', 'ingenieria de datos'], visualizacion: ['visualizacion', 'dashboard'],
  'ia-aplicada': ['inteligencia artificial', 'llm', 'ia generativa'], transversal: ['probidad', 'institucion publica', 'servicio publico'],
};

/** Detección local de tecnologías en el texto de una oferta. Son sugerencias que la persona revisa. */
export function detectAreas(text) {
  const clean = normalizeText(text);
  return Object.entries(KEYWORDS)
    .map(([area, words]) => {
      const found = words.filter((w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(clean));
      return { area, found };
    })
    .filter((r) => r.found.length)
    .sort((a, b) => b.found.length - a.found.length);
}
