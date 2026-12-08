// Convocatorias locales, importación de bancos y respaldo.

import { detectAreas } from './learning.js';
import { button, checkbox, date, download, field, h, notify } from './dom.js';
import { areaName, importBank, profileAreas, profileQuestions, profiles, saveProfile, state } from './state.js';
import { BACKUP_VERSION, MAX_IMPORT_BYTES, migrateBackup, validateProfile } from './validation.js';

const reload = () => window.dispatchEvent(new HashChangeEvent('hashchange'));

async function readJson(file) {
  if (file.size > MAX_IMPORT_BYTES) throw new Error('El archivo supera 3 MB.');
  return JSON.parse(await file.text());
}

const filePicker = (label, handler) => field(label, h('input', {
  type: 'file', accept: '.json,application/json',
  onchange: async (e) => {
    try {
      await handler(await readJson(e.target.files[0]));
      reload();
    } catch (error) {
      notify(`No se importó: ${error.message}`);
    }
  },
}));

function profileForm(profile, done) {
  const draft = structuredClone(profile);
  draft.weights ||= {};
  const text = (label, key, type = 'text') => field(label, h('input', { type, value: draft[key] || '', oninput: (e) => { draft[key] = e.target.value; } }));
  const lines = (label, key) => field(label, h('textarea', { oninput: (e) => { draft[key] = e.target.value.split('\n').map((x) => x.trim()).filter(Boolean); } }, (draft[key] || []).join('\n')));
  const weightInputs = Object.fromEntries(Object.keys(state.catalog.areas).map((a) => [a, h('input', {
    type: 'number', min: 0, max: 100, value: draft.weights[a] || 0, oninput: (e) => { draft.weights[a] = Number(e.target.value) || 0; },
  })]));
  const offer = h('textarea', { placeholder: 'Pega aquí el texto de la oferta…' });
  const suggestions = h('p', { 'aria-live': 'polite' });
  const detect = () => {
    const found = detectAreas(offer.value);
    for (const { area, found: words } of found) {
      draft.weights[area] = words.length * 5;
      weightInputs[area].value = draft.weights[area];
    }
    suggestions.textContent = found.length
      ? `Sugerencias (revísalas): ${found.map((f) => `${areaName(f.area)} [${f.found.join(', ')}]`).join('; ')}`
      : 'No se detectaron tecnologías conocidas.';
  };
  const save = async () => {
    draft.weights = Object.fromEntries(Object.entries(draft.weights).filter(([, w]) => w > 0));
    const errors = validateProfile(draft);
    if (errors.length) return notify(errors.join(', '));
    await saveProfile(draft);
    notify('Convocatoria guardada.');
    return done();
  };
  return h('div', { class: 'card' }, h('h2', {}, profile.role ? `Editar: ${profile.role}` : 'Nueva convocatoria'),
    h('div', { class: 'grid' }, text('Institución', 'institution'), text('Unidad', 'unit'), text('Cargo', 'role'), text('Folio', 'folio'),
      text('Enlace', 'url', 'url'), text('Apertura', 'opens', 'date'), text('Cierre', 'closes', 'date'), text('Duración estimada (min)', 'examMinutes', 'number')),
    lines('Requisitos (uno por línea)', 'requirements'), lines('Funciones (una por línea)', 'functions'),
    field('Detectar tecnologías desde una oferta', offer), button('Detectar', detect), suggestions,
    h('h3', {}, 'Ponderaciones por área (0 = excluida)'),
    h('div', { class: 'grid' }, Object.entries(weightInputs).map(([a, input]) => field(areaName(a), input))),
    h('div', { class: 'row' }, button('Guardar', save, { class: 'primary' }), button('Cancelar', done)));
}

