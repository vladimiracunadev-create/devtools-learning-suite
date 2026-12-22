// Carga diferida de contenidos versionados.
const cache = new Map();

export function json(path) {
  if (!cache.has(path)) {
    cache.set(path, fetch(path, { cache: 'no-cache' }).then(r => {
      if (!r.ok) throw new Error(`No se pudo cargar ${path} (${r.status})`);
      return r.json();
    }).catch(e => { cache.delete(path); throw e; }));
  }
  return cache.get(path);
}

export async function text(path) {
  const r = await fetch(path, { cache: 'no-cache' });
  if (!r.ok) throw new Error(`No se pudo cargar ${path} (${r.status})`);
  return r.text();
}

export const index = () => json('data/index.json');
export const profile = () => json('data/profile.json');

async function group(key) {
  const idx = await index();
  return (await Promise.all(idx[key].map(json))).flat();
}

export const questions = () => group('questions');
export const glossary = () => group('glossary');
export const cases = () => group('cases');
export const lessons = () => group('lessons');

export async function questionsOfAreas(areas) {
  const idx = await index();
  const files = idx.questions.filter(f => areas.some(a => f.includes(`/${a}.`)));
  return (await Promise.all(files.map(json))).flat();
}
