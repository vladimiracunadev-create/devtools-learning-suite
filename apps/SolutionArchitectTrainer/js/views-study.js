// Dashboard, diagnóstico, competencias, simuladores, errores, historial y planificador.
import * as E from './engine.js';
import * as store from './store.js';
import * as data from './data.js';
import * as exam from './exam.js';
import { $, $$, render, esc, list, options, bar, download } from './ui.js';

const DURATIONS = [15, 30, 45, 60, 90, 120, 180];

async function state() {
  const [prof, results] = await Promise.all([data.profile(), exam.results()]);
  return { prof, results, rows: E.mastery(results, prof.competencias) };
}

function errorStats(results) {
  const count = new Map();
  for (const r of results) for (const d of r.detail) {
    if (d.fraction === null) continue;
    const e = count.get(d.ref) || { fails: 0, last: 1, competencia: d.competencia };
    if (d.fraction < 1) e.fails++;
    e.last = d.fraction;
    count.set(d.ref, e);
  }
  return count;
}

export async function dashboard() {
  const [{ prof, results, rows }, idx] = await Promise.all([state(), data.index()]);
  if (location.hash && location.hash !== '#/inicio') return;
  const seen = new Set(results.flatMap(r => r.detail.map(d => d.ref)));
  const sims = results.filter(r => r.attempt.minutos === 120);
  const act = exam.active();
  const gaps = rows.slice().sort((a, b) => b.puntos * (100 - (b.percent || 0)) - a.puntos * (100 - (a.percent || 0))).slice(0, 3);
  render(`${act ? '<div class="card warn">Tienes una evaluación en curso. <a href="#/examen">Continuar</a></div>' : ''}
    <div class="card"><h2>${esc(prof.cargo)} · ${esc(prof.institucion)}</h2>
    <p class="muted">Convocatoria ${esc(prof.convocatoria)} · ${esc(prof.modalidad)} · ${prof.duracionMinutos} minutos · ${prof.vacantes} vacantes publicadas · perfil ${esc(prof.id)} v${esc(prof.version)}</p>
    <div class="row"><a class="btn primary" href="#/plan/120">Preparación urgente (2 h)</a><a class="btn" href="#/lecciones">Lecciones (${Object.values(store.get('lecciones', {})).filter(Boolean).length}/${idx.counts.lecciones})</a><a class="btn" href="#/tarjetas">Tarjetas</a><a class="btn" href="#/diagnostico">Diagnóstico</a><a class="btn" href="#/simulador">Simulacro de 120 min</a></div></div>
    <div class="grid">
      <div class="card"><h3>Preparación estimada</h3><p style="font-size:2rem;margin:0">${E.readiness(rows).toFixed(0)} %</p>${bar(E.readiness(rows))}<p class="muted">Indicador de estudio; no es una probabilidad de selección.</p></div>
      <div class="card"><h3>Progreso</h3><p>${seen.size} de ${idx.counts.preguntas} preguntas estudiadas<br>${idx.counts.preguntas - seen.size} sin estudiar<br>${results.length} evaluaciones completadas<br>${sims.length} de 120 minutos${sims.length ? ` (último: ${sims.at(-1).percent.toFixed(0)} %)` : ''}</p></div>
      <div class="card"><h3>Recomendación</h3>${results.length ? list(gaps.map(g => `${g.nombre}: ${g.dominio}`)) : '<p>Comienza por el diagnóstico inicial para detectar brechas.</p>'}</div>
    </div>
    <div class="card scroll"><h3>Matriz de competencias (30 puntos)</h3>
    <table><tr><th>Competencia</th><th>Puntos</th><th>Nivel exigido</th><th>Evaluadas</th><th>Resultado</th><th>Dominio</th></tr>
    ${rows.map(r => `<tr><td>${esc(r.nombre)}</td><td>${r.puntos}</td><td>${r.nivel}</td><td>${r.evaluadas}</td><td>${r.percent === null ? '—' : r.percent.toFixed(0) + ' %'}</td><td>${r.dominio}</td></tr>`).join('')}</table>
    <p class="warn">${esc(prof.advertencia)}</p></div>
    <div class="card"><h3>Qué es cada cosa</h3>${list([
      'A. Competencias publicadas: la matriz anterior, tomada de la convocatoria.',
      'B. Temas complementarios: áreas y glosario seleccionados para estudiar.',
      'C. Preguntas simuladas originales: el banco y los simulacros.',
      'D. Casos hipotéticos de entrenamiento: escenarios inventados, no antecedentes del INE.',
      'E. Información no verificada: se lista en la Biblioteca.'])}</div>`);
}

