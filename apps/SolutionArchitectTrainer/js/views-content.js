// Biblioteca de conocimientos, glosario, banco, casos, GSBPM, entrevistas, laboratorios, fuentes y PDF.
import * as data from './data.js';
import * as store from './store.js';
import * as exam from './exam.js';
import { svg } from './diagram.js';
import { $, $$, render, esc, list, field, options, browser } from './ui.js';

const still = hash => location.hash.startsWith(hash);
const areaFilter = (prof, test) => ({ label: 'Área', values: Object.entries(prof.areas), test });
const sigla = t => t.sigla ? ` (${t.sigla})` : '';

export async function knowledge() {
  const [prof, terms, idx] = await Promise.all([data.profile(), data.glossary(), data.index()]);
  if (!still('#/conocimientos')) return;
  render(`<h2>Biblioteca de conocimientos</h2><p>${idx.counts.terminos} conceptos en ${Object.keys(prof.areas).length} áreas.</p>
    <div class="grid">${Object.entries(prof.areas).map(([id, name]) => {
      const own = terms.filter(t => t.area === id);
      return `<div class="card"><h3>${esc(name)}</h3><p class="muted">${own.length} conceptos</p>
      <details><summary>Temario del área</summary>${list(own.map(t => t.es + sigla(t)))}</details>
      <div class="row"><a href="#/glosario/area:${id}">Estudiar</a><a href="#/banco/area:${id}">Preguntas</a></div></div>`;
    }).join('')}</div>
    <div class="card"><h3>Fórmulas</h3><div class="scroll"><table><tr><th>Concepto</th><th>Expresión</th><th>Variables y unidades</th><th>Ejemplo</th></tr>
    ${terms.filter(t => t.formula && t.formula.expresion).map(t => `<tr><td><a href="#/glosario/${esc(t.id)}">${esc(t.es)}</a></td><td>${esc(t.formula.expresion)}</td><td>${esc(t.formula.variables)} ${esc(t.formula.unidades)}</td><td>${esc(t.formula.ejemplo)}</td></tr>`).join('')}</table></div></div>`);
}

const termHtml = t => `<h2>${esc(t.es)}${esc(sigla(t))}</h2><p class="muted">${esc(t.en)}</p>` +
  field('En simple', t.simple) + field('Definición técnica', t.formal) + field('Propósito', t.proposito) +
  field('Funcionamiento', t.funcionamiento) + field('Componentes', t.componentes) + field('Ventajas', t.ventajas) +
  field('Limitaciones', t.limitaciones) + field('Comparación', t.comparacion) + field('Cuándo utilizarlo', t.usar) +
  field('Cuándo evitarlo', t.evitar) + field('Ejemplo sencillo', t.ejemploSimple) + field('Ejemplo profesional', t.ejemploProfesional) +
  (t.formula && t.formula.expresion ? `<h3>Fórmula</h3><pre>${esc(t.formula.expresion)}\n${esc(t.formula.variables)}\nUnidades: ${esc(t.formula.unidades)}\nEjemplo: ${esc(t.formula.ejemplo)}</pre>` : '') +
  field('Pregunta frecuente de evaluación', t.pregunta) + `<p class="muted">Referencias: <a href="#/biblioteca">${(t.refs || []).map(esc).join(', ')}</a></p>`;

export async function glossary(arg) {
  const [prof, terms] = await Promise.all([data.profile(), data.glossary()]);
  if (!still('#/glosario')) return;
  const term = arg && terms.find(t => t.id === arg);
  if (term) return render(`<a href="#/glosario">← Glosario</a><div class="card">${termHtml(term)}</div>`);
  const area = arg && arg.startsWith('area:') ? arg.slice(5) : '';
  const items = terms.filter(t => !area || t.area === area).sort((a, b) => a.es.localeCompare(b.es, 'es'));
  render(`<h2>Glosario técnico${area ? ' · ' + esc(prof.areas[area]) : ''}</h2><div data-b></div>`);
  browser($('[data-b]'), {
    items, filters: [areaFilter(prof, (t, v) => t.area === v)],
    search: t => `${t.es} ${t.en} ${t.sigla} ${t.simple}`,
    row: t => `<div class="card"><a href="#/glosario/${esc(t.id)}">${esc(t.es)}${esc(sigla(t))}</a> <span class="muted">${esc(t.en)}</span><br>${esc(t.simple)}</div>`
  });
}

