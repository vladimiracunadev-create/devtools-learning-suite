import { esc } from './diagram.js';
export { esc };

export const $ = (s, root = document) => root.querySelector(s);
export const $$ = (s, root = document) => [...root.querySelectorAll(s)];

export function render(html) {
  const main = $('#main');
  main.innerHTML = html;
  return main;
}

export const list = items => items && items.length ? `<ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
export const field = (title, value) => Array.isArray(value)
  ? (value.length ? `<h3>${esc(title)}</h3>${list(value)}` : '')
  : (value ? `<h3>${esc(title)}</h3><p>${esc(value)}</p>` : '');
export const options = (pairs, selected) => pairs.map(([v, t]) =>
  `<option value="${esc(v)}"${String(v) === String(selected) ? ' selected' : ''}>${esc(t)}</option>`).join('');
export const bar = p => `<div class="bar"><i style="width:${Math.max(0, Math.min(100, p || 0))}%"></i></div>`;

export function download(name, content, type = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: type + ';charset=utf-8' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// Lista paginada con buscador y filtros.
export function browser(container, { items, filters = [], search, row, size = 20 }) {
  let page = 0;
  const state = {};
  container.innerHTML = `<div class="row noprint"><input type="search" data-q placeholder="Buscar…" aria-label="Buscar">` +
    filters.map((f, i) => `<select data-f="${i}" aria-label="${esc(f.label)}"><option value="">${esc(f.label)}: todos</option>${options(f.values)}</select>`).join('') +
    `</div><p class="muted" data-count></p><div data-list></div><div class="row noprint"><button data-prev>Anterior</button><span data-page></span><button data-next>Siguiente</button></div>`;
  const draw = () => {
    const q = (state.q || '').toLowerCase();
    const found = items.filter(it => (!q || search(it).toLowerCase().includes(q)) &&
      filters.every((f, i) => !state[i] || f.test(it, state[i])));
    const pages = Math.max(1, Math.ceil(found.length / size));
    page = Math.min(page, pages - 1);
    $('[data-count]', container).textContent = `${found.length} elementos`;
    $('[data-list]', container).innerHTML = found.slice(page * size, (page + 1) * size).map(row).join('');
    $('[data-page]', container).textContent = `Página ${page + 1} de ${pages}`;
    $('[data-prev]', container).disabled = page === 0;
    $('[data-next]', container).disabled = page >= pages - 1;
  };
  $('[data-q]', container).oninput = e => { state.q = e.target.value; page = 0; draw(); };
  $$('[data-f]', container).forEach(s => s.onchange = () => { state[s.dataset.f] = s.value; page = 0; draw(); });
  $('[data-prev]', container).onclick = () => { page--; draw(); };
  $('[data-next]', container).onclick = () => { page++; draw(); };
  draw();
}
