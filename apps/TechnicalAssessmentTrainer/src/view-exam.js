// Configuración, ejecución cronometrada y resultados de las simulaciones.

import {
  LEVELS, MODES, QUICK_TYPES, TYPES, createAttempt, finishAttempt, isAnswered, remainingMs, selectQuestions,
} from './engine.js';
import { priorityOf } from './learning.js';
import { button, checkbox, clock, date, field, h, notify, select, table } from './dom.js';
import { answerInput, explanation, questionHeader } from './question-view.js';
import { activeProfile, areaName, profileAreas, profileQuestions, questionsById, recordAnswer, state } from './state.js';

let ticker = null;
export const stopTimer = () => clearInterval(ticker);

export async function setupView() {
  const profile = activeProfile();
  const active = await state.store.get('active');
  const config = {
    mode: 'std', count: 15, minutes: 15, areas: [], levels: [], types: [...QUICK_TYPES], seed: '',
    allowBack: true, allowSkip: true, shuffleOptions: true, penalty: 0, partial: false, weightByLevel: false,
    perQuestionSec: 0, showResults: 'full', adaptive: false, external: false,
  };
  const count = h('input', { type: 'number', min: 1, max: 100, value: config.count, onchange: (e) => { config.count = Number(e.target.value); } });
  const minutes = h('input', { type: 'number', min: 0, max: 180, value: config.minutes, onchange: (e) => { config.minutes = Number(e.target.value); } });
  const toggleIn = (list, v, on) => (on ? list.push(v) : list.splice(list.indexOf(v), 1));
  const number = (label, key, max) => field(label, h('input', { type: 'number', min: 0, max, step: 'any', value: config[key], onchange: (e) => { config[key] = Number(e.target.value) || 0; } }));
  const flag = (label, key) => checkbox(label, config[key], (v) => { config[key] = v; });

  const start = async () => {
    if (active && !confirm('Hay una evaluación en curso. ¿Descartarla y comenzar otra?')) return;
    const pool = await profileQuestions(profile, { external: config.external });
    const areas = config.areas.length ? config.areas : profileAreas(profile);
    const weights = Object.fromEntries(areas.map((a) => [a, profile.weights[a]]));
    const { questions, warnings } = selectQuestions(pool.filter((q) => areas.includes(q.area)), {
      weights, count: config.count, levels: config.levels, types: config.types, exclude: profile.exclude,
      seed: config.seed || undefined,
      priority: config.adaptive ? (q) => priorityOf(state.progress[q.id], { flagged: state.flagged.has(q.id) }) : undefined,
    });
    if (!questions.length) return notify('No hay preguntas que cumplan esos filtros.');
    if (warnings.length) notify(warnings.join(' '));
    const levelWeights = config.weightByLevel ? { 1: 1, 2: 1.5, 3: 2, 4: 2.5 } : undefined;
    const attempt = createAttempt(questions, { ...config, levelWeights, profileId: profile.id }, { seed: config.seed || String(Date.now()) });
    await state.store.set('active', attempt);
    location.hash = '#/examen';
  };

  return h('div', {},
    active && h('div', { class: 'card' }, h('p', {}, 'Tienes una evaluación en curso; su reloj sigue corriendo.'),
      h('a', { class: 'btn primary', href: '#/examen' }, 'Reanudar')),
    h('div', { class: 'card' },
      h('h2', {}, `Simulación — ${profile.role}`),
      h('p', { class: 'muted' }, 'La cantidad de preguntas, la puntuación y los pesos son decisiones pedagógicas: el formato real no está publicado.'),
      h('div', { class: 'row' },
        field('Modalidad', select(MODES.map((m) => [m.id, `${m.name} (${m.count} preg., ${m.minutes ? `${m.minutes} min` : 'sin límite'})`]), config.mode, (id) => {
          const mode = MODES.find((m) => m.id === id);
          Object.assign(config, { mode: id, count: mode.count, minutes: mode.minutes });
          count.value = mode.count;
          minutes.value = mode.minutes;
        })),
        field('Preguntas', count), field('Minutos (0 = sin límite)', minutes),
        button('Iniciar', start, { class: 'primary' })),
      h('details', {}, h('summary', {}, 'Configuración avanzada'),
        h('h3', {}, 'Áreas (vacío = todas, con los pesos del perfil)'),
        h('div', { class: 'grid' }, profileAreas(profile).map((a) => checkbox(areaName(a), false, (v) => toggleIn(config.areas, a, v)))),
        h('h3', {}, 'Dificultad'),
        h('div', { class: 'row' }, Object.entries(LEVELS).map(([v, label]) => checkbox(label, false, (on) => toggleIn(config.levels, Number(v), on)))),
        h('h3', {}, 'Tipos de pregunta'),
        h('div', { class: 'row' }, Object.entries(TYPES).map(([v, label]) => checkbox(label, config.types.includes(v), (on) => toggleIn(config.types, v, on)))),
        h('h3', {}, 'Reglas'),
        flag('Permitir volver a preguntas anteriores', 'allowBack'), flag('Permitir saltar preguntas', 'allowSkip'),
        flag('Aleatorizar alternativas', 'shuffleOptions'), flag('Crédito parcial en preguntas compuestas', 'partial'),
        flag('Ponderar por dificultad', 'weightByLevel'),
        flag('Adaptativa: priorizar errores y repasos (no comparable con las estándar)', 'adaptive'),
        flag('Incluir preguntas externas de PythonEval3000', 'external'),
        h('div', { class: 'row' }, number('Penalización por error (0 a 1)', 'penalty', 1), number('Segundos por pregunta (0 = sin límite)', 'perQuestionSec', 600),
          field('Resultados', select([['full', 'Puntaje y solucionario'], ['score', 'Solo puntaje']], 'full', (v) => { config.showResults = v; })),
          field('Semilla (opcional, repite la selección)', h('input', { type: 'text', maxlength: 40, onchange: (e) => { config.seed = e.target.value.trim(); } }))))));
}

