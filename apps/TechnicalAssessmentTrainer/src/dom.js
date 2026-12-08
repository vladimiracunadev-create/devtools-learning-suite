// Utilidades de interfaz. Todo el contenido se inserta como texto: nunca se usa innerHTML.

export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key === 'class') el.className = value;
    else if (['value', 'checked', 'selected', 'disabled'].includes(key)) el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}

export function svg(tag, attrs = {}, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
  el.append(...children.flat().filter((c) => c !== null && c !== undefined));
  return el;
}

export const button = (label, onclick, props = {}) => h('button', { type: 'button', onclick, ...props }, label);

export function select(entries, value, onchange, props = {}) {
  return h('select', { onchange: (e) => onchange?.(e.target.value), ...props },
    entries.map(([v, label]) => h('option', { value: v, selected: String(v) === String(value) }, label)));
}

export const field = (label, control) => h('label', {}, label, control);

export function checkbox(label, checked, onchange) {
  const input = h('input', { type: 'checkbox', checked, onchange: (e) => onchange?.(e.target.checked) });
  return h('label', { class: 'check' }, input, label);
}

export const table = (headers, rows, caption) => h('div', { class: 'scroll' }, h('table', {},
  caption && h('caption', { class: 'sr-only' }, caption),
  h('thead', {}, h('tr', {}, headers.map((x) => h('th', { scope: 'col' }, x)))),
  h('tbody', {}, rows.map((r) => h('tr', {}, r.map((c) => (c instanceof HTMLTableCellElement ? c : h('td', {}, c))))))));

export function download(name, content, type) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = h('a', { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const clock = (ms) => {
  const s = Math.ceil(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

export const date = (ms) => new Date(ms).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' });

export function notify(message) {
  const box = document.getElementById('notice');
  box.textContent = message || '';
  box.hidden = !message;
}
