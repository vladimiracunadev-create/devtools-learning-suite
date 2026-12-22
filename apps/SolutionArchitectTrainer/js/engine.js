// Motor de evaluación. Funciones puras: sin DOM ni almacenamiento, para poder probarlas.

export function rng(seed) {
  let a = 0;
  for (const ch of String(seed)) a = (Math.imul(a, 31) + ch.charCodeAt(0)) >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(list, random) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Selección reproducible: reparte por competencia según su peso y alterna dificultades.
export function select(questions, competencies, count, seed) {
  const random = rng(seed);
  const pools = new Map();
  for (const c of competencies) {
    const own = shuffle(questions.filter(q => q.competencia === c.id), random);
    const byLevel = [2, 1, 3].map(d => own.filter(q => q.dificultad === d));
    const mixed = [];
    while (byLevel.some(l => l.length)) for (const l of byLevel) if (l.length) mixed.push(l.shift());
    pools.set(c.id, mixed);
  }
  const taken = new Map(competencies.map(c => [c.id, 0]));
  const out = [];
  while (out.length < count) {
    const open = competencies.filter(c => pools.get(c.id).length);
    if (!open.length) break;
    // La competencia más atrasada respecto de su peso recibe la siguiente pregunta.
    open.sort((x, y) => (taken.get(x.id) + 1) / x.puntos - (taken.get(y.id) + 1) / y.puntos);
    const id = open[0].id;
    out.push(pools.get(id).shift());
    taken.set(id, taken.get(id) + 1);
  }
  return out;
}

export const isClosed = q => q.tipo === 'unica' || q.tipo === 'multiple' || q.tipo === 'vf';

// Fracción 0..1. null = requiere autoevaluación con rúbrica.
export function grade(q, answer) {
  if (!isClosed(q)) return null;
  const chosen = answer && answer.sel ? answer.sel : [];
  if (!chosen.length) return 0;
  const right = chosen.filter(i => q.correctas.includes(i)).length;
  const wrong = chosen.length - right;
  if (q.tipo === 'multiple') return Math.max(0, (right - wrong) / q.correctas.length);
  return right === 1 && wrong === 0 ? 1 : 0;
}

export function rubricFraction(rubric, checked) {
  const total = rubric.reduce((s, r) => s + r.puntos, 0);
  if (!total) return 0;
  return (checked || []).reduce((s, i) => s + (rubric[i] ? rubric[i].puntos : 0), 0) / total;
}

export function createAttempt({ id, titulo, items, minutos, modo, now, examId = null }) {
  return {
    id, titulo, examId, modo, items, minutos,
    inicio: now, fin: now + minutos * 60000,
    respuestas: {}, marcadas: [], actual: 0, estado: 'activo', entregado: null
  };
}

export const remainingMs = (attempt, now) => Math.max(0, attempt.fin - now);

export const expired = (attempt, now) => attempt.estado === 'activo' && now >= attempt.fin;

export function submit(attempt, now) {
  if (attempt.estado !== 'activo') return attempt;
  attempt.estado = 'entregado';
  attempt.entregado = Math.min(now, attempt.fin);
  return attempt;
}

export function isAnswered(answer) {
  return Boolean(answer && ((answer.sel && answer.sel.length) || (answer.text && answer.text.trim())));
}

// Reparte los puntos de cada sección entre sus ítems según su puntaje.
export function buildItems(sections) {
  const items = [];
  for (const s of sections) {
    const total = s.entries.reduce((sum, e) => sum + e.puntaje, 0);
    for (const e of s.entries) {
      items.push({ ref: e.ref, kind: e.kind, seccion: s.nombre, puntos: s.puntos * e.puntaje / total });
    }
  }
  return items;
}

// Resultado de un intento. `lookup(ref)` devuelve la pregunta o el caso.
export function score(attempt, lookup) {
  let earned = 0, possible = 0, pending = 0;
  const byCompetency = {};
  const detail = [];
  for (const item of attempt.items) {
    const source = lookup(item.ref);
    const answer = attempt.respuestas[item.ref];
    let fraction = item.kind === 'case' ? null : grade(source, answer);
    if (fraction === null) {
      if (answer && answer.checked) fraction = rubricFraction(source.rubrica, answer.checked);
      else if (!isAnswered(answer)) fraction = 0;
      else pending += item.puntos;
    } else if (source.tipo === 'vf' && fraction === 1 && source.rubrica) {
      // La justificación se autoevalúa: el acierto V/F vale la mitad.
      if (answer.checked) fraction = 0.5 + 0.5 * rubricFraction(source.rubrica, answer.checked);
      else { fraction = 0.5; if (answer.text && answer.text.trim()) pending += item.puntos * 0.5; }
    }
    possible += item.puntos;
    if (fraction !== null) earned += item.puntos * fraction;
    const comp = source.competencia;
    if (comp && fraction !== null) {
      byCompetency[comp] = byCompetency[comp] || { earned: 0, possible: 0 };
      byCompetency[comp].earned += item.puntos * fraction;
      byCompetency[comp].possible += item.puntos;
    }
    detail.push({ ref: item.ref, fraction, puntos: item.puntos, competencia: comp || null });
  }
  return {
    earned, possible, pending, byCompetency, detail,
    percent: possible ? 100 * earned / possible : 0,
    provisional: pending > 0
  };
}

export function level(percent) {
  if (percent === null) return 'Sin evaluar';
  if (percent < 50) return 'Inicial';
  if (percent < 70) return 'En desarrollo';
  if (percent < 85) return 'Competente';
  return 'Sólido';
}

// Dominio por competencia a partir del último resultado de cada pregunta.
export function mastery(results, competencies) {
  const latest = new Map();
  for (const r of results) for (const d of r.detail) {
    if (d.competencia && d.fraction !== null) latest.set(d.ref, d);
  }
  return competencies.map(c => {
    const own = [...latest.values()].filter(d => d.competencia === c.id);
    const percent = own.length ? 100 * own.reduce((s, d) => s + d.fraction, 0) / own.length : null;
    return { ...c, evaluadas: own.length, percent, dominio: level(percent) };
  });
}

// Estimación de preparación: dominio ponderado, penalizando la poca cobertura (10 preguntas = completa).
export function readiness(rows) {
  const total = rows.reduce((s, r) => s + r.puntos, 0);
  return rows.reduce((s, r) => s + r.puntos * (r.percent || 0) * Math.min(1, r.evaluadas / 10), 0) / total;
}

// Repaso espaciado (Leitner). Cajas 1 a 5; intervalos en días.
export const BOX_DAYS = [0, 1, 3, 7, 16];

export function review(card, result, now) {
  const box = result === 'si' ? Math.min(5, (card?.box || 1) + 1) : result === 'dude' ? (card?.box || 1) : 1;
  return { box, due: now + BOX_DAYS[box - 1] * 86400000, vistas: (card?.vistas || 0) + 1 };
}

export function dueCards(deck, state, now, limit = 20) {
  const due = deck.filter(c => !state[c.id] || state[c.id].due <= now);
  // Primero lo ya visto y vencido; luego las nuevas.
  due.sort((a, b) => (state[a.id] ? 0 : 1) - (state[b.id] ? 0 : 1) || (state[a.id]?.due || 0) - (state[b.id]?.due || 0));
  return due.slice(0, limit);
}

// Plan de estudio: minutos por competencia según peso, brecha, confianza y errores.
export function plan(rows, minutes, { confidence = {}, errors = {}, daysLeft = null } = {}) {
  const weighted = rows.map(r => {
    const gap = 1 - (r.percent === null ? 35 : r.percent) / 100;
    const conf = 1 + (3 - (confidence[r.id] || 3)) * 0.2;
    const err = 1 + Math.min(errors[r.id] || 0, 10) * 0.05;
    return { ...r, peso: r.puntos * (0.15 + gap) * conf * err };
  }).sort((a, b) => b.peso - a.peso);
  // Con poco tiempo (o examen inminente) se concentra en las prioridades.
  const urgent = daysLeft !== null && daysLeft <= 2;
  const max = minutes <= 120 ? 4 : minutes <= 480 || urgent ? 7 : weighted.length;
  const chosen = weighted.slice(0, max);
  const reserve = minutes >= 240 ? Math.min(120, Math.round(minutes * 0.2)) : Math.round(minutes * 0.15);
  const total = chosen.reduce((s, r) => s + r.peso, 0);
  return {
    reserva: reserve,
    bloques: chosen.map(r => ({ ...r, minutos: Math.max(5, Math.round((minutes - reserve) * r.peso / total / 5) * 5) }))
  };
}