export async function examView() {
  let attempt = await state.store.get('active');
  if (!attempt) return h('div', { class: 'card' }, h('p', {}, 'No hay una evaluación en curso.'), h('a', { class: 'btn', href: '#/simular' }, 'Configurar una'));
  const questions = await questionsById(attempt.questionIds);
  if (questions.length !== attempt.questionIds.length) {
    await state.store.remove('active');
    return h('p', {}, 'El banco cambió y el intento guardado ya no se puede reconstruir. Se descartó.');
  }

  const root = h('div', {});
  const timer = h('span', { class: 'timer', role: 'timer' });
  let finishing = false;
  let announced = new Set();
  let enteredAt = Date.now();
  const save = () => state.store.set('active', attempt);
  const current = () => questions[attempt.index];
  const track = () => {
    const id = current().id;
    attempt.times[id] = (attempt.times[id] || 0) + (Date.now() - enteredAt) / 1000;
    enteredAt = Date.now();
  };

  const finish = async () => {
    if (finishing) return;
    finishing = true;
    stopTimer();
    track();
    const done = finishAttempt(attempt, questions);
    if (!state.attempts.some((a) => a.id === done.id)) {
      state.attempts.push(done);
      await state.store.set('attempts', state.attempts);
      for (const item of done.result.items) {
        if (item.status !== 'self' && item.status !== 'omitted') await recordAnswer(item.id, item.status === 'correct', { confidence: done.confidence[item.id] });
      }
    }
    await state.store.remove('active');
    location.hash = `#/resultado/${done.id}`;
  };

  const go = (index) => {
    track();
    attempt.index = Math.max(0, Math.min(questions.length - 1, index));
    save();
    draw();
  };

  const draw = () => {
    const q = current();
    const { config } = attempt;
    const last = attempt.index === questions.length - 1;
    attempt.qDeadline ||= {};
    if (config.perQuestionSec && !attempt.qDeadline[q.id]) attempt.qDeadline[q.id] = Date.now() + config.perQuestionSec * 1000;
    const locked = Boolean(config.perQuestionSec && attempt.qDeadline[q.id] <= Date.now());
    const next = button(last ? 'Revisar y finalizar' : 'Siguiente', () => (last ? ask() : go(attempt.index + 1)), { class: 'primary' });
    const allow = () => { next.disabled = !config.allowSkip && !locked && !isAnswered(q, attempt.responses[q.id]); };
    allow();
    const ask = () => {
      const missing = questions.filter((x) => !isAnswered(x, attempt.responses[x.id])).length;
      if (confirm(missing ? `Quedan ${missing} sin responder. ¿Finalizar de todos modos?` : '¿Finalizar la evaluación?')) finish();
    };
    root.replaceChildren(h('div', { class: 'card' },
      h('div', { class: 'row' }, timer, h('span', {}, `Pregunta ${attempt.index + 1} de ${questions.length}`),
        config.perQuestionSec > 0 && h('span', { id: 'qtimer', class: 'muted' })),
      questionHeader(q),
      answerInput(q, {
        order: attempt.orders[q.id], value: attempt.responses[q.id], locked,
        onChange: (v) => {
          attempt.responses[q.id] = v;
          allow();
          save();
        },
      }),
      h('div', { class: 'row' },
        config.allowBack && !config.perQuestionSec && button('Anterior', () => go(attempt.index - 1), { disabled: attempt.index === 0 }),
        next,
        checkbox('Marcar para revisar', attempt.marked.includes(q.id), (on) => {
          attempt.marked = on ? [...attempt.marked, q.id] : attempt.marked.filter((x) => x !== q.id);
          save();
        }),
        field('Mi confianza', select([['', '—'], ['low', 'Baja'], ['mid', 'Media'], ['high', 'Alta']], attempt.confidence[q.id] || '', (v) => {
          attempt.confidence[q.id] = v;
          save();
        })),
        button('Finalizar', ask)),
      config.allowBack && !config.perQuestionSec && h('div', { class: 'navigator', 'aria-label': 'Ir a la pregunta' },
        questions.map((x, i) => button(String(i + 1), () => go(i), {
          class: `${isAnswered(x, attempt.responses[x.id]) ? 'done' : ''} ${attempt.marked.includes(x.id) ? 'mark' : ''}`,
          'aria-current': i === attempt.index ? 'true' : undefined,
          'aria-label': `Pregunta ${i + 1}${isAnswered(x, attempt.responses[x.id]) ? ', respondida' : ''}${attempt.marked.includes(x.id) ? ', marcada' : ''}`,
        })))));
  };

  const tick = () => {
    const left = remainingMs(attempt);
    timer.textContent = left === Infinity ? 'Sin límite' : clock(left);
    timer.classList.toggle('low', left < 60000);
    for (const mark of [300, 60, 30]) {
      if (left <= mark * 1000 && left > 0 && !announced.has(mark)) {
        announced.add(mark);
        document.getElementById('live').textContent = `Quedan ${mark >= 60 ? `${mark / 60} minutos` : `${mark} segundos`}.`;
      }
    }
    if (left === 0) return finish();
    const q = current();
    const limit = attempt.qDeadline?.[q.id];
    if (attempt.config.perQuestionSec && limit) {
      const label = root.querySelector('#qtimer');
      if (label) label.textContent = `Esta pregunta: ${clock(Math.max(0, limit - Date.now()))}`;
      if (limit <= Date.now()) {
        if (attempt.index < questions.length - 1) go(attempt.index + 1);
        else return finish();
      }
    }
    return null;
  };

  stopTimer();
  announced = new Set([300, 60, 30].filter((m) => remainingMs(attempt) <= m * 1000));
  if (remainingMs(attempt) === 0) {
    await finish();
    return h('p', {}, 'El tiempo terminó. Guardando resultados…');
  }
  draw();
  tick();
  ticker = setInterval(tick, 500);
  return root;
}

