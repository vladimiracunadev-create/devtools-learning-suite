// Lecciones y tarjetas de repaso espaciado.
import * as E from './engine.js';
import * as store from './store.js';
import * as data from './data.js';
import * as exam from './exam.js';
import { svg } from './diagram.js';
import { $, $$, render, esc, list, field, options, bar } from './ui.js';

const still = hash => location.hash.startsWith(hash);
const words = l => JSON.stringify(l.secciones).split(/\s+/).length;

function sectionHtml(s) {
  const t = s.tabla;
  return `<h3>${esc(s.titulo)}</h3>${(s.parrafos || []).map(p => `<p>${esc(p)}</p>`).join('')}${list(s.puntos)}` +
    (t ? `<div class="table-wrap"><table><tr>${t.cabeceras.map(h => `<th>${esc(h)}</th>`).join('')}</tr>${t.filas.map(r =>
      `<tr>${r.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>` : '') +
    (s.codigo ? `<pre>${esc(s.codigo)}</pre>` : '') +
    (s.diagrama && s.diagrama.nodos ? `<div class="scroll">${svg(s.diagrama)}</div>` : '');
}

export async function lessons(arg) {
  const [prof, all] = await Promise.all([data.profile(), data.lessons()]);
  if (!still('#/lecciones')) return;
  const read = store.get('lecciones', {});
  const lesson = arg && all.find(l => l.id === arg);
  if (lesson) {
    const i = all.indexOf(lesson);
    const areaName = prof.areas[lesson.area] || 'Método de estudio';
    render(`<a href="#/lecciones">← Lecciones</a><article class="card lesson"><p class="muted">${esc(areaName)} · ${lesson.minutos} min · ${read[lesson.id] ? '<span class="ok">leída</span>' : 'pendiente'}</p>
      <h2>${esc(lesson.titulo)}</h2>${field('Al terminar podrás', lesson.objetivo)}${field('Conviene saber antes', lesson.prerrequisitos)}
      ${lesson.secciones.map(sectionHtml).join('')}
      ${field('Ideas clave', lesson.claves)}${field('Trampas frecuentes', lesson.trampas)}
      ${(lesson.enExamen || []).length ? `<h3>Cómo se pregunta</h3>${lesson.enExamen.map(t => `<div class="tip">${esc(t)}</div>`).join('')}` : ''}
      <h3>Autoevaluación</h3>${(lesson.autoevaluacion || []).map(q => `<details><summary>${esc(q.p)}</summary><p>${esc(q.r)}</p></details>`).join('')}
      <p class="muted">Referencias: <a href="#/biblioteca">${(lesson.fuentes || []).map(esc).join(', ')}</a></p></article>
      <div class="row"><button class="primary" data-read>${read[lesson.id] ? 'Marcar como no leída' : 'Marcar como leída'}</button>
      <button data-practice>Practicar este tema (8 preguntas)</button>
      ${all[i - 1] ? `<a class="btn" href="#/lecciones/${esc(all[i - 1].id)}">← Anterior</a>` : ''}${all[i + 1] ? `<a class="btn" href="#/lecciones/${esc(all[i + 1].id)}">Siguiente →</a>` : ''}</div>`);
    $('[data-read]').onclick = () => { read[lesson.id] = !read[lesson.id]; store.set('lecciones', read); lessons(arg); };
    $('[data-practice]').onclick = async () => {
      const bank = lesson.area === 'M00' ? await data.questions() : await data.questionsOfAreas([lesson.area]);
      const tags = new Set(lesson.etiquetas || []);
      const tagged = bank.filter(q => E.isClosed(q) && (q.etiquetas || []).some(t => tags.has(t)));
      const pool = tagged.length >= 6 ? tagged : bank.filter(E.isClosed);
      const comp = { id: lesson.competencia || 'C01', puntos: 1 };
      const picked = E.select(pool.map(q => ({ ...q, competencia: comp.id })), [comp], 8, 'lec-' + lesson.id + Date.now());
      exam.startQuestions(lesson.titulo, picked.map(q => bank.find(b => b.id === q.id)), 20, 'aprendizaje');
    };
    return;
  }
  const done = all.filter(l => read[l.id]).length;
  const groups = [['M00', 'Método para rendir la prueba'], ...Object.entries(prof.areas)];
  render(`<h2>Lecciones de estudio</h2><p>${all.length} lecciones (${Math.round(all.reduce((s, l) => s + l.minutos, 0) / 60)} h de lectura). Leídas: ${done} de ${all.length}.</p>${bar(100 * done / Math.max(1, all.length))}
    ${groups.map(([area, name]) => {
      const own = all.filter(l => l.area === area);
      return own.length ? `<h3>${esc(name)}</h3><div class="grid">${own.map(l => `<div class="card${read[l.id] ? ' read' : ''}"><a href="#/lecciones/${esc(l.id)}">${esc(l.titulo)}</a>
        <p class="muted">${l.minutos} min${read[l.id] ? ' · leída' : ''}</p><p>${esc(l.objetivo)}</p></div>`).join('')}</div>` : '';
    }).join('')}`);
}

export async function flashcards(arg) {
  const [prof, terms, all] = await Promise.all([data.profile(), data.glossary(), data.lessons()]);
  if (!still('#/tarjetas')) return;
  const area = arg || '';
  const deck = [
    ...terms.map(t => ({ id: 't:' + t.id, area: t.area, front: `${t.es}${t.sigla ? ' (' + t.sigla + ')' : ''}`, hint: 'Define el concepto y di cuándo usarlo.', back: `${t.simple}\n\n${t.formal}\n\nUsar: ${t.usar}` })),
    ...all.flatMap(l => (l.autoevaluacion || []).map((q, i) => ({ id: `l:${l.id}:${i}`, area: l.area, front: q.p, hint: l.titulo, back: q.r })))
  ].filter(c => !area || c.area === area);
  const state = store.get('tarjetas', {});
  const now = Date.now();
  const due = E.dueCards(deck, state, now, 20);
  const seen = deck.filter(c => state[c.id]).length;
  const boxes = [1, 2, 3, 4, 5].map(b => deck.filter(c => state[c.id]?.box === b).length);
  let queue = due.slice(), shown = false, correct = 0;
  const draw = () => {
    const card = queue[0];
    render(`<h2>Tarjetas de repaso</h2><div class="row"><label>Área <select data-area aria-label="Área"><option value="">Todas (${deck.length})</option>${options(Object.entries(prof.areas))}</select></label>
      <span class="muted">Vistas ${seen} de ${deck.length} · por caja ${boxes.join(' / ')}</span></div>
      ${card ? `<div class="card flash"><p class="muted">${esc(card.hint)} · quedan ${queue.length}</p><div class="front">${esc(card.front)}</div>
        ${shown ? `<div style="text-align:left;white-space:pre-line">${esc(card.back)}</div>` : '<button class="primary" data-show>Mostrar respuesta</button>'}</div>
        ${shown ? '<div class="row"><button data-r="no">No lo sabía</button><button data-r="dude">Dudé</button><button class="primary" data-r="si">Lo sabía</button></div>' : ''}`
      : `<div class="card"><h3>Sesión terminada</h3><p>${correct} aciertos. ${deck.length - seen > 0 ? 'Quedan tarjetas nuevas: vuelve a entrar para otra tanda.' : 'Las próximas tarjetas vencen según su caja (1, 3, 7 y 16 días).'}</p></div>`}`);
    $('[data-area]').value = area;
    $('[data-area]').onchange = e => { location.hash = '#/tarjetas/' + e.target.value; };
    if ($('[data-show]')) $('[data-show]').onclick = () => { shown = true; draw(); };
    $$('[data-r]').forEach(b => b.onclick = () => {
      state[card.id] = E.review(state[card.id], b.dataset.r, Date.now());
      store.set('tarjetas', state);
      if (b.dataset.r === 'si') correct++;
      queue.shift(); shown = false; draw();
    });
  };
  draw();
}
