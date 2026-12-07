// Modo estudio (retroalimentación inmediata, fichas, tarjetas) y explorador del banco.

import { LEVELS, TYPES, gradeCredit, isAnswered, presentationOrder } from './engine.js';
import { normalizeText, priorityOf } from './learning.js';
import { button, checkbox, download, field, h, select } from './dom.js';
import { answerInput, correctAnswerText, explanation, questionHeader, sourceLinks } from './question-view.js';
import { activeProfile, areaName, profileAreas, profileQuestions, recordAnswer, state, toggle } from './state.js';
import { toCsv } from './validation.js';

const marks = (q) => h('div', { class: 'row' },
  checkbox('Favorita', state.favorites.has(q.id), () => toggle('favorites', q.id)),
  checkbox('Necesito reforzar', state.flagged.has(q.id), () => toggle('flagged', q.id)));

export async function studyView(filter) {
  const profile = activeProfile();
  const all = await profileQuestions(profile, { external: state.settings.pythonEval });
  let area = filter && filter !== 'errores' ? filter : '';
  let mode = 'practice';
  let onlyErrors = filter === 'errores';
  const body = h('div', {});
  let queue = [];

  const rebuild = () => {
    queue = all.filter((q) => (!area || q.area === area) && (!onlyErrors || state.progress[q.id]?.lastCorrect === false))
      .map((q) => ({ q, p: priorityOf(state.progress[q.id], { flagged: state.flagged.has(q.id) }), r: Math.random() }))
      .sort((a, b) => b.p - a.p || a.r - b.r)
      .map((x) => x.q);
    draw();
  };

  const advance = () => {
    queue.shift();
    draw();
  };

  const sheets = () => {
    const groups = new Map();
    for (const q of queue.filter((x) => !x.external)) {
      const key = `${areaName(q.area)} — ${q.sub}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(q);
    }
    const glossary = (area ? [area] : profileAreas(profile)).flatMap((a) => state.glossary.get(a) || []);
    return [
      ...[...groups].sort((a, b) => a[0].localeCompare(b[0])).map(([title, list]) => h('details', { class: 'card' },
        h('summary', {}, `${title} (${list.length})`),
        list.map((q) => h('section', {}, h('h3', {}, q.comp), h('p', {}, q.concept),
          h('p', {}, h('strong', {}, 'Error frecuente: '), q.pitfall),
          q.example && h('p', {}, h('strong', {}, 'Ejemplo: '), q.example),
          h('details', {}, h('summary', {}, `Compruébalo: ${q.stem}`), q.code && h('pre', {}, q.code.text), h('p', {}, correctAnswerText(q))),
          sourceLinks(q))))),
      glossary.length > 0 && h('details', { class: 'card' }, h('summary', {}, `Glosario (${glossary.length})`),
        h('dl', {}, glossary.map((g) => [h('dt', {}, h('strong', {}, g.term)), h('dd', {}, g.def)]))),
    ];
  };

  const draw = () => {
    if (mode === 'sheets') return body.replaceChildren(...sheets().filter(Boolean));
    const q = queue[0];
    if (!q) {
      return body.replaceChildren(h('p', { class: 'card' }, onlyErrors ? 'No tienes errores pendientes con este filtro.' : 'Terminaste esta tanda.'));
    }
    const feedback = h('div', { 'aria-live': 'polite' });
    if (mode === 'cards') {
      const rate = async (ok) => {
        await recordAnswer(q.id, ok);
        advance();
      };
      return body.replaceChildren(h('div', { class: 'card' }, questionHeader(q), feedback,
        h('div', { class: 'row' }, button('Mostrar respuesta', () => feedback.replaceChildren(explanation(q),
          h('div', { class: 'row' }, button('La sabía', () => rate(true), { class: 'primary' }), button('No la sabía', () => rate(false)))), { class: 'primary' }),
        button('Saltar', advance)), marks(q), h('p', { class: 'muted' }, `${queue.length} en la tanda`)));
    }
    const order = presentationOrder(q, Math.random);
    let response;
    let confidence;
    let checked = false;
    const check = async () => {
      if (checked || (q.type !== 'open' && !isAnswered(q, response))) return;
      checked = true;
      const credit = gradeCredit(q, response);
      if (credit === null) {
        feedback.replaceChildren(explanation(q), h('div', { class: 'row' },
          button('Cumplí la rúbrica', () => recordAnswer(q.id, true).then(advance)), button('Me faltó', () => recordAnswer(q.id, false).then(advance))));
        return;
      }
      await recordAnswer(q.id, credit === 1, { confidence });
      feedback.replaceChildren(h('p', { class: credit === 1 ? 'good' : 'bad' }, h('strong', {}, credit === 1 ? 'Correcto' : 'Incorrecto')), explanation(q));
    };
    return body.replaceChildren(h('div', { class: 'card' }, questionHeader(q),
      answerInput(q, { order, onChange: (v) => { response = v; } }),
      h('div', { class: 'row' }, button('Comprobar', check, { class: 'primary' }), button('Siguiente', advance),
        field('Mi confianza', select([['', '—'], ['low', 'Baja'], ['mid', 'Media'], ['high', 'Alta']], '', (v) => { confidence = v; }))),
      feedback, marks(q), h('p', { class: 'muted' }, `${queue.length} en la tanda`)));
  };

  const root = h('div', {},
    h('div', { class: 'card' }, h('h2', {}, `Estudiar — ${profile.role}`),
      h('div', { class: 'row' },
        field('Área', select([['', 'Todas las del perfil'], ...profileAreas(profile).map((a) => [a, areaName(a)])], area, (v) => { area = v; rebuild(); })),
        field('Formato', select([['practice', 'Práctica con retroalimentación'], ['cards', 'Tarjetas de memorización'], ['sheets', 'Fichas y glosario']], mode, (v) => { mode = v; rebuild(); })),
        checkbox('Solo mis errores', onlyErrors, (v) => { onlyErrors = v; rebuild(); }),
        checkbox('Sumar PythonEval3000', state.settings.pythonEval, async (v) => {
          state.settings.pythonEval = v;
          await state.store.set('settings', state.settings);
          window.dispatchEvent(new HashChangeEvent('hashchange'));
        })),
      h('p', { class: 'muted' }, 'Primero aparecen errores, repasos vencidos y lo no visto (cajas de Leitner: 1, 3, 7, 14 y 30 días).')),
    body);
  rebuild();
  return root;
}

export async function explorerView() {
  const profile = activeProfile();
  const all = await profileQuestions(profile, { external: state.settings.pythonEval });
  const index = new Map(all.map((q) => [q.id, normalizeText(`${q.stem} ${q.sub} ${q.comp} ${q.code?.text || ''} ${(q.tags || []).join(' ')}`)]));
  const f = { text: '', area: '', level: '', type: '', status: '', comp: '', sort: 'area', page: 0, size: 20, answers: false };
  const results = h('div', {});
  let current = [];

  const matches = (q) => {
    const p = state.progress[q.id];
    if (f.area && q.area !== f.area) return false;
    if (f.level && q.level !== Number(f.level)) return false;
    if (f.type && q.type !== f.type) return false;
    if (f.comp && !normalizeText(q.comp).includes(normalizeText(f.comp))) return false;
    if (f.status === 'wrong' && p?.lastCorrect !== false) return false;
    if (f.status === 'unseen' && p?.seen) return false;
    if (f.status === 'fav' && !state.favorites.has(q.id)) return false;
    if (['exec', 'doc', 'razonado'].includes(f.status) && q.verified !== f.status) return false;
    return !f.text || normalizeText(f.text).split(/\s+/).every((w) => index.get(q.id).includes(w));
  };

  const draw = () => {
    current = all.filter(matches).sort((a, b) => (f.sort === 'level' ? a.level - b.level : a.area.localeCompare(b.area)) || a.id.localeCompare(b.id));
    const pages = Math.max(1, Math.ceil(current.length / f.size));
    f.page = Math.min(f.page, pages - 1);
    const pager = () => h('div', { class: 'row' },
      button('← Anterior', () => { f.page -= 1; draw(); }, { disabled: f.page === 0 }),
      h('span', {}, `Página ${f.page + 1} de ${pages} · ${current.length} preguntas`),
      button('Siguiente →', () => { f.page += 1; draw(); }, { disabled: f.page >= pages - 1 }));
    results.replaceChildren(pager(), ...current.slice(f.page * f.size, (f.page + 1) * f.size).map((q) => h('article', { class: 'card' },
      questionHeader(q),
      q.options && h('ul', {}, q.options.map((o) => h('li', {}, o.t))),
      h('details', { open: f.answers }, h('summary', {}, 'Respuesta y explicación'), explanation(q)),
      q.code && button('Copiar código', () => navigator.clipboard?.writeText(q.code.text)),
      marks(q))), pager());
  };
  const set = (key) => (value) => {
    f[key] = value;
    f.page = 0;
    draw();
  };
  const exportRows = () => [['id', 'area', 'subcategoria', 'nivel', 'tipo', 'enunciado', 'respuesta'],
    ...current.map((q) => [q.id, areaName(q.area), q.sub, LEVELS[q.level], TYPES[q.type], q.stem, correctAnswerText(q)])];

  const root = h('div', {},
    h('div', { class: 'card' }, h('h2', {}, 'Explorador'),
      h('div', { class: 'row' },
        field('Buscar', h('input', { type: 'search', oninput: (e) => set('text')(e.target.value) })),
        field('Área', select([['', 'Todas'], ...profileAreas(profile).map((a) => [a, areaName(a)])], '', set('area'))),
        field('Competencia', h('input', { type: 'search', oninput: (e) => set('comp')(e.target.value) })),
        field('Dificultad', select([['', 'Todas'], ...Object.entries(LEVELS)], '', set('level'))),
        field('Tipo', select([['', 'Todos'], ...Object.entries(TYPES)], '', set('type'))),
        field('Estado', select([['', 'Cualquiera'], ['wrong', 'Respondidas mal'], ['unseen', 'No estudiadas'], ['fav', 'Favoritas'],
          ['exec', 'Verificación: ejecutada'], ['doc', 'Verificación: contrastada'], ['razonado', 'Verificación: razonada']], '', set('status'))),
        field('Orden', select([['area', 'Área'], ['level', 'Dificultad']], 'area', set('sort')))),
      h('div', { class: 'row' }, checkbox('Mostrar respuestas', false, set('answers')),
        button('Exportar filtradas (JSON)', () => download('preguntas.json', JSON.stringify(current, null, 2), 'application/json')),
        button('Exportar filtradas (CSV)', () => download('preguntas.csv', toCsv(exportRows()), 'text/csv;charset=utf-8')))),
    results);
  draw();
  return root;
}