export async function resultView(id) {
  const attempt = state.attempts.find((a) => a.id === id) || state.attempts.at(-1);
  if (!attempt) return h('p', {}, 'Aún no hay resultados.');
  const r = attempt.result;
  const questions = await questionsById(attempt.questionIds);
  const mode = MODES.find((m) => m.id === attempt.config.mode)?.name || attempt.config.mode;
  const previous = state.attempts.filter((a) => a.id !== attempt.id && a.finishedAt < attempt.finishedAt
    && a.config.mode === attempt.config.mode && a.config.profileId === attempt.config.profileId && Boolean(a.config.adaptive) === Boolean(attempt.config.adaptive)).at(-1);
  const weak = Object.entries(r.byArea).filter(([, g]) => g.correct / g.total < 0.7).map(([a]) => areaName(a));
  const left = attempt.deadline ? Math.max(0, attempt.deadline - attempt.finishedAt) : null;

  return h('div', {},
    h('div', { class: 'card' },
      h('h2', {}, `Resultado — ${mode}`),
      h('p', { class: 'muted' }, `${date(attempt.finishedAt)}${attempt.expired ? ' · Finalizada automáticamente por tiempo' : ''}`),
      h('div', { class: 'grid' }, [
        ['Porcentaje', `${r.percentage}%`], ['Precisión (respondidas)', `${r.precision}%`], ['Ponderado', `${r.weighted}%`],
        ['Correctas', `${r.correct} / ${r.total}`], ['Incorrectas', r.wrong], ['Parciales', r.partial], ['Omitidas', r.omitted],
        ['Tiempo usado', clock(attempt.usedMs)], ['Tiempo restante', left === null ? 'Sin límite' : clock(left)],
        ['Promedio por respuesta', r.avgSeconds === null ? '—' : `${r.avgSeconds} s`],
      ].map(([k, v]) => h('div', { class: 'stat' }, h('strong', {}, String(v)), k))),
      previous && h('p', {}, `Intento equivalente anterior: ${previous.result.percentage}% (${(r.percentage - previous.result.percentage).toFixed(1)} puntos de diferencia).`),
      h('p', {}, weak.length ? `Refuerza (menos de 70%, umbral orientativo): ${weak.join(', ')}.` : 'Todas las áreas sobre el 70% orientativo.'),
      h('p', { class: 'muted' }, 'Porcentaje = correctas / total. Precisión = correctas / respondidas. Ningún umbral es un criterio oficial de aprobación.'),
      table(['Área', 'Correctas', 'Total'], Object.entries(r.byArea).map(([a, g]) => [areaName(a), g.correct, g.total]), 'Resultado por área'),
      table(['Dificultad', 'Correctas', 'Total'], Object.entries(r.byLevel).map(([l, g]) => [LEVELS[l], g.correct, g.total]), 'Resultado por dificultad'),
      h('div', { class: 'row' }, h('a', { class: 'btn primary', href: '#/simular' }, 'Nueva simulación'),
        h('a', { class: 'btn', href: '#/estudiar/errores' }, 'Repasar errores'))),
    attempt.config.showResults === 'full' && questions.map((q, i) => {
      const status = r.items[i]?.status;
      const names = { correct: 'Correcta', wrong: 'Incorrecta', partial: 'Parcial', omitted: 'Omitida', self: 'Autoevaluación' };
      return h('details', { class: 'card' },
        h('summary', { class: status === 'correct' ? 'good' : 'bad' }, `${i + 1}. ${names[status]} — ${q.stem}`),
        questionHeader(q),
        attempt.responses[q.id] !== undefined && h('div', {}, h('p', {}, 'Tu respuesta:'),
          answerInput(q, { order: attempt.orders[q.id], value: attempt.responses[q.id], onChange: () => {}, locked: true })),
        explanation(q));
    }));
}