export async function diagnostic() {
  const { prof } = await state();
  const conf = store.get('confianza', {});
  render(`<h2>Diagnóstico inicial</h2><div class="card"><p>33 preguntas (3 por competencia), 45 minutos. La experiencia declarada no suma puntaje: solo lo que respondas.</p>
    <h3>Confianza declarada (ajusta el plan, no la nota)</h3><table>${prof.competencias.map(c =>
      `<tr><td>${esc(c.nombre)}</td><td><select data-c="${c.id}" aria-label="Confianza en ${esc(c.nombre)}">${options([[1, '1 · nula'], [2, '2 · baja'], [3, '3 · media'], [4, '4 · alta'], [5, '5 · muy alta']], conf[c.id] || 3)}</select></td></tr>`).join('')}</table>
    <button class="primary" data-go>Comenzar diagnóstico</button></div>`);
  $$('[data-c]').forEach(s => s.onchange = () => { conf[s.dataset.c] = Number(s.value); store.set('confianza', conf); });
  $('[data-go]').onclick = async () => {
    const all = await data.questions();
    const closed = all.filter(E.isClosed);
    const picked = prof.competencias.flatMap(c => E.select(closed, [c], 3, 'diagnostico-' + Date.now() + c.id));
    exam.startQuestions('Diagnóstico inicial', picked, 45, 'examen');
  };
}

export async function competencies() {
  const { prof, rows } = await state();
  render(`<h2>Evaluaciones por competencia</h2><div class="grid">${rows.map(r =>
    `<div class="card"><h3>${esc(r.nombre)}</h3><p class="muted">${r.puntos} puntos · ${r.nivel} · ${r.dominio}</p>${bar(r.percent)}
    <div class="row"><button data-c="${r.id}" data-m="aprendizaje">Aprender (10)</button><button data-c="${r.id}" data-m="examen">Evaluar (10)</button></div></div>`).join('')}</div>`);
  $$('[data-c]').forEach(b => b.onclick = async () => {
    const c = prof.competencias.find(x => x.id === b.dataset.c);
    const all = await data.questions();
    exam.startQuestions(c.nombre, E.select(all, [c], 10, 'comp-' + Date.now()), 20, b.dataset.m);
  });
}

export async function simulator() {
  const [exams, prof] = await Promise.all([data.json('data/exams.json'), data.profile()]);
  if (location.hash !== '#/simulador') return;
  const formats = { A: 'Formato A · mixta', B: 'Formato B · teórica', C: 'Formato C · práctica' };
  const done = new Set(exam.history().map(a => a.examId));
  render(`<h2>Simuladores</h2><p class="muted">Formatos propuestos para entrenar; no son formatos oficiales confirmados del INE.</p>
    <div class="row"><label>Modo <select data-mode>${options([['examen', 'Examen (sin pistas)'], ['aprendizaje', 'Aprendizaje']], 'examen')}</select></label></div>
    ${Object.entries(formats).map(([f, name]) => `<h3>${name}</h3><div class="grid">${exams.filter(e => e.formato === f).map(e =>
      `<div class="card"><h3>${esc(e.titulo)}</h3><p class="muted">${e.minutos} min · ${e.puntos} pts${done.has(e.id) ? ' · <span class="ok">rendida</span>' : ''}</p>
      <p class="muted">${e.secciones.map(s => `${esc(s.nombre)} ${s.minutos}′/${s.puntos}`).join('<br>')}</p><button class="primary" data-exam="${e.id}">Iniciar</button></div>`).join('')}</div>`).join('')}
    <div class="card"><h3>Evaluación configurable</h3><div class="row"><label>Duración <select data-min>${options(DURATIONS.map(d => [d, d + ' min']), 60)}</select></label>
    <label>Semilla <input data-seed size="10" placeholder="opcional"></label><button data-custom>Generar e iniciar</button></div>
    <p class="muted">La misma semilla y duración generan la misma selección, equilibrada por competencia y dificultad.</p></div>`);
  $$('[data-exam]').forEach(b => b.onclick = () => exam.startFixed(b.dataset.exam, $('[data-mode]').value));
  $('[data-custom]').onclick = async () => {
    const minutes = Number($('[data-min]').value);
    const seed = $('[data-seed]').value.trim() || String(Date.now());
    const all = await data.questions();
    const picked = E.select(all.filter(E.isClosed), prof.competencias, Math.round(minutes * 0.6), seed + ':' + minutes);
    exam.startQuestions(`Evaluación de ${minutes} min (semilla ${seed})`, picked, minutes, $('[data-mode]').value);
  };
}

