// Inicio, analítica y planificador.

import { LEVELS, MODES, percent } from './engine.js';
import { DAY, PLAN_PRESETS, areaStats, buildPlan, isMastered, planUntil, recommend } from './learning.js';
import { button, clock, date, download, field, h, select, svg, table } from './dom.js';
import { activeProfile, areaName, profileQuestions, profiles, state } from './state.js';
import { toCsv } from './validation.js';

const attemptsOf = (profile) => state.attempts.filter((a) => a.config.profileId === profile.id);
const stat = (label, value) => h('div', { class: 'card stat' }, h('strong', {}, String(value)), label);

function deadlineText(profile) {
  if (!profile.closes) return null;
  // Días de calendario: se comparan las dos medianoches, no la hora actual.
  const days = Math.round((new Date(`${profile.closes}T00:00:00`).getTime() - new Date().setHours(0, 0, 0, 0)) / DAY);
  if (days < 0) return `Postulación publicada como cerrada el ${profile.closes}.`;
  const when = ['hoy', 'mañana'][days] ?? `en ${days} días`;
  return `La postulación publicada cierra el ${profile.closes} (${when}). Confírmalo en el aviso.`;
}

export async function homeView() {
  const profile = activeProfile();
  const questions = await profileQuestions(profile);
  const seen = questions.filter((q) => state.progress[q.id]?.seen);
  const mine = attemptsOf(profile);
  const last = mine.at(-1);
  const average = mine.length ? (mine.reduce((s, a) => s + a.result.percentage, 0) / mine.length).toFixed(1) : null;
  const times = mine.filter((a) => a.result.avgSeconds !== null);
  const stats = areaStats(questions, state.progress);
  const ranked = Object.entries(stats).filter(([, s]) => s.accuracy !== null).sort((a, b) => b[1].accuracy - a[1].accuracy);
  const list = (items) => (items.length ? items.map(([a, s]) => `${areaName(a)} (${s.accuracy}%)`).join(', ') : 'Aún sin datos');
  const closing = deadlineText(profile);

  return h('div', {},
    h('div', { class: 'card' },
      h('h2', {}, profile.role),
      h('p', {}, `${profile.institution} · ${profile.unit}${profile.folio ? ` · Folios ${profile.folio}` : ''}`),
      closing && h('p', { class: 'warn' }, closing),
      profile.url && h('p', {}, h('a', { href: profile.url, target: '_blank', rel: 'noopener noreferrer' }, 'Aviso publicado')),
      h('div', { class: 'row' },
        h('a', { class: 'btn primary', href: '#/simular' }, 'Simulación de 15 minutos'),
        h('a', { class: 'btn', href: '#/estudiar' }, 'Estudiar'),
        h('a', { class: 'btn', href: '#/explorar' }, 'Explorar preguntas'),
        h('a', { class: 'btn', href: '#/estudiar/errores' }, 'Repasar errores'),
        h('a', { class: 'btn', href: '#/convocatorias' }, 'Gestionar convocatorias'),
        h('a', { class: 'btn', href: '#/analitica' }, 'Exportar resultados')),
      h('details', {}, h('summary', {}, 'Requisitos y funciones publicados'),
        h('ul', {}, profile.requirements?.map((r) => h('li', {}, r))), h('ul', {}, profile.functions?.map((r) => h('li', {}, r))))),
    h('div', { class: 'grid' },
      stat('Preguntas disponibles', questions.length),
      stat('Estudiadas', seen.length),
      stat('Dominadas (indicador de estudio)', questions.filter((q) => isMastered(state.progress[q.id])).length),
      stat('Pendientes', questions.length - seen.length),
      stat('Evaluaciones', mine.length),
      stat('Último puntaje', last ? `${last.result.percentage}%` : '—'),
      stat('Promedio', average ? `${average}%` : '—'),
      stat('Segundos por pregunta', times.length ? Math.round(times.reduce((s, a) => s + a.result.avgSeconds, 0) / times.length) : '—')),
    h('div', { class: 'card' }, h('h2', {}, 'Áreas'),
      h('p', {}, h('strong', {}, 'Fuertes: '), list(ranked.filter(([, s]) => s.accuracy >= 70).slice(0, 3))),
      h('p', {}, h('strong', {}, 'Débiles: '), list(ranked.filter(([, s]) => s.accuracy < 70).slice(-3)))),
    h('div', { class: 'card' }, h('h2', {}, 'Qué estudiar ahora'),
      h('ol', {}, recommend(questions, state.progress, profile.weights).map((r) => h('li', {},
        h('a', { href: `#/estudiar/${r.area}` }, areaName(r.area)), ` — ${r.reason}`)))),
    profile.bankTarget > questions.length && h('p', { class: 'muted' },
      `Banco en construcción: ${questions.length} de ${profile.bankTarget} preguntas objetivo para este perfil.`));
}

