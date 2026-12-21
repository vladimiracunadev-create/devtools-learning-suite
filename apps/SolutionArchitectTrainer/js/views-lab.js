// Laboratorio de arquitectura y ejercicios de modelamiento.
import * as data from './data.js';
import * as store from './store.js';
import { svg, layout, review, TYPES } from './diagram.js';
import { $, $$, render, esc, field, list, options, download } from './ui.js';

const KINDS = [['Cliente web', 'cliente'], ['App móvil', 'cliente'], ['PWA', 'cliente'], ['API Gateway', 'servicio'], ['Proxy inverso', 'servicio'],
  ['Balanceador', 'servicio'], ['Microservicio', 'servicio'], ['Monolito', 'servicio'], ['Base de datos', 'datos'], ['Caché', 'datos'],
  ['Broker de mensajería', 'mensajeria'], ['Data Lake', 'datos'], ['Autenticación', 'seguridad'], ['Clúster Kubernetes', 'servicio'],
  ['Sistema externo', 'externo'], ['Monitoreo', 'servicio'], ['Almacén de objetos', 'datos']];

const blank = () => ({ nombre: 'Propuesta 1', nodos: [], enlaces: [], adr: [] });

export async function architecture() {
  const saved = store.get('propuestas', []);
  let doc = store.get('borrador', blank());
  let selected = null;
  const persist = () => store.set('borrador', doc);
  const markdown = () => [`# ${doc.nombre}`, '', '## Componentes', '',
    ...doc.nodos.map(n => `- **${n.label}** (${n.tipo}, réplicas: ${n.replicas || 1}): ${n.responsabilidad || 'sin documentar'}`), '', '## Conexiones', '',
    ...doc.enlaces.map(e => `- ${name(e.de)} → ${name(e.a)}: ${e.label || 'sin protocolo'}`), '', '## Decisiones (ADR)', '',
    ...doc.adr.flatMap((a, i) => [`### ADR-${i + 1}: ${a.titulo}`, '', `Contexto: ${a.contexto}`, '', `Decisión: ${a.decision}`, '', `Consecuencias: ${a.consecuencias}`, '']),
    '## Observaciones', '', ...review(doc).map(t => `- ${t}`), ''].join('\n');
  const name = id => doc.nodos.find(n => n.id === id)?.label || id;
  const summary = d => `${d.nodos.length} componentes, ${d.enlaces.length} conexiones, ${d.adr.length} ADR, ${review(d).length} observaciones`;

  const draw = () => {
    const sel = doc.nodos.find(n => n.id === selected);
    const nodeOptions = doc.nodos.map(n => [n.id, n.label]);
    render(`<h2>Laboratorio de arquitectura</h2>
      <div class="row noprint"><input data-name value="${esc(doc.nombre)}" aria-label="Nombre de la propuesta">
      <select data-kind aria-label="Tipo de componente">${options(KINDS.map((k, i) => [i, k[0]]), 0)}</select><button data-add>Agregar componente</button>
      <button data-save>Guardar propuesta</button><button data-new>Nueva</button>
      <select data-load aria-label="Cargar propuesta"><option value="">Cargar…</option>${options(saved.map((p, i) => [i, p.nombre]))}</select></div>
      <p class="muted">Arrastra para mover; pulsa un componente para editarlo.</p>
      <div class="scroll" data-canvas style="touch-action:none">${svg(doc, selected)}</div>
      ${sel ? `<div class="card noprint"><h3>Componente</h3><div class="row"><input data-label value="${esc(sel.label)}" maxlength="22" aria-label="Nombre">
        <label>Réplicas <input data-replicas type="number" min="1" max="99" value="${sel.replicas || 1}" style="width:5em"></label><button data-del>Eliminar</button></div>
        <textarea data-resp placeholder="Responsabilidad">${esc(sel.responsabilidad)}</textarea></div>` : ''}
      ${doc.nodos.length > 1 ? `<div class="row noprint"><select data-from aria-label="Origen">${options(nodeOptions, doc.nodos[0].id)}</select> →
        <select data-to aria-label="Destino">${options(nodeOptions, doc.nodos[1].id)}</select><input data-proto placeholder="Protocolo (HTTPS, AMQP…)"><button data-link>Conectar</button></div>` : ''}
      ${doc.enlaces.length ? `<ul class="noprint">${doc.enlaces.map((e, i) => `<li>${esc(name(e.de))} → ${esc(name(e.a))}: ${esc(e.label)} <button data-unlink="${i}">quitar</button></li>`).join('')}</ul>` : ''}
      <div class="card"><h3>Recomendaciones (razonadas, no obligatorias)</h3>${list(review(doc)) || '<p class="muted">Agrega componentes para recibir observaciones.</p>'}</div>
      <div class="card"><h3>Decisiones (ADR)</h3>${doc.adr.map(a => `<p><b>${esc(a.titulo)}</b><br>${esc(a.contexto)}<br>Decisión: ${esc(a.decision)}<br>Consecuencias: ${esc(a.consecuencias)}</p>`).join('')}
        <div class="noprint">${['titulo', 'contexto', 'decision', 'consecuencias'].map(k => `<div class="row"><input data-adr="${k}" placeholder="${k}" style="width:100%"></div>`).join('')}<button data-adradd>Registrar ADR</button></div></div>
      <div class="row noprint"><button data-svg>Exportar SVG</button><button data-md>Exportar Markdown</button><button data-pdf>Exportar PDF (imprimir)</button></div>
      ${saved.length ? `<div class="card noprint"><h3>Comparar alternativas</h3><table><tr><th>Propuesta</th><th>Resumen</th></tr><tr><td>Actual</td><td>${summary(doc)}</td></tr>${saved.map(p => `<tr><td>${esc(p.nombre)}</td><td>${summary(p)}</td></tr>`).join('')}</table></div>` : ''}`);
    bind();
  };

  const bind = () => {
    const on = (s, ev, fn) => { const el = $(s); if (el) el[ev] = fn; };
    on('[data-name]', 'onchange', e => { doc.nombre = e.target.value.trim() || 'Sin nombre'; persist(); });
    on('[data-add]', 'onclick', () => {
      const [label, tipo] = KINDS[Number($('[data-kind]').value)];
      const n = doc.nodos.length;
      selected = 'n' + Date.now();
      doc.nodos.push({ id: selected, label, tipo, x: 20 + (n % 4) * 230, y: 20 + Math.floor(n / 4) * 120, replicas: 1, responsabilidad: '' });
      persist(); draw();
    });
    on('[data-label]', 'onchange', e => { doc.nodos.find(n => n.id === selected).label = e.target.value; persist(); draw(); });
    on('[data-replicas]', 'onchange', e => { doc.nodos.find(n => n.id === selected).replicas = Number(e.target.value) || 1; persist(); draw(); });
    on('[data-resp]', 'onchange', e => { doc.nodos.find(n => n.id === selected).responsabilidad = e.target.value; persist(); draw(); });
    on('[data-del]', 'onclick', () => {
      doc.nodos = doc.nodos.filter(n => n.id !== selected);
      doc.enlaces = doc.enlaces.filter(e => e.de !== selected && e.a !== selected);
      selected = null; persist(); draw();
    });
    on('[data-link]', 'onclick', () => {
      const de = $('[data-from]').value, a = $('[data-to]').value;
      if (de === a) return alert('Origen y destino deben ser distintos.');
      doc.enlaces.push({ de, a, label: $('[data-proto]').value.trim() }); persist(); draw();
    });
    $$('[data-unlink]').forEach(b => b.onclick = () => { doc.enlaces.splice(Number(b.dataset.unlink), 1); persist(); draw(); });
    on('[data-adradd]', 'onclick', () => {
      const adr = Object.fromEntries($$('[data-adr]').map(i => [i.dataset.adr, i.value.trim()]));
      if (!adr.titulo || !adr.decision) return alert('El ADR necesita al menos título y decisión.');
      doc.adr.push(adr); persist(); draw();
    });
    on('[data-save]', 'onclick', () => {
      const i = saved.findIndex(p => p.nombre === doc.nombre);
      const copy = structuredClone(doc);
      if (i >= 0) saved[i] = copy; else saved.push(copy);
      store.set('propuestas', saved); draw();
    });
    on('[data-new]', 'onclick', () => { if (confirm('¿Descartar el borrador actual?')) { doc = blank(); selected = null; persist(); draw(); } });
    on('[data-load]', 'onchange', e => { if (e.target.value !== '') { doc = structuredClone(saved[Number(e.target.value)]); selected = null; persist(); draw(); } });
    on('[data-svg]', 'onclick', () => download('arquitectura.svg', svg(doc), 'image/svg+xml'));
    on('[data-md]', 'onclick', () => download('arquitectura.md', markdown(), 'text/markdown'));
    on('[data-pdf]', 'onclick', () => window.print());
    const canvas = $('[data-canvas]');
    canvas.onpointerdown = e => {
      const g = e.target.closest('[data-node]');
      if (!g) return;
      const node = doc.nodos.find(n => n.id === g.dataset.node);
      const start = { px: e.clientX, py: e.clientY, ...layout(node) };
      const scale = () => { const s = $('svg', canvas); return s.viewBox.baseVal.width / s.getBoundingClientRect().width; };
      const k = scale();
      canvas.setPointerCapture(e.pointerId);
      canvas.onpointermove = m => {
        node.x = Math.max(0, start.x + (m.clientX - start.px) * k);
        node.y = Math.max(0, start.y + (m.clientY - start.py) * k);
        canvas.innerHTML = svg(doc, node.id);
      };
      canvas.onpointerup = () => { canvas.onpointermove = null; selected = node.id; persist(); draw(); };
    };
  };
  draw();
}

