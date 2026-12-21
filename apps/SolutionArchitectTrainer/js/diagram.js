// Diagramas SVG a partir de {nodos, enlaces}. Compartido por casos, GSBPM y laboratorios.
export const TYPES = {
  cliente: '#60a5fa', servicio: '#a78bfa', datos: '#34d399', mensajeria: '#fbbf24',
  externo: '#94a3b8', seguridad: '#f87171', proceso: '#38bdf8'
};

export const esc = v => String(v ?? '').replace(/[&<>"']/g,
  m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

const W = 160, H = 56;

export const layout = n => ({ x: n.x ?? 20 + (n.col || 0) * 230, y: n.y ?? 20 + (n.fila || 0) * 120 });

// Punto del borde del rectángulo en dirección al otro nodo.
function edge(a, b) {
  const cx = a.x + W / 2, cy = a.y + H / 2, dx = b.x - a.x, dy = b.y - a.y;
  if (!dx && !dy) return [cx, cy];
  const k = Math.min(dx ? (W / 2) / Math.abs(dx) : Infinity, dy ? (H / 2) / Math.abs(dy) : Infinity);
  return [cx + dx * k, cy + dy * k];
}

export function svg(diagram, selected = null) {
  const nodes = diagram.nodos || [];
  const pos = new Map(nodes.map(n => [n.id, layout(n)]));
  const width = Math.max(420, ...[...pos.values()].map(p => p.x + W + 20));
  const height = Math.max(160, ...[...pos.values()].map(p => p.y + H + 20));
  const links = (diagram.enlaces || []).filter(e => pos.has(e.de) && pos.has(e.a)).map(e => {
    const [x1, y1] = edge(pos.get(e.de), pos.get(e.a));
    const [x2, y2] = edge(pos.get(e.a), pos.get(e.de));
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#94a3b8" stroke-width="1.5" marker-end="url(#arrow)"/>` +
      `<text x="${(x1 + x2) / 2}" y="${(y1 + y2) / 2 - 4}" fill="#cbd5e1" font-size="11" text-anchor="middle" paint-order="stroke" stroke="#0f172a" stroke-width="4">${esc(e.label)}</text>`;
  }).join('');
  const boxes = nodes.map(n => {
    const p = pos.get(n.id);
    return `<g data-node="${esc(n.id)}"><rect x="${p.x}" y="${p.y}" width="${W}" height="${H}" rx="8" fill="#1e293b" stroke="${TYPES[n.tipo] || '#94a3b8'}" stroke-width="${n.id === selected ? 4 : 2}"/>` +
      `<text x="${p.x + W / 2}" y="${p.y + 24}" fill="#f8fafc" font-size="13" text-anchor="middle">${esc(n.label)}</text>` +
      `<text x="${p.x + W / 2}" y="${p.y + 42}" fill="#94a3b8" font-size="10" text-anchor="middle">${esc(n.tipo)}${n.replicas > 1 ? ' ×' + esc(n.replicas) : ''}</text></g>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-label="${esc(diagram.titulo || 'Diagrama')}" font-family="sans-serif">` +
    `<defs><marker id="arrow" viewBox="0 0 10 10" refX="10" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#94a3b8"/></marker></defs>` +
    `<rect width="${width}" height="${height}" fill="#0f172a"/>${links}${boxes}</svg>`;
}

// Recomendaciones razonadas sobre una propuesta; no son reglas absolutas.
export function review(diagram) {
  const nodes = diagram.nodos || [], links = diagram.enlaces || [], out = [];
  const byId = new Map(nodes.map(n => [n.id, n]));
  const adj = new Map(nodes.map(n => [n.id, new Set()]));
  for (const e of links) if (adj.has(e.de) && adj.has(e.a)) { adj.get(e.de).add(e.a); adj.get(e.a).add(e.de); }
  const components = skip => {
    const seen = new Set(skip ? [skip] : []);
    let n = 0;
    for (const id of adj.keys()) {
      if (seen.has(id)) continue;
      n++;
      const stack = [id];
      while (stack.length) {
        const cur = stack.pop();
        if (seen.has(cur)) continue;
        seen.add(cur);
        stack.push(...adj.get(cur));
      }
    }
    return n;
  };
  const base = components(null);
  for (const n of nodes) {
    if (n.tipo === 'cliente' || n.tipo === 'externo' || n.replicas > 1) continue;
    if (components(n.id) > base) out.push(`«${n.label}» parece un punto único de fallo: tiene una sola réplica y al quitarlo el diagrama se desconecta. Evalúa redundancia según el RTO y el costo.`);
  }
  for (const n of nodes) {
    if (!adj.get(n.id).size) out.push(`«${n.label}» no tiene conexiones: documenta su relación o elimínalo.`);
    if (!(n.responsabilidad || '').trim()) out.push(`«${n.label}» no tiene responsabilidad documentada.`);
    const users = links.filter(e => e.a === n.id && byId.get(e.de)?.tipo === 'servicio');
    if (n.tipo === 'datos' && users.length > 1) out.push(`${users.length} servicios dependen de «${n.label}»: revisa propiedad del dato y acoplamiento (puede ser válido en un monolito modular).`);
    const inbound = links.filter(e => e.a === n.id).length;
    if (inbound >= 4) out.push(`«${n.label}» concentra ${inbound} dependencias entrantes: analiza capacidad y radio de impacto.`);
  }
  for (const e of links) {
    if (!(e.label || '').trim()) out.push(`La conexión ${byId.get(e.de)?.label} → ${byId.get(e.a)?.label} no identifica protocolo.`);
    if (byId.get(e.de)?.tipo === 'cliente' && byId.get(e.a)?.tipo === 'datos') out.push(`«${byId.get(e.de).label}» accede directo a datos: normalmente conviene una capa que aplique autorización y validación.`);
  }
  if (nodes.length > 2 && !nodes.some(n => n.tipo === 'seguridad')) out.push('No hay componente de autenticación o seguridad explícito.');
  if (nodes.length > 2 && !nodes.some(n => /monitor|observ|log|telemetr/i.test(n.label))) out.push('No hay componente de monitoreo u observabilidad.');
  return out;
}