export async function bank(arg) {
  const prof = await data.profile();
  const area = arg && arg.startsWith('area:') ? arg.slice(5) : '';
  const qs = area ? await data.questionsOfAreas([area]) : await data.questions();
  if (!still('#/banco')) return;
  render('<h2>Banco de preguntas</h2><p class="muted">Preguntas simuladas originales.</p><div data-b></div>');
  browser($('[data-b]'), {
    items: qs, size: 15,
    filters: [areaFilter(prof, (q, v) => q.area === v),
      { label: 'Tipo', values: [['unica', 'Selección única'], ['multiple', 'Múltiple'], ['vf', 'Verdadero/falso'], ['abierta', 'Desarrollo']], test: (q, v) => q.tipo === v },
      { label: 'Dificultad', values: [[1, 'Básica'], [2, 'Intermedia'], [3, 'Avanzada']], test: (q, v) => q.dificultad === Number(v) }],
    search: q => `${q.id} ${q.enunciado} ${q.subarea} ${q.etiquetas.join(' ')}`,
    row: q => `<details class="card"><summary>${esc(q.id)} · ${esc(q.enunciado)}</summary>${q.codigo ? `<pre>${esc(q.codigo)}</pre>` : ''}
      ${list(q.alternativas || [])}<details><summary>Ver solución</summary>${exam.solutionHtml(q)}</details></details>`
  });
}

export async function cases(arg) {
  const all = await data.cases();
  if (!still('#/casos')) return;
  const c = arg && all.find(x => x.id === arg);
  if (c) {
    render(`<a href="#/casos">← Casos</a><div class="card"><h2>${esc(c.id)} · ${esc(c.titulo)}</h2><p>${esc(c.contexto)}</p>
      ${field('Problema', c.problema)}${field('Restricciones', c.restricciones)}${field('Requisitos funcionales', c.funcionales)}
      ${field('Requisitos no funcionales', c.noFuncionales)}${field('Información cuantitativa', c.cifras)}${field('Preguntas', c.preguntas)}
      <div class="row"><button class="primary" data-solve>Resolver cronometrado (60 min)</button></div>
      <details><summary>Ver solución de referencia, diagrama y rúbrica</summary>${exam.solutionHtml(c)}
      <h3>Rúbrica (100)</h3>${list(c.rubrica.map(r => `${r.criterio} (${r.puntos}): ${r.evidencia}`))}</details></div>`);
    $('[data-solve]').onclick = () => exam.start({ titulo: c.titulo, items: [{ ref: c.id, kind: 'case', seccion: 'Caso práctico', puntos: 100 }], minutos: 60, modo: 'examen' });
    return;
  }
  render(`<h2>Casos prácticos institucionales</h2><p class="muted">Escenarios hipotéticos de entrenamiento.</p><div data-b></div>`);
  browser($('[data-b]'), {
    items: all, size: 30,
    filters: [{ label: 'Dificultad', values: [[1, 'Básica'], [2, 'Intermedia'], [3, 'Avanzada']], test: (x, v) => x.dificultad === Number(v) }],
    search: x => `${x.titulo} ${x.problema}`,
    row: x => `<div class="card"><a href="#/casos/${esc(x.id)}">${esc(x.id)} · ${esc(x.titulo)}</a><br><span class="muted">${esc(x.problema)}</span></div>`
  });
}

export async function gsbpm(arg) {
  const g = await data.json('data/gsbpm.json');
  if (!still('#/gsbpm')) return;
  const e = g.etapas.find(x => x.n === Number(arg)) || g.etapas[0];
  render(`<h2>Modelo GSBPM</h2><p class="muted">${esc(g.nota)}</p>
    <nav aria-label="Etapas">${g.etapas.map(x => `<a href="#/gsbpm/${x.n}"${x.n === e.n ? ' aria-current="page"' : ''}>${x.n}. ${esc(x.nombre)}</a>`).join('')}</nav>
    <div class="card"><h2>${e.n}. ${esc(e.nombre)}</h2>${field('Objetivo', e.objetivo)}<div class="scroll">${svg(e.diagrama)}</div>
    ${field('Actividades', e.actividades)}${field('Entradas', e.entradas)}${field('Salidas', e.salidas)}${field('Actores y responsabilidades', e.actores)}
    ${field('Componentes de software', e.software)}${field('Arquitectura de datos', e.datos)}${field('Integraciones', e.integraciones)}
    ${field('Riesgos', e.riesgos)}${field('Controles de calidad', e.calidad)}${field('Controles de seguridad', e.seguridad)}
    ${field('Indicadores operacionales', e.indicadores)}${field('Automatización', e.automatizacion)}${field('Relación con la arquitectura de soluciones', e.arquitectura)}
    ${field('Preguntas de evaluación', e.preguntas)}${field('Caso práctico', e.caso)}</div>`);
}