export async function modeling() {
  const items = await data.json('data/diagram_exercises.json');
  if (!location.hash.startsWith('#/modelamiento')) return;
  render(`<h2>Laboratorio de modelamiento</h2><p>Construye, interpreta, corrige y compara. Intenta antes de abrir la solución.</p>
    <p class="muted">Tipos de componente en el editor: ${Object.keys(TYPES).join(', ')}. <a href="#/arquitectura">Abrir editor</a></p>
    ${items.map(x => `<div class="card"><h3>${esc(x.titulo)}</h3><p class="muted">${esc(x.notacion)} · ${esc(x.modalidad)}</p><p>${esc(x.consigna)}</p>
      ${x.texto ? `<pre>${esc(x.texto)}</pre>` : ''}${x.diagrama ? `<div class="scroll">${svg(x.diagrama)}</div>` : ''}
      <textarea data-ex="${esc(x.id)}" placeholder="Tu respuesta">${esc(store.get('ej:' + x.id, ''))}</textarea>
      <details><summary>Solución y criterios</summary>${x.solucionTexto ? `<pre>${esc(x.solucionTexto)}</pre>` : ''}${field('Criterios', x.criterios)}</details></div>`).join('')}`);
  $$('[data-ex]').forEach(t => t.oninput = () => store.set('ej:' + t.dataset.ex, t.value));
}
