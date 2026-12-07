// Estado de la aplicación y carga diferida del banco por áreas.

import { normalizeQuestion } from './engine.js';
import { review } from './learning.js';
import { loadPythonEval } from './python-eval.js';
import { notify } from './dom.js';
import { openStore } from './store.js';
import { validateBank } from './validation.js';

export const state = {
  store: null,
  catalog: null,
  index: null,
  progress: {},
  attempts: [],
  favorites: new Set(),
  flagged: new Set(),
  customProfiles: [],
  banks: [],
  settings: { profileId: 'fach-computacion-informatica-2935-2936', theme: 'dark', pythonEval: false },
  cache: new Map(),
  sources: new Map(),
  glossary: new Map(),
};

const getJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No se pudo leer ${url} (HTTP ${response.status})`);
  return response.json();
};

export async function init() {
  state.store = await openStore(notify);
  [state.catalog, state.index] = await Promise.all([getJson('data/profiles.json'), getJson('data/questions/index.json')]);
  const { store } = state;
  state.progress = await store.get('progress', {});
  state.attempts = await store.get('attempts', []);
  state.favorites = new Set(await store.get('favorites', []));
  state.flagged = new Set(await store.get('flagged', []));
  state.customProfiles = await store.get('profiles', []);
  state.banks = await store.get('banks', []);
  Object.assign(state.settings, await store.get('settings', {}));
}

export const saveSettings = () => state.store.set('settings', state.settings);
export const areaName = (id) => state.catalog.areas[id] || id;

export function profiles({ archived = false } = {}) {
  const custom = new Map(state.customProfiles.map((p) => [p.id, p]));
  const builtin = state.catalog.profiles.map((p) => custom.get(p.id) || p);
  const own = state.customProfiles.filter((p) => !state.catalog.profiles.some((b) => b.id === p.id));
  return [...builtin, ...own].filter((p) => archived || !p.archived);
}

export const activeProfile = () => profiles().find((p) => p.id === state.settings.profileId) || profiles()[0];

export async function loadArea(area) {
  if (!state.cache.has(area)) {
    const banks = [];
    if (state.index.areas[area]) banks.push(await getJson(`data/questions/${area}.json`));
    banks.push(...state.banks.filter((b) => b.area === area));
    const questions = [];
    for (const bank of banks) {
      for (const s of bank.sources || []) state.sources.set(s.id, s);
      if (bank.glossary?.length) state.glossary.set(area, [...(state.glossary.get(area) || []), ...bank.glossary]);
      for (const q of bank.questions) questions.push(normalizeQuestion(q, area));
    }
    state.cache.set(area, questions);
  }
  return state.cache.get(area);
}

export async function loadAreas(areas) {
  return (await Promise.all(areas.map(loadArea))).flat();
}

export const profileAreas = (profile) => Object.keys(profile.weights).filter((a) => profile.weights[a] > 0);

/** Banco del perfil; `external` agrega PythonEval3000 bajo demanda sin tocar el banco propio. */
export async function profileQuestions(profile, { external = false } = {}) {
  const own = await loadAreas(profileAreas(profile));
  if (!external) return own;
  if (!state.pythonEval) state.pythonEval = await loadPythonEval(own);
  if (!state.pythonEval.ok) {
    notify(`PythonEval3000 no está disponible (${state.pythonEval.error}). Se usa solo el banco propio.`);
    state.pythonEval = null;
    return own;
  }
  const areas = new Set(profileAreas(profile));
  return [...own, ...state.pythonEval.questions.filter((q) => areas.has(q.area))];
}

export async function questionsById(ids) {
  const areas = new Set([...Object.keys(state.index.areas), ...state.banks.map((b) => b.area)]);
  if (ids.some((id) => id.startsWith('pe3000-'))) {
    state.pythonEval ||= await loadPythonEval([]);
  }
  const needed = [...areas].filter((a) => ids.some((id) => id.startsWith(`${a}-`)));
  let pool = await loadAreas(needed);
  if (ids.some((id) => !pool.some((q) => q.id === id))) pool = await loadAreas([...areas]);
  const map = new Map([...pool, ...(state.pythonEval?.questions || [])].map((q) => [q.id, q]));
  return ids.map((id) => map.get(id)).filter(Boolean);
}

export async function recordAnswer(id, correct, options) {
  state.progress[id] = review(state.progress[id], correct, options);
  await state.store.set('progress', state.progress);
}

export async function toggle(setName, id) {
  const set = state[setName];
  if (set.has(id)) set.delete(id);
  else set.add(id);
  await state.store.set(setName, [...set]);
}

export async function saveProfile(profile) {
  state.customProfiles = [...state.customProfiles.filter((p) => p.id !== profile.id), profile];
  await state.store.set('profiles', state.customProfiles);
}

export async function importBank(bank) {
  const existing = new Set();
  for (const q of await loadAreas(Object.keys(state.index.areas))) existing.add(q.id);
  for (const b of state.banks) for (const q of b.questions) existing.add(q.id);
  const errors = validateBank(bank, existing);
  if (errors.length) throw new Error(errors.slice(0, 5).join('; '));
  state.banks.push(bank);
  await state.store.set('banks', state.banks);
  state.cache.delete(bank.area);
}