function lineChart(values, label, unit) {
  if (!values.length) return h('p', { class: 'muted' }, 'Sin datos todavía.');
  const max = Math.max(...values, unit === '%' ? 100 : 1);
  const x = (i) => 40 + (values.length === 1 ? 280 : (i * 560) / (values.length - 1));
  const y = (v) => 150 - (v / max) * 130;
  return svg('svg', { viewBox: '0 0 620 170', class: 'chart', role: 'img', 'aria-label': `${label}: ${values.map((v) => `${v}${unit}`).join(', ')}` },
    svg('text', { x: 0, y: 24 }, `${Math.round(max)}${unit}`), svg('text', { x: 0, y: 152 }, '0'),
    svg('polyline', { points: values.map((v, i) => `${x(i)},${y(v)}`).join(' ') }),
    values.map((v, i) => svg('circle', { cx: x(i), cy: y(v), r: 4 }, svg('title', {}, `${v}${unit}`))));
}

function barChart(rows, label) {
  return svg('svg', { viewBox: `0 0 620 ${rows.length * 24 + 4}`, class: 'chart', role: 'img', 'aria-label': label },
    rows.map(([name, value], i) => [
      svg('text', { x: 0, y: i * 24 + 16 }, name.slice(0, 38)),
      svg('rect', { x: 260, y: i * 24 + 5, width: Math.max(1, value * 3), height: 14, class: 'bar' }),
      svg('text', { x: 268 + value * 3, y: i * 24 + 16 }, `${value}%`),
    ]).flat());
}

export async function analyticsView() {
  const profile = activeProfile();
  const mine = attemptsOf(profile);
  const questions = await profileQuestions(profile);
  const stats = areaStats(questions, state.progress);
  const byLevel = {};
  const items = mine.flatMap((a) => a.result.items);
  for (const i of items) {
    if (i.status === 'self') continue;
    const l = (byLevel[i.level] ||= [0, 0]);
    l[1] += 1;
    if (i.status === 'correct') l[0] += 1;
  }
  const heat = Object.keys(stats).map((area) => [areaName(area), ...[1, 2, 3, 4].map((level) => {
    const list = items.filter((i) => i.area === area && i.level === level);
    if (!list.length) return '—';
    const p = percent(list.filter((i) => i.status === 'correct').length, list.length);
    return h('td', { class: p < 50 ? 'heat0' : p < 75 ? 'heat1' : 'heat2' }, `${p}% (${list.length})`);
  })]);
  const daily = {};
  for (const a of mine) (daily[new Date(a.finishedAt).toLocaleDateString('es-CL')] ||= []).push(a.result.percentage);
  const repeated = questions.filter((q) => (state.progress[q.id]?.wrong || 0) >= 2).slice(0, 15);
  const rows = [['fecha', 'perfil', 'modo', 'porcentaje', 'precision', 'correctas', 'incorrectas', 'omitidas', 'total', 'segundos_usados'],
    ...state.attempts.map((a) => [new Date(a.finishedAt).toISOString(), a.config.profileId, a.config.mode, a.result.percentage, a.result.precision,
      a.result.correct, a.result.wrong, a.result.omitted, a.result.total, Math.round(a.usedMs / 1000)])];

  return h('div', {},
    h('div', { class: 'card' }, h('h2', {}, 'Evolución del puntaje'), lineChart(mine.map((a) => a.result.percentage), 'Puntaje por intento', '%'),
      h('h2', {}, 'Evolución del tiempo promedio'), lineChart(mine.map((a) => a.result.avgSeconds ?? 0), 'Segundos por respuesta', ' s')),
    h('div', { class: 'card' }, h('h2', {}, 'Avance del banco por área'),
      barChart(Object.entries(stats).map(([a, s]) => [areaName(a), percent(s.studied, s.total)]), 'Porcentaje estudiado por área'),
      table(['Área', 'Total', 'Estudiadas', 'Dominadas', 'Acierto'], Object.entries(stats).map(([a, s]) => [areaName(a), s.total, s.studied, s.mastered, s.accuracy === null ? '—' : `${s.accuracy}%`]))),
    h('div', { class: 'card' }, h('h2', {}, 'Mapa de calor por área y dificultad'), table(['Área', ...Object.values(LEVELS)], heat),
      h('h2', {}, 'Dificultad frente a precisión'),
      table(['Dificultad', 'Acierto', 'Respuestas'], Object.entries(byLevel).map(([l, [c, t]]) => [LEVELS[l], `${percent(c, t)}%`, t]))),
    h('div', { class: 'card' }, h('h2', {}, 'Historial'),
      table(['Fecha', 'Modo', 'Puntaje', 'Correctas / incorrectas / omitidas', 'Tiempo', ''], [...mine].reverse().map((a) => [
        date(a.finishedAt), MODES.find((m) => m.id === a.config.mode)?.name || a.config.mode, `${a.result.percentage}%`,
        `${a.result.correct} / ${a.result.wrong} / ${a.result.omitted}`, clock(a.usedMs), h('a', { href: `#/resultado/${a.id}` }, 'Ver')])),
      table(['Día', 'Evaluaciones', 'Promedio'], Object.entries(daily).map(([d, v]) => [d, v.length, `${(v.reduce((s, x) => s + x, 0) / v.length).toFixed(1)}%`])),
      repeated.length > 0 && h('div', {}, h('h3', {}, 'Errores que se repiten'), h('ul', {}, repeated.map((q) => h('li', {}, `${areaName(q.area)}: ${q.stem}`)))),
      h('div', { class: 'row' },
        button('Exportar historial (CSV)', () => download('historial.csv', toCsv(rows), 'text/csv;charset=utf-8')),
        button('Exportar historial (JSON)', () => download('historial.json', JSON.stringify(state.attempts, null, 2), 'application/json')),
        h('a', { class: 'btn', href: '#/doc/diagnostico' }, 'Informe imprimible'))));
}

