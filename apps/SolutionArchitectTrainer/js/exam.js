// Simulador: creación de intentos, ejecución cronometrada, corrección y autoevaluación.
import * as E from './engine.js';
import * as store from './store.js';
import * as data from './data.js';
import { svg } from './diagram.js';
import { $, $$, render, esc, list, field, options } from './ui.js';

let tick = null;
export const stopTimer = () => { clearInterval(tick); tick = null; };

export const active = () => store.get('activo', null);
export const history = () => store.get('historial', []);
export const examActive = () => active()?.modo === 'examen' && active()?.estado === 'activo';

async function sources() {
  const [qs, cs] = await Promise.all([data.questions(), data.cases()]);
  const map = new Map([...qs, ...cs].map(x => [x.id, x]));
  return ref => map.get(ref);
}

export function start(config) {
  if (active() && !confirm('Hay una evaluación sin entregar. ¿Descartarla y comenzar otra?')) return;
  const attempt = E.createAttempt({ ...config, id: 'i' + Date.now(), now: Date.now() });
  store.set('activo', attempt);
  if (location.hash === '#/examen') view(); else location.hash = '#/examen';
}

// Intento a partir de preguntas sueltas (práctica, diagnóstico, evaluación por competencia).
export function startQuestions(titulo, qs, minutos, modo) {
  const items = qs.map(q => ({ ref: q.id, kind: 'q', seccion: q.competencia, puntos: q.puntaje }));
  start({ titulo, items, minutos, modo });
}

export async function startFixed(examId, modo) {
  const [exams, lookup] = await Promise.all([data.json('data/exams.json'), sources()]);
  const exam = exams.find(e => e.id === examId);
  const sections = exam.secciones.map(s => ({
    nombre: `${s.nombre} (${s.minutos} min, ${s.puntos} pts)`, puntos: s.puntos,
    entries: s.refs.map(ref => {
      const src = lookup(ref);
      return { ref, kind: ref.startsWith('CASO') ? 'case' : 'q', puntaje: src.puntaje || 1 };
    })
  }));
  start({ titulo: exam.titulo, examId, items: E.buildItems(sections), minutos: exam.minutos, modo });
}

const clock = ms => {
  const s = Math.ceil(ms / 1000);
  return [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60].map(n => String(n).padStart(2, '0')).join(':');
};

function finish(attempt, auto) {
  stopTimer();
  E.submit(attempt, Date.now());
  store.set('historial', [...history(), attempt]);
  store.remove('activo');
  if (auto) alert('Se cumplió el plazo: la evaluación fue entregada automáticamente.');
  location.hash = '#/resultado/' + attempt.id;
}

// Entrega intentos vencidos aunque la página haya estado cerrada.
export function sweep() {
  const a = active();
  if (a && E.expired(a, Date.now())) { finish(a, true); return true; }
  return false;
}

function caseStatement(c) {
  return `<h3>${esc(c.titulo)}</h3><p>${esc(c.contexto)}</p><p>${esc(c.problema)}</p>` +
    field('Restricciones', c.restricciones) + field('Requisitos funcionales', c.funcionales) +
    field('Requisitos no funcionales', c.noFuncionales) + field('Información cuantitativa', c.cifras) +
    field('Responde', c.preguntas);
}

