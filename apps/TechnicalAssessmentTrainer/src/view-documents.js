// Documentos imprimibles (PDF mediante la impresión del navegador) y exportación HTML.

import { LEVELS, QUICK_TYPES, selectQuestions } from './engine.js';
import { areaStats, recommend } from './learning.js';
import { button, date, download, h } from './dom.js';
import { correctAnswerText, explanation } from './question-view.js';
import { activeProfile, areaName, loadAreas, profileAreas, profileQuestions, profiles, state } from './state.js';
import { planSessions, planTable } from './view-dashboard.js';

const COMPUTING = 'fach-computacion-informatica-2935-2936';
const DATA = 'fach-analisis-datos-2948-2949';

const DOCS = {
  'guia-computacion': { title: 'Guía de Computación e Informática', profile: COMPUTING, kind: 'guide' },
  'guia-datos': { title: 'Guía de Análisis de Datos', profile: DATA, kind: 'guide' },
  'guia-prontus': { title: 'Guía de Prontus CMS', areas: ['prontus'], kind: 'guide' },
  'guia-powerbi': { title: 'Guía de Power BI', areas: ['powerbi'], kind: 'guide' },
  'guia-estadistica': { title: 'Guía de estadística y probabilidad', areas: ['estadistica', 'probabilidad'], kind: 'guide' },
  'guia-python': { title: 'Guía de Python, R y Pandas', areas: ['python', 'r', 'pandas'], kind: 'guide' },
  banco: { title: 'Banco de preguntas sin respuestas', kind: 'questions' },
  solucionario: { title: 'Solucionario explicado', kind: 'solutions' },
  simulacion: { title: 'Simulación imprimible de 15 minutos', kind: 'sim' },
  glosario: { title: 'Glosario técnico', kind: 'glossary' },
  diagnostico: { title: 'Informe de diagnóstico', kind: 'report' },
  plan: { title: 'Plan de estudio personalizado', kind: 'plan' },
};

const printable = (q, i) => h('section', {}, h('p', {}, h('strong', {}, `${i + 1}. `), q.stem),
  q.code && h('pre', {}, q.code.text),
  q.options && h('ol', { type: 'a' }, q.options.map((o) => h('li', {}, o.t))),
  q.type === 'numeric' && h('p', {}, 'Respuesta: ______________'),
  q.type === 'order' && h('ul', {}, [...q.items].sort().map((x) => h('li', {}, `___ ${x}`))),
  q.type === 'match' && h('div', {}, h('ul', {}, q.pairs.map(([a]) => h('li', {}, `${a}: ______`))), h('p', {}, `Opciones: ${q.pairs.map((p) => p[1]).sort().join(' / ')}`)));

const grouped = (questions, render) => {
  const areas = [...new Set(questions.map((q) => q.area))];
  return [
    h('nav', { 'aria-label': 'Índice' }, h('ol', {}, areas.map((a) => h('li', {}, button(areaName(a), () => document.getElementById(`s-${a}`).scrollIntoView()))))),
    ...areas.map((a) => h('div', {}, h('h2', { id: `s-${a}` }, areaName(a)), render(questions.filter((q) => q.area === a)))),
  ];
};