export async function planSessions(profile, options) {
  const questions = await profileQuestions(profile);
  const ranked = recommend(questions, state.progress, profile.weights, 99);
  return options.examAt ? planUntil(ranked, options.examAt, options) : buildPlan(ranked, PLAN_PRESETS.find((p) => p.id === options.preset));
}

export const planTable = (sessions) => sessions.map((s) => h('section', {},
  h('h3', {}, `Día ${s.day} — ${new Date(s.date).toLocaleDateString('es-CL', { weekday: 'long', day: 'numeric', month: 'long' })}`),
  h('ul', {}, s.blocks.map((b) => h('li', {}, b.kind === 'sim'
    ? `${b.minutes} min: simulación cronometrada y revisión de errores`
    : `${b.minutes} min: ${areaName(b.area)}`)))));

export async function planView() {
  const profile = activeProfile();
  const options = await state.store.get(`plan:${profile.id}`, { preset: '3d', examAt: 0, hoursPerDay: 2 });
  const output = h('div', { class: 'card' });
  const draw = async () => {
    await state.store.set(`plan:${profile.id}`, options);
    const sessions = await planSessions(profile, options);
    output.replaceChildren(h('h2', {}, options.examAt ? 'Preparación urgente hasta tu evaluación' : 'Plan'),
      ...(sessions.length ? planTable(sessions) : [h('p', {}, 'La fecha indicada ya pasó.')]));
  };
  const root = h('div', {},
    h('div', { class: 'card' }, h('h2', {}, `Plan de preparación — ${profile.role}`),
      h('div', { class: 'row' },
        field('Duración', select(PLAN_PRESETS.map((p) => [p.id, p.name]), options.preset, (v) => { options.preset = v; options.examAt = 0; draw(); })),
        field('Fecha y hora de tu evaluación (opcional)', h('input', {
          type: 'datetime-local', onchange: (e) => { options.examAt = e.target.value ? new Date(e.target.value).getTime() : 0; draw(); },
        })),
        field('Horas disponibles por día', h('input', { type: 'number', min: 0.5, max: 12, step: 0.5, value: options.hoursPerDay, onchange: (e) => { options.hoursPerDay = Number(e.target.value) || 2; draw(); } })),
        h('a', { class: 'btn', href: '#/doc/plan' }, 'Versión imprimible')),
      h('p', { class: 'muted' }, 'El orden sigue el peso del perfil y tus debilidades. Los horarios los pones tú: no hay fechas oficiales de evaluación publicadas.')),
    output);
  await draw();
  return root;
}

export const allProfiles = profiles;