export async function manageView() {
  const editor = h('div', {});
  const edit = (profile) => editor.replaceChildren(profileForm(profile, () => reload()));
  const newId = () => `perfil-${Date.now().toString(36)}`;

  const backup = () => download('respaldo-entrenador.json', JSON.stringify({
    app: 'TechnicalAssessmentTrainer', version: BACKUP_VERSION, exportedAt: new Date().toISOString(),
    attempts: state.attempts, progress: state.progress, favorites: [...state.favorites], flagged: [...state.flagged],
    profiles: state.customProfiles, banks: state.banks,
  }), 'application/json');

  const restore = async (data) => {
    const clean = migrateBackup(data);
    if (!confirm(`Se fusionarán ${clean.attempts.length} intentos y el progreso del respaldo con lo actual. ¿Continuar?`)) return;
    const byId = new Map([...state.attempts, ...clean.attempts].map((a) => [a.id, a]));
    await state.store.set('attempts', [...byId.values()].sort((a, b) => a.finishedAt - b.finishedAt));
    await state.store.set('progress', { ...state.progress, ...clean.progress });
    await state.store.set('favorites', [...new Set([...state.favorites, ...clean.favorites])]);
    await state.store.set('flagged', [...new Set([...state.flagged, ...clean.flagged])]);
    await state.store.set('profiles', [...new Map([...state.customProfiles, ...clean.profiles].map((p) => [p.id, p])).values()]);
    await state.store.set('banks', [...new Map([...clean.banks, ...state.banks].map((b) => [JSON.stringify(b.questions.map((q) => q.id)), b])).values()]);
    location.reload();
  };

  const wipe = async (keys, question) => {
    if (!confirm(question)) return;
    for (const key of keys) await state.store.remove(key);
    location.reload();
  };

  return h('div', {},
    h('div', { class: 'card' }, h('h2', {}, 'Convocatorias'),
      profiles({ archived: true }).map((p) => h('div', { class: 'row' },
        h('strong', {}, `${p.role}${p.folio ? ` (${p.folio})` : ''}`), p.archived && h('span', { class: 'pill' }, 'Archivada'),
        button('Editar', () => edit(p)),
        button('Duplicar', async () => { await saveProfile({ ...structuredClone(p), id: newId(), role: `${p.role} (copia)` }); reload(); }),
        button(p.archived ? 'Restaurar' : 'Archivar', async () => { await saveProfile({ ...p, archived: !p.archived }); reload(); }),
        button('Exportar', async () => {
          const questions = await profileQuestions(p);
          download(`${p.id}.json`, JSON.stringify({ schemaVersion: 1, profile: p, areas: profileAreas(p), questionIds: questions.map((q) => q.id) }, null, 2), 'application/json');
        }))),
      h('div', { class: 'row' }, button('Nueva convocatoria', () => edit({ id: newId(), role: '', weights: {} }), { class: 'primary' }),
        filePicker('Importar perfil (JSON)', async (data) => {
          const profile = data.profile || data;
          const errors = validateProfile(profile);
          if (errors.length) throw new Error(errors.join(', '));
          await saveProfile(profile);
        }),
        filePicker('Importar banco de preguntas (JSON)', async (bank) => {
          await importBank(bank);
          notify(`Importadas ${bank.questions.length} preguntas.`);
        }))),
    editor,
    h('div', { class: 'card' }, h('h2', {}, 'Respaldo y privacidad'),
      h('p', {}, 'Todo se guarda en este navegador (IndexedDB). No hay telemetría ni envío a terceros, y no se piden RUT ni credenciales.'),
      h('div', { class: 'row' }, button('Exportar respaldo', backup, { class: 'primary' }), filePicker('Restaurar respaldo', restore)),
      h('div', { class: 'row' },
        button('Borrar historial de evaluaciones', () => wipe(['attempts'], '¿Borrar todos los intentos? No se puede deshacer.')),
        button('Borrar bancos importados', () => wipe(['banks'], '¿Borrar los bancos importados?')),
        button('Reiniciar todo el progreso', () => wipe(['attempts', 'progress', 'favorites', 'flagged', 'active'], '¿Reiniciar intentos, progreso, favoritos y marcas? No se puede deshacer.'))),
      state.attempts.length > 0 && h('p', { class: 'muted' }, `Primer intento guardado: ${date(state.attempts[0].finishedAt)}.`),
      checkbox('Sumar PythonEval3000 en estudio y explorador', state.settings.pythonEval, async (v) => {
        state.settings.pythonEval = v;
        await state.store.set('settings', state.settings);
      })));
}