export async function view() {
  stopTimer();
  const attempt = active();
  if (!attempt) {
    render('<div class="card"><p>No hay una evaluación en curso.</p><a class="btn primary" href="#/simulador">Ir a simuladores</a></div>');
    return;
  }
  if (sweep()) return;
  const lookup = await sources();
  if (location.hash !== '#/examen') return;
  let alerted = null;
  const save = () => store.set('activo', attempt);

  const draw = () => {
    const item = attempt.items[attempt.actual];
    const src = lookup(item.ref);
    const ans = attempt.respuestas[item.ref] || {};
    const learning = attempt.modo === 'aprendizaje';
    const shown = learning && ans.revealed;
    let body;
    if (item.kind === 'case') {
      body = caseStatement(src) + `<textarea data-text rows="14" placeholder="Desarrolla tu propuesta: arquitectura, decisiones, datos, integración, seguridad, plan…">${esc(ans.text)}</textarea>`;
    } else {
      body = `<p>${esc(src.enunciado)}</p>${src.codigo ? `<pre>${esc(src.codigo)}</pre>` : ''}`;
      if (src.alternativas && src.alternativas.length) {
        const type = src.tipo === 'multiple' ? 'checkbox' : 'radio';
        body += `<fieldset style="border:0;padding:0"><legend class="muted">${src.tipo === 'multiple' ? 'Selecciona todas las que correspondan' : 'Selecciona una'}</legend>` +
          src.alternativas.map((t, i) => {
            const on = (ans.sel || []).includes(i);
            const mark = shown ? (src.correctas.includes(i) ? 'right' : on ? 'wrong' : '') : '';
            return `<label class="opt ${mark}"><input type="${type}" name="alt" value="${i}"${on ? ' checked' : ''}${shown ? ' disabled' : ''}><span>${esc(t)}</span></label>`;
          }).join('') + '</fieldset>';
      }
      if (src.tipo === 'vf') body += `<textarea data-text placeholder="Justifica tu respuesta">${esc(ans.text)}</textarea>`;
      if (src.tipo === 'abierta') body += `<textarea data-text placeholder="Escribe tu respuesta">${esc(ans.text)}</textarea>`;
      if (learning) {
        body += shown ? solutionHtml(src) : '<div class="row"><button data-reveal>Ver explicación</button><a href="#/glosario">Glosario</a></div>';
      }
    }
    const done = attempt.items.filter(i => E.isAnswered(attempt.respuestas[i.ref])).length;
    render(`<div class="timer"><span>${esc(attempt.titulo)} · modo ${esc(attempt.modo)}</span><strong data-clock aria-live="off"></strong><span data-warn class="warn" role="status"></span></div>
      <p class="muted">Respondidas ${done}/${attempt.items.length} · Marcadas ${attempt.marcadas.length}</p>
      <div class="bar"><i style="width:${100 * done / attempt.items.length}%"></i></div>
      <div class="card"><p class="muted">${esc(item.seccion)} · Ítem ${attempt.actual + 1} · ${item.puntos.toFixed(1)} pts</p>${body}</div>
      <div class="row"><button data-prev ${attempt.actual ? '' : 'disabled'}>Anterior</button>
      <button data-next ${attempt.actual < attempt.items.length - 1 ? '' : 'disabled'}>Siguiente</button>
      <button data-flag>${attempt.marcadas.includes(item.ref) ? 'Quitar marca' : 'Marcar para revisión'}</button>
      <button data-pending>Ir a la siguiente pendiente</button>
      <button class="primary" data-end>Entregar</button></div>
      <div class="palette" role="navigation" aria-label="Ítems">${attempt.items.map((it, i) =>
        `<button data-go="${i}" class="${E.isAnswered(attempt.respuestas[it.ref]) ? 'done ' : ''}${attempt.marcadas.includes(it.ref) ? 'flag ' : ''}${i === attempt.actual ? 'current' : ''}">${i + 1}</button>`).join('')}</div>`);
    paint();
    const answer = () => (attempt.respuestas[item.ref] = attempt.respuestas[item.ref] || {});
    $$('input[name=alt]').forEach(input => input.onchange = () => {
      answer().sel = $$('input[name=alt]:checked').map(x => Number(x.value));
      save(); draw();
    });
    const area = $('[data-text]');
    if (area) area.oninput = () => { answer().text = area.value; save(); };
    const go = i => { attempt.actual = i; save(); draw(); };
    $('[data-prev]').onclick = () => go(attempt.actual - 1);
    $('[data-next]').onclick = () => go(attempt.actual + 1);
    $$('[data-go]').forEach(b => b.onclick = () => go(Number(b.dataset.go)));
    $('[data-flag]').onclick = () => {
      attempt.marcadas = attempt.marcadas.includes(item.ref)
        ? attempt.marcadas.filter(r => r !== item.ref) : [...attempt.marcadas, item.ref];
      save(); draw();
    };
    $('[data-pending]').onclick = () => {
      const n = attempt.items.length;
      for (let k = 1; k <= n; k++) {
        const i = (attempt.actual + k) % n;
        if (!E.isAnswered(attempt.respuestas[attempt.items[i].ref])) return go(i);
      }
      alert('No quedan ítems pendientes.');
    };
    $('[data-reveal]') && ($('[data-reveal]').onclick = () => { answer().revealed = true; save(); draw(); });
    $('[data-end]').onclick = () => {
      const left = attempt.items.length - attempt.items.filter(i => E.isAnswered(attempt.respuestas[i.ref])).length;
      if (confirm(`¿Entregar ahora? Quedan ${left} ítems sin responder y ${clock(E.remainingMs(attempt, Date.now()))} de tiempo.`)) finish(attempt, false);
    };
  };

  const paint = () => {
    const ms = E.remainingMs(attempt, Date.now());
    const el = $('[data-clock]');
    if (!el) return stopTimer();
    el.textContent = clock(ms);
    const limit = [1, 5, 15, 30].find(m => ms <= m * 60000 && attempt.minutos > m);
    if (limit && limit !== alerted) { alerted = limit; }
    $('[data-warn]').textContent = alerted ? `Quedan menos de ${alerted} minutos` : '';
    if (ms <= 0) finish(attempt, true);
  };

  draw();
  if (active()) tick = setInterval(paint, 500);
}