export async function interviews() {
  const all = await data.json('data/interviews.json');
  if (!still('#/entrevistas')) return;
  const done = store.get('entrevistas', {});
  render(`<h2>Entrevistas técnicas simuladas</h2><p>Responde en voz alta o por escrito antes de abrir la guía.</p>
    <div class="row"><button data-random class="primary">Pregunta al azar (3 min)</button><span data-clock></span></div><div data-one></div><div data-b></div>`);
  const card = q => `<details class="card"><summary>${esc(q.id)} · ${esc(q.pregunta)} <span class="muted">${esc(q.tema)}${done[q.id] !== undefined ? ` · autoevaluada ${done[q.id]}/10` : ''}</span></summary>
    ${field('Qué se evalúa', q.evalua)}${field('Estructura de respuesta', q.estructura)}${field('Ejemplo', q.ejemplo)}
    ${field('Errores frecuentes', q.errores)}${field('Preguntas complementarias', q.repreguntas)}
    <h3>Rúbrica</h3>${q.rubrica.map((r, i) => `<label class="opt"><input type="checkbox" data-r="${esc(q.id)}" data-p="${r.puntos}" value="${i}"><span>${esc(r.criterio)} (${r.puntos})</span></label>`).join('')}</details>`;
  browser($('[data-b]'), {
    items: all, size: 15, filters: [{ label: 'Tema', values: [...new Set(all.map(q => q.tema))].map(t => [t, t]), test: (q, v) => q.tema === v }],
    search: q => q.pregunta, row: card
  });
  $('#main').onchange = e => {
    const id = e.target.dataset?.r;
    if (!id) return;
    done[id] = $$(`[data-r="${id}"]:checked`).reduce((s, x) => s + Number(x.dataset.p), 0);
    store.set('entrevistas', done);
  };
  let timer;
  $('[data-random]').onclick = () => {
    const q = all[Math.floor(Math.random() * all.length)];
    $('[data-one]').innerHTML = card(q);
    clearInterval(timer);
    const end = Date.now() + 180000;
    timer = setInterval(() => {
      const el = $('[data-clock]');
      if (!el || Date.now() >= end) { clearInterval(timer); if (el) el.textContent = 'Tiempo cumplido'; return; }
      el.textContent = exam.clock(end - Date.now());
    }, 500);
  };
}

const LAB_GROUPS = { sql: /sql|consulta|transacc|concurr|integridad|etl|dato|cdc|anonim|backup|recuper|capacidad/i,
  integracion: /rest|soap|asíncron|idempot|outbox|circuit|integra|sincron|pwa|api/i,
  devops: /docker|kubernetes|ci\/cd|observab/i };

export async function labs(arg) {
  const all = await data.json('data/labs.json');
  if (!still('#/laboratorios')) return;
  const lab = arg && all.find(l => l.id === arg);
  if (lab) {
    render(`<a href="#/laboratorios">← Laboratorios</a><div class="card"><h2>${esc(lab.id)} · ${esc(lab.titulo)}</h2>
      <p class="muted">${lab.minutos} min${lab.opcionalPesado ? ' · la ejecución real requiere descargar herramientas (opcional)' : ''}</p>
      ${field('Objetivo', lab.objetivo)}${field('Requisitos', lab.requisitos)}${field('Concepto', lab.concepto)}
      <h3>Ejecutar desde la raíz del repositorio</h3><pre>${esc(lab.ejecutar)} --starter</pre><pre>${esc(lab.ejecutar)}</pre>
      ${field('Resultado esperado', lab.esperado)}${field('Criterios de aceptación', lab.criterios)}${field('Limpieza', lab.limpieza)}
      <div class="row">${lab.archivos.map(f => `<button data-file="${esc(f)}">${esc(f)}</button>`).join('')}</div><pre data-code hidden></pre></div>`);
    $$('[data-file]').forEach(b => b.onclick = async () => {
      if (b.dataset.file.startsWith('solution') && !confirm('¿Ver la solución?')) return;
      const pre = $('[data-code]');
      pre.textContent = await data.text(`labs/${lab.id}/${b.dataset.file}`);
      pre.hidden = false;
    });
    return;
  }
  const names = { '': 'Todos', sql: 'SQL y datos', integracion: 'Integración', devops: 'DevOps y Kubernetes' };
  const group = LAB_GROUPS[arg];
  const items = group ? all.filter(l => group.test(l.tema + ' ' + l.titulo)) : all;
  render(`<h2>Laboratorios técnicos</h2><p class="muted">Se ejecutan en tu equipo con Python 3 y datos sintéticos; el navegador no ejecuta comandos.</p>
    <nav>${Object.entries(names).map(([k, v]) => `<a href="#/laboratorios/${k}"${(group ? arg : '') === k ? ' aria-current="page"' : ''}>${v}</a>`).join('')}</nav>
    <div class="grid">${items.map(l => `<div class="card"><h3><a href="#/laboratorios/${esc(l.id)}">${esc(l.id)} · ${esc(l.titulo)}</a></h3><p class="muted">${esc(l.tema)} · ${l.minutos} min</p><p>${esc(l.objetivo)}</p></div>`).join('')}</div>`);
}