export async function errors() {
  const [{ results }, all] = await Promise.all([state(), data.questions()]);
  if (location.hash !== '#/errores') return;
  const byId = new Map(all.map(q => [q.id, q]));
  const failed = [...errorStats(results)].filter(([id, e]) => e.last < 1 && byId.has(id)).sort((a, b) => b[1].fails - a[1].fails);
  render(`<h2>Análisis de errores</h2><p>${failed.length} preguntas con el último intento incorrecto.</p>
    ${failed.length ? '<button class="primary" data-repeat>Repetir hasta 20 (modo aprendizaje)</button>' : '<p class="muted">Aún no hay errores registrados.</p>'}
    <div class="scroll"><table><tr><th>Pregunta</th><th>Área</th><th>Fallos</th></tr>${failed.slice(0, 100).map(([id, e]) =>
      `<tr><td>${esc(byId.get(id).enunciado)}</td><td>${esc(byId.get(id).subarea)}</td><td>${e.fails}</td></tr>`).join('')}</table></div>`);
  $('[data-repeat]') && ($('[data-repeat]').onclick = () =>
    exam.startQuestions('Repaso de errores', failed.slice(0, 20).map(([id]) => byId.get(id)), 40, 'aprendizaje'));
}

export async function historyView() {
  const { results, prof } = await state();
  if (location.hash !== '#/historial') return;
  const rows = results.slice().reverse();
  const label = r => `${new Date(r.attempt.inicio).toLocaleString('es-CL')} · ${r.attempt.titulo} · ${r.percent.toFixed(0)} %`;
  render(`<h2>Historial y evolución</h2>
    <div class="card scroll">${rows.length ? `<table><tr><th>Fecha</th><th>Evaluación</th><th>Resultado</th><th>Tiempo</th></tr>${rows.map(r =>
      `<tr><td>${new Date(r.attempt.inicio).toLocaleString('es-CL')}</td><td><a href="#/resultado/${r.attempt.id}">${esc(r.attempt.titulo)}</a></td><td>${r.percent.toFixed(0)} %${r.provisional ? ' (provisional)' : ''}${bar(r.percent)}</td><td>${exam.clock(r.attempt.entregado - r.attempt.inicio)}</td></tr>`).join('')}</table>` : '<p class="muted">Sin intentos todavía.</p>'}</div>
    ${rows.length > 1 ? `<div class="card scroll"><h3>Comparar intentos</h3><div class="row">${[0, 1].map(i => `<select data-cmp="${i}" aria-label="Intento ${i + 1}">${options(rows.map(r => [r.attempt.id, label(r)]), rows[1 - i].attempt.id)}</select>`).join('')}</div><div data-out></div></div>` : ''}
    <div class="row"><button data-export>Exportar progreso (JSON)</button><button data-clear>Borrar todo mi progreso</button></div>`);
  const compare = () => {
    const [a, b] = $$('[data-cmp]').map(s => rows.find(r => r.attempt.id === s.value));
    const pct = (r, c) => r.byCompetency[c] ? (100 * r.byCompetency[c].earned / r.byCompetency[c].possible).toFixed(0) + ' %' : '—';
    $('[data-out]').innerHTML = `<table><tr><th>Competencia</th><th>Primero</th><th>Segundo</th></tr>${prof.competencias.map(c =>
      `<tr><td>${esc(c.nombre)}</td><td>${pct(a, c.id)}</td><td>${pct(b, c.id)}</td></tr>`).join('')}<tr><th>Total</th><th>${a.percent.toFixed(0)} %</th><th>${b.percent.toFixed(0)} %</th></tr></table>`;
  };
  if (rows.length > 1) { $$('[data-cmp]').forEach(s => s.onchange = compare); compare(); }
  $('[data-export]').onclick = () => download('progreso-solution-architect.json', JSON.stringify(store.exportAll(), null, 2), 'application/json');
  $('[data-clear]').onclick = () => {
    if (confirm('Se borrarán en este navegador historial, plan, perfil y diagramas de este módulo. No se puede deshacer.')) {
      store.clearAll(); location.hash = '#/inicio';
    }
  };
}