export function solutionHtml(q) {
  if (q.solucion) {
    return field('Solución de referencia', q.solucion) + (q.diagrama ? `<div class="scroll">${svg(q.diagrama)}</div>` : '') +
      field('Alternativas válidas', q.alternativas) + field('Compromisos', q.compromisos) +
      field('Riesgos', q.riesgos) + field('Estrategia de implementación', q.implementacion);
  }
  const right = (q.correctas || []).map(i => q.alternativas[i]);
  return `<div class="card">${field('Respuesta correcta', right.length ? right : q.respuestaModelo)}${field('Explicación', q.explicacion)}${field('Justificación técnica', q.justificacion)}` +
    (q.porQueNo && Object.keys(q.porQueNo).length ? `<h3>Por qué no las otras</h3>${list(Object.entries(q.porQueNo).map(([i, t]) => `${q.alternativas[i]}: ${t}`))}` : '') +
    `<p class="muted">Fuente de referencia: <a href="#/biblioteca">${esc(q.fuente)}</a></p></div>`;
}

export async function result(id) {
  const all = history();
  const attempt = all.find(a => a.id === id);
  if (!attempt) return render('<p>Intento no encontrado.</p>');
  const [lookup, prof] = await Promise.all([sources(), data.profile()]);
  if (location.hash !== '#/resultado/' + id) return;
  const r = E.score(attempt, lookup);
  const used = Math.round((attempt.entregado - attempt.inicio) / 1000);
  const names = Object.fromEntries(prof.competencias.map(c => [c.id, c.nombre]));
  render(`<h2>${esc(attempt.titulo)}</h2>
    <div class="card"><h3>${r.earned.toFixed(1)} de ${r.possible.toFixed(0)} puntos (${r.percent.toFixed(0)} %)${r.provisional ? ' · <span class="warn">provisional</span>' : ''}</h3>
    ${r.provisional ? `<p class="warn">Faltan ${r.pending.toFixed(1)} puntos por autoevaluar con su rúbrica (abajo).</p>` : ''}
    <p class="muted">Tiempo usado: ${clock(used * 1000)} · promedio ${Math.round(used / attempt.items.length)} s por ítem. Las respuestas desarrolladas son autoevaluadas.</p>
    <table><tr><th>Competencia</th><th>Resultado</th></tr>${Object.entries(r.byCompetency).map(([c, v]) =>
      `<tr><td>${esc(names[c] || c)}</td><td>${(100 * v.earned / v.possible).toFixed(0)} %</td></tr>`).join('')}</table></div>
    <div class="row noprint"><label>Mostrar <select data-filter>${options([['all', 'todos'], ['bad', 'con errores o pendientes']], 'all')}</select></label><button data-print>Imprimir / PDF</button></div>
    <div data-items></div>`);
  const draw = filter => {
    $('[data-items]').innerHTML = r.detail.map((d, n) => {
      if (filter === 'bad' && d.fraction === 1) return '';
      const src = lookup(d.ref);
      const ans = attempt.respuestas[d.ref] || {};
      const needsRubric = src.rubrica && (src.tipo === 'vf' || src.tipo === 'abierta' || d.ref.startsWith('CASO'));
      const yours = src.alternativas && ans.sel && !src.solucion ? ans.sel.map(i => src.alternativas[i]) : [];
      return `<details class="card"${r.detail.length < 3 ? ' open' : ''}><summary>${n + 1}. ${esc(src.titulo || src.enunciado)} — ${d.fraction === null ? '<span class="warn">por autoevaluar</span>' : `<span class="${d.fraction === 1 ? 'ok' : 'bad'}">${(d.fraction * d.puntos).toFixed(1)}/${d.puntos.toFixed(1)}</span>`}</summary>
        ${src.codigo ? `<pre>${esc(src.codigo)}</pre>` : ''}${field('Tu respuesta', yours.length ? yours : '')}${ans.text ? `<h3>Tu desarrollo</h3><pre>${esc(ans.text)}</pre>` : ''}
        ${solutionHtml(src)}
        ${needsRubric ? `<h3>Rúbrica (marca lo que tu respuesta realmente cubre)</h3>${src.rubrica.map((c, i) =>
          `<label class="opt"><input type="checkbox" data-rubric="${esc(d.ref)}" value="${i}"${(ans.checked || []).includes(i) ? ' checked' : ''}><span>${esc(c.criterio)} (${c.puntos})${c.evidencia ? ' — ' + esc(c.evidencia) : ''}</span></label>`).join('')}
          <button data-save="${esc(d.ref)}">Guardar autoevaluación</button>` : ''}</details>`;
    }).join('') || '<p>Sin errores.</p>';
    $$('[data-save]').forEach(b => b.onclick = () => {
      const ref = b.dataset.save;
      attempt.respuestas[ref] = attempt.respuestas[ref] || {};
      attempt.respuestas[ref].checked = $$(`[data-rubric="${ref}"]:checked`).map(x => Number(x.value));
      store.set('historial', all);
      result(id);
    });
  };
  draw('all');
  $('[data-filter]').onchange = e => draw(e.target.value);
  $('[data-print]').onclick = () => { $$('details').forEach(d => d.open = true); window.print(); };
}

export async function results() {
  const lookup = await sources();
  return history().map(a => ({ attempt: a, ...E.score(a, lookup) }));
}

export { clock };