async function body(doc) {
  const profile = doc.profile ? profiles({ archived: true }).find((p) => p.id === doc.profile) : activeProfile();
  const areas = doc.areas || profileAreas(profile);
  const questions = doc.areas ? await loadAreas(areas) : await profileQuestions(profile);

  if (doc.kind === 'guide') {
    return [!doc.areas && h('ul', {}, profile.requirements.map((r) => h('li', {}, r))),
      ...grouped(questions, (list) => list.map((q) => h('section', {}, h('h3', {}, `${q.sub}: ${q.comp}`), h('p', {}, q.concept),
        h('p', {}, h('em', {}, 'Error frecuente: '), q.pitfall), q.example && h('p', {}, h('em', {}, 'Ejemplo: '), q.example))))];
  }
  if (doc.kind === 'questions') return grouped(questions, (list) => list.map(printable));
  if (doc.kind === 'solutions') return grouped(questions, (list) => list.map((q) => h('section', {}, h('h3', {}, q.stem), q.code && h('pre', {}, q.code.text), explanation(q))));
  if (doc.kind === 'sim') {
    const picked = selectQuestions(questions, { weights: profile.weights, count: 15, types: QUICK_TYPES }).questions;
    return [h('p', {}, `${profile.role}. 15 preguntas, 15 minutos. Material de práctica, no es una prueba oficial.`),
      ...picked.map(printable),
      h('div', { class: 'card' }, h('h2', {}, 'Pauta (separar antes de responder)'), h('ol', {}, picked.map((q) => h('li', {}, correctAnswerText(q)))))];
  }
  if (doc.kind === 'glossary') {
    return areas.map((a) => h('div', {}, h('h2', {}, areaName(a)),
      h('dl', {}, (state.glossary.get(a) || []).map((g) => [h('dt', {}, h('strong', {}, g.term)), h('dd', {}, g.def)]))));
  }
  if (doc.kind === 'plan') {
    const options = await state.store.get(`plan:${profile.id}`, { preset: '3d', examAt: 0, hoursPerDay: 2 });
    return [h('p', {}, profile.role), ...planTable(await planSessions(profile, options))];
  }
  const mine = state.attempts.filter((a) => a.config.profileId === profile.id);
  const stats = areaStats(questions, state.progress);
  return [h('p', {}, `${profile.role} · ${date(Date.now())}`), h('h2', {}, 'Evaluaciones'),
    h('ul', {}, mine.map((a) => h('li', {}, `${date(a.finishedAt)}: ${a.result.percentage}% (${a.result.correct}/${a.result.total})`))),
    h('h2', {}, 'Áreas'), h('ul', {}, Object.entries(stats).map(([a, s]) => h('li', {}, `${areaName(a)}: ${s.studied}/${s.total} estudiadas, acierto ${s.accuracy ?? '—'}%`))),
    h('h2', {}, 'Recomendaciones'), h('ol', {}, recommend(questions, state.progress, profile.weights).map((r) => h('li', {}, `${areaName(r.area)}. ${r.reason}`))),
    h('p', {}, 'Indicadores de estudio: no certifican competencia profesional.')];
}

export async function documentsView(id) {
  const doc = DOCS[id];
  if (!doc) {
    return h('div', { class: 'card' }, h('h2', {}, 'Documentos'),
      h('p', {}, 'Cada documento se imprime o se guarda como PDF desde el navegador (A4). Los genéricos usan el perfil activo.'),
      h('ul', {}, Object.entries(DOCS).map(([key, d]) => h('li', {}, h('a', { href: `#/doc/${key}` }, d.title)))));
  }
  const content = h('article', { class: 'card doc' }, h('h1', {}, doc.title),
    h('p', {}, 'Material independiente de preparación. Pendiente de revisión humana.'), (await body(doc)).flat().filter(Boolean));
  const exportHtml = () => {
    const clone = content.cloneNode(true);
    clone.querySelectorAll('nav, button').forEach((n) => n.remove());
    const style = 'body{font:11pt system-ui;max-width:190mm;margin:auto}pre{white-space:pre-wrap;border:1px solid #999;padding:8px}section{break-inside:avoid}';
    download(`${id}.html`, `<!doctype html><html lang="es"><meta charset="utf-8"><title>Documento</title><style>${style}</style>${clone.outerHTML}</html>`, 'text/html;charset=utf-8');
  };
  return h('div', {}, h('div', { class: 'row noprint' }, h('a', { class: 'btn', href: '#/doc' }, '← Documentos'),
    button('Imprimir / guardar PDF', () => window.print(), { class: 'primary' }), button('Descargar HTML', exportHtml)), content);
}

export const DOCUMENT_COUNT = Object.keys(DOCS).length;
export const levelNames = LEVELS;