export async function library() {
  const [sources, check] = await Promise.all([data.json('data/sources.json'), data.json('data/verificacion.json')]);
  if (!still('#/biblioteca')) return;
  const safe = u => /^https:\/\//.test(u) ? esc(u) : '#';
  const confirmed = check.confirmado.map(c => `${c.dato} [${c.fuente}]`);
  const ipnos = check.ipnos.map(i => `${i.tema}: ${i.recomendacion}${i.paginas ? ` (págs. ${[i.paginas].flat().join(', ')})` : ''}`);
  const laws = check.normativa.map(n => `${n.norma}: ${n.materia} ${n.vigencia}`);
  render(`<h2>Biblioteca documental</h2><div class="card">${field('Confirmado en fuente', confirmed)}
    ${field('No verificado', check.noVerificado)}${field('Informe IPNOS: ideas principales (resumen propio)', ipnos)}${field('Normativa chilena', laws)}</div>
    <div data-b></div>`);
  browser($('[data-b]'), {
    items: sources, size: 60,
    filters: [{ label: 'Tema', values: [...new Set(sources.map(s => s.tema))].map(t => [t, t]), test: (s, v) => s.tema === v }],
    search: s => s.titulo,
    row: s => `<div class="card"><a href="${safe(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.titulo)}</a>
      <p class="muted">${esc(s.id)} · ${esc(s.tema)} · ${s.estado === 'verificada' ? '<span class="ok">verificada</span>' : '<span class="warn">no verificada</span>'} · ${esc(s.revisado)}${s.nota ? ' · ' + esc(s.nota) : ''}</p></div>`
  });
}

const PDFS = ['GUIA-ARQUITECTO-SOLUCIONES-TI', 'TEMARIO-CONVOCATORIA-INE-144441', 'GLOSARIO-ARQUITECTURA-TI', 'MODELO-GSBPM', 'BANCO-PREGUNTAS',
  'SIMULACIONES-120-MINUTOS', 'SOLUCIONARIO-SIMULACIONES', 'CASOS-PRACTICOS', 'GUIA-DIAGRAMAS-ARQUITECTURA', 'RESUMEN-ESTUDIO-INTENSIVO'];

export async function documents() {
  render(`<h2>Informes y documentos PDF</h2><div class="card">${PDFS.map(n => `<p><a href="docs/pdf/${n}.pdf" download>${n}.pdf</a></p>`).join('')}
    <p class="muted">Pruebas y respuestas van en documentos separados. Tu informe personal: abre un resultado y usa «Imprimir / PDF».</p></div>`);
}

export async function profileView() {
  const map = await data.json('data/experience.json');
  if (!still('#/experiencia')) return;
  const mine = store.get('perfil', { anos: '', marcadas: [], notas: '' });
  render(`<h2>Mi experiencia en lenguaje arquitectónico</h2><p class="muted">Se guarda solo en este navegador. Marca únicamente lo que hayas implementado; no suma puntaje.</p>
    <div class="card"><label>Años de experiencia <input type="number" min="0" max="60" data-anos value="${esc(mine.anos)}"></label>
    ${map.map((m, i) => `<label class="opt"><input type="checkbox" data-exp value="${i}"${mine.marcadas.includes(i) ? ' checked' : ''}><span><b>${esc(m.experiencia)}</b><br>Conceptos relacionados: ${esc(m.conceptos)}<br><span class="muted">${esc(m.condicion)} Repasa: ${esc(m.estudiar)}</span></span></label>`).join('')}
    <h3>Evidencias propias (situación, decisión, resultado)</h3><textarea data-notes>${esc(mine.notas)}</textarea></div>`);
  $('#main').oninput = () => store.set('perfil', {
    anos: $('[data-anos]').value, marcadas: $$('[data-exp]:checked').map(x => Number(x.value)), notas: $('[data-notes]').value
  });
}
