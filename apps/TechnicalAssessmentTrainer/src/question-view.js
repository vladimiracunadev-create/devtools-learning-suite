// Presentación de preguntas, controles de respuesta y retroalimentación.

import { LEVELS, TYPES } from './engine.js';
import { button, h, select } from './dom.js';
import { areaName, state } from './state.js';
import { EVIDENCE, REVIEW, VERIFIED, isSafeUrl } from './validation.js';

export function questionHeader(q) {
  return h('div', {},
    h('p', {},
      h('span', { class: 'pill' }, areaName(q.area)), h('span', { class: 'pill' }, q.sub),
      h('span', { class: 'pill' }, LEVELS[q.level]), h('span', { class: 'pill' }, TYPES[q.type]),
      q.external && h('span', { class: 'pill' }, `Externa: ${q.external}`)),
    h('p', { class: 'stem' }, q.stem),
    q.code && h('pre', { 'aria-label': `Código ${q.code.lang}` }, h('code', {}, q.code.text)));
}

const defaultOrder = (q) => (q.options ? q.options.map((o) => o.id) : (q.items || q.pairs || []).map((_, i) => i));

/** Controles de respuesta. `onChange(respuesta)` recibe siempre identificadores, nunca posiciones visuales. */
export function answerInput(q, { order = defaultOrder(q), value, onChange, locked = false }) {
  const name = `ans-${q.id}`;
  if (q.options) {
    const multi = q.type === 'multi';
    const chosen = new Set(value === undefined ? [] : [value].flat());
    return h('fieldset', {}, h('legend', {}, multi ? 'Marca todas las correctas' : 'Elige una alternativa'),
      order.map((id) => {
        const option = q.options.find((o) => o.id === id);
        const input = h('input', {
          type: multi ? 'checkbox' : 'radio', name, checked: chosen.has(id), disabled: locked,
          onchange: (e) => {
            if (!multi) return onChange(id);
            if (e.target.checked) chosen.add(id);
            else chosen.delete(id);
            return onChange([...chosen]);
          },
        });
        return h('label', { class: 'option' }, input, h('span', {}, option.t));
      }));
  }
  if (q.type === 'numeric') {
    return h('label', {}, 'Respuesta numérica', h('input', {
      type: 'text', inputmode: 'decimal', value: value ?? '', disabled: locked, oninput: (e) => onChange(e.target.value),
    }));
  }
  if (q.type === 'order') {
    const current = Array.isArray(value) ? [...value] : [...order];
    const list = h('ol', {});
    const draw = () => list.replaceChildren(...current.map((id, pos) => {
      const move = (delta) => {
        [current[pos], current[pos + delta]] = [current[pos + delta], current[pos]];
        draw();
        onChange([...current]);
      };
      return h('li', {}, h('span', {}, `${q.items[id]} `),
        button('↑', () => move(-1), { disabled: locked || pos === 0, 'aria-label': 'Subir' }),
        button('↓', () => move(1), { disabled: locked || pos === current.length - 1, 'aria-label': 'Bajar' }));
    }));
    draw();
    return h('div', {}, h('p', {}, 'Ordena los pasos'), list,
      !Array.isArray(value) && button('Confirmar este orden', () => onChange([...current]), { disabled: locked }));
  }
  if (q.type === 'match') {
    const current = { ...(value || {}) };
    return h('div', {}, q.pairs.map(([left], i) => h('p', {}, h('label', {}, left, select(
      [['', 'Selecciona…'], ...order.map((j) => [j, q.pairs[j][1]])], current[i] ?? '',
      (v) => {
        current[i] = v;
        onChange({ ...current });
      }, { disabled: locked },
    )))));
  }
  return h('label', {}, 'Tu respuesta (la evalúas tú con la rúbrica)',
    h('textarea', { disabled: locked, oninput: (e) => onChange(e.target.value) }, value || ''));
}

export function correctAnswerText(q) {
  if (q.options) return q.options.filter((o) => o.ok).map((o) => o.t).join(' · ');
  if (q.type === 'numeric') return `${q.answer}${q.tol ? ` (±${q.tol})` : ''}`;
  if (q.type === 'order') return q.items.map((item, i) => `${i + 1}. ${item}`).join('  ');
  if (q.type === 'match') return q.pairs.map(([a, b]) => `${a} → ${b}`).join(' · ');
  return q.model;
}

export function sourceLinks(q) {
  const refs = (q.refs || []).map((id) => state.sources.get(id)).filter((s) => s && isSafeUrl(s.url));
  return refs.length > 0 && h('p', {}, 'Fuentes: ', refs.map((s) => [
    h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), ' ']));
}

export function explanation(q) {
  return h('div', {},
    h('p', {}, h('strong', {}, 'Respuesta correcta: '), correctAnswerText(q)),
    q.options?.some((o) => o.why) && h('ul', {}, q.options.map((o) => h('li', {},
      h('strong', { class: o.ok ? 'good' : 'bad' }, o.ok ? 'Correcta. ' : 'Incorrecta. '), `${o.t} — ${o.why}`))),
    q.why && h('p', {}, q.why),
    q.rubric && h('ul', {}, q.rubric.map((r) => h('li', {}, r))),
    q.concept && h('p', {}, h('strong', {}, 'Concepto: '), q.concept),
    q.pitfall && h('p', {}, h('strong', {}, 'Error frecuente: '), q.pitfall),
    q.example && h('p', {}, h('strong', {}, 'Ejemplo: '), q.example),
    sourceLinks(q),
    h('p', { class: 'muted' }, q.external
      ? `Procedencia: ${q.external} (id ${q.originId}), sin explicaciones por alternativa.`
      : `${EVIDENCE[q.evidence]}. ${VERIFIED[q.verified]}.${q.review ? ` Segunda lectura a ciegas: ${REVIEW[q.review]}.` : ''} Pendiente de revisión humana.`));
}
