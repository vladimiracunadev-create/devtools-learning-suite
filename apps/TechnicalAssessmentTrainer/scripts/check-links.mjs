// Comprueba que las URL citadas respondan. Requiere red; no forma parte de la CI.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const urls = new Set();
for (const file of readdirSync(new URL('data/questions/', root)).filter((f) => f !== 'index.json')) {
  const bank = JSON.parse(readFileSync(new URL(`data/questions/${file}`, root), 'utf8'));
  for (const s of bank.sources || []) urls.add(s.url);
}
const queue = [...urls].sort();
const failed = [];
await Promise.all(Array.from({ length: 8 }, async () => {
  for (let url = queue.pop(); url; url = queue.pop()) {
    try {
      const res = await fetch(url, { signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'link-check' } });
      if (!res.ok) failed.push([res.status, url]);
      await res.body?.cancel();
    } catch (error) {
      failed.push([error.name, url]);
    }
  }
}));
failed.sort((a, b) => a[1].localeCompare(b[1]));
const missing = failed.filter(([s]) => s === 404 || s === 410);
const lines = [`# Comprobación de enlaces (generado)`, '', `Fecha: ${new Date().toISOString().slice(0, 10)}. URL únicas: ${urls.size}. Respondieron bien: ${urls.size - failed.length}.`, '',
  'Un 403 o un fallo de red suele indicar bloqueo a clientes automáticos y exige revisión manual. Que una URL responda no significa que respalde la pregunta.', '',
  '| Estado | URL |', '| :--- | :--- |', ...failed.map(([s, u]) => `| ${s} | <${u}> |`)];
writeFileSync(new URL('docs/ENLACES.md', root), `${lines.join('\n')}\n`);
console.log(`URL: ${urls.size}, con problemas: ${failed.length}, inexistentes: ${missing.length}`);
for (const [s, u] of failed) console.log(s, u);