const PLANS = [[120, '2 horas'], [240, '4 horas'], [480, '8 horas'], [360, '1 día'], [1080, '3 días'], [1680, '7 días'], [2520, '14 días'], [3600, '30 días']];
const DAYS = { 120: 1, 240: 1, 480: 1, 360: 1, 1080: 3, 1680: 7, 2520: 14, 3600: 30 };

export async function planner(minutesArg) {
  const { prof, results, rows } = await state();
  if (!location.hash.startsWith('#/plan')) return;
  const minutes = Number(minutesArg) || store.get('plan', 120);
  const date = store.get('fecha', '');
  const daysLeft = date ? Math.max(0, Math.ceil((new Date(date + 'T23:59') - Date.now()) / 86400000) - 1) : null;
  const errs = {};
  for (const [, e] of errorStats(results)) if (e.last < 1) errs[e.competencia] = (errs[e.competencia] || 0) + 1;
  const p = E.plan(rows, minutes, { confidence: store.get('confianza', {}), errors: errs, daysLeft });
  const days = DAYS[minutes] || 1;
  render(`<h2>Plan de estudio</h2><div class="row"><label>Ruta <select data-plan>${options(PLANS, minutes)}</select></label>
    <label>Fecha de evaluación <input type="date" data-date value="${esc(date)}"></label></div>
    <p class="muted">${Math.round(minutes / 60)} horas efectivas en ${days} día(s)${daysLeft === null ? '' : ` · faltan ${daysLeft} día(s)`}. Se prioriza por peso, brecha, confianza y errores.
    ${daysLeft !== null && daysLeft < days - 1 ? '<span class="warn">La ruta es más larga que el plazo: elige una menor.</span>' : ''}</p>
    ${results.length ? '' : '<p class="warn">Sin diagnóstico: se asume brecha media. <a href="#/diagnostico">Hazlo para afinar el plan</a>.</p>'}
    ${p.bloques.map((b, i) => `<div class="card"><h3>${i + 1}. ${esc(b.nombre)} · ${b.minutos} min</h3>
      <p class="muted">${b.puntos} puntos · ${b.dominio}</p><p>40 % conceptos (glosario y preguntas en modo aprendizaje), 40 % práctica (casos o laboratorio), 20 % evaluación cronometrada.</p>
      <div class="row"><button class="primary" data-study="${b.id}">Empezar ahora</button><a href="#/glosario">Glosario</a><a href="#/casos">Casos</a><a href="#/laboratorios">Laboratorios</a></div></div>`).join('')}
    <div class="card"><h3>Cierre · ${p.reserva} min</h3><p>Simulacro o evaluación corta y repaso de errores.</p><a href="#/simulador">Simuladores</a> · <a href="#/errores">Errores</a></div>
    <div class="card"><h3>Temas prioritarios del perfil</h3><p>${prof.prioritarios.map(esc).join(' · ')}</p></div>`);
  $('[data-plan]').onchange = e => { store.set('plan', Number(e.target.value)); location.hash = '#/plan/' + e.target.value; };
  $('[data-date]').onchange = e => { store.set('fecha', e.target.value); planner(minutes); };
  $$('[data-study]').forEach(b => b.onclick = async () => {
    const c = prof.competencias.find(x => x.id === b.dataset.study);
    const all = await data.questions();
    exam.startQuestions(c.nombre, E.select(all, [c], 10, 'plan-' + Date.now()), 25, 'aprendizaje');
  });
}
