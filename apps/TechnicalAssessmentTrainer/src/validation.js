// Validación de bancos, perfiles y respaldos. La comparten la app, el validador de CI y las pruebas.

import { SCHEMA_VERSION, TYPES } from './engine.js';

export const EVIDENCE = {
  requisito: 'Requisito explícito de la convocatoria',
  funcion: 'Función profesional publicada',
  complementario: 'Conocimiento complementario razonable',
  institucional: 'Contenido institucional público',
  hipotesis: 'Hipótesis de preparación',
};
export const VERIFIED = {
  exec: 'Código o cálculo ejecutado por el autor',
  doc: 'Contrastada con la fuente por el autor',
  razonado: 'Sin contraste documental ni ejecución',
};
// Segunda lectura por alguien distinto del autor; no sustituye la revisión humana.
export const REVIEW = { exec: 'confirmada ejecutando', doc: 'confirmada con la fuente', razonado: 'confirmada por razonamiento' };
export const MAX_IMPORT_BYTES = 3 * 1024 * 1024;

const text = (v) => typeof v === 'string' && v.trim().length > 0;
const ID = /^[a-z0-9][a-z0-9-]{1,60}$/;

export function isSafeUrl(url) {
  try {
    return ['https:', 'http:'].includes(new URL(url).protocol);
  } catch {
    return false;
  }
}

export function questionErrors(q, sourceIds) {
  const e = [];
  if (!ID.test(q?.id || '')) return ['identificador inválido'];
  if (!text(q.stem)) e.push('falta enunciado');
  if (!TYPES[q.type]) e.push('tipo desconocido');
  if (![1, 2, 3, 4].includes(q.level)) e.push('nivel fuera de 1-4');
  if (!text(q.sub)) e.push('falta subcategoría');
  if (!text(q.comp)) e.push('falta competencia');
  if (!text(q.concept)) e.push('falta concepto');
  if (!text(q.pitfall)) e.push('falta error frecuente');
  if (!(q.sec > 0)) e.push('falta tiempo estimado');
  if (!EVIDENCE[q.evidence]) e.push('evidencia desconocida');
  if (!VERIFIED[q.verified]) e.push('estado de verificación desconocido');
  // Lo "contrastado con la fuente" exige fuente; el resto puede no tenerla; el informe del banco lo cuenta aparte.
  if (q.review && !REVIEW[q.review]) e.push('segunda lectura desconocida');
  if (!Array.isArray(q.refs) || (!q.refs.length && q.verified === 'doc')) e.push('sin referencias');
  else for (const r of q.refs) if (sourceIds && !sourceIds.has(r)) e.push(`referencia inexistente: ${r}`);
  if (q.code && (!text(q.code.lang) || !text(q.code.text))) e.push('bloque de código incompleto');

  const options = Array.isArray(q.options) ? q.options : [];
  const ok = options.filter((o) => o.ok === true).length;
  if (['single', 'tf', 'multi'].includes(q.type)) {
    if (options.some((o) => !text(o.t) || !text(o.why) || typeof o.ok !== 'boolean')) e.push('alternativa incompleta');
    // Comparación exacta: mayúsculas y tildes pueden ser la diferencia relevante en preguntas de código.
    if (new Set(options.map((o) => o.t)).size !== options.length) e.push('alternativas repetidas');
  }
  if (q.type === 'single' && (options.length !== 4 || ok !== 1)) e.push('single exige 4 alternativas y 1 correcta');
  if (q.type === 'tf' && (options.length !== 2 || ok !== 1)) e.push('tf exige 2 alternativas y 1 correcta');
  if (q.type === 'multi' && (options.length < 4 || ok < 2 || ok === options.length)) e.push('multi mal formada');
  if (q.type === 'numeric' && (!Number.isFinite(q.answer) || !(q.tol >= 0) || !text(q.why))) e.push('numeric incompleta');
  if (q.type === 'order' && (!(q.items?.length >= 3) || !text(q.why))) e.push('order incompleta');
  if (q.type === 'match' && (!(q.pairs?.length >= 3) || q.pairs.some((p) => p.length !== 2) || !text(q.why))) e.push('match incompleta');
  if (q.type === 'open' && (!text(q.model) || !q.rubric?.length)) e.push('open sin rúbrica');
  return e;
}

export function validateBank(bank, knownIds = new Set()) {
  const errors = [];
  if (!bank || typeof bank !== 'object') return ['el archivo no contiene un objeto'];
  if (bank.schemaVersion !== SCHEMA_VERSION) errors.push(`schemaVersion debe ser ${SCHEMA_VERSION}`);
  if (!ID.test(bank.area || '') && bank.area !== 'r') errors.push('área inválida');
  if (!Array.isArray(bank.questions)) return [...errors, 'falta la lista de preguntas'];
  const sourceIds = new Set();
  for (const s of bank.sources || []) {
    if (!text(s.id) || !text(s.title) || !isSafeUrl(s.url)) errors.push(`fuente inválida: ${s.id}`);
    sourceIds.add(s.id);
  }
  const seen = new Set(knownIds);
  for (const q of bank.questions) {
    for (const message of questionErrors(q, sourceIds)) errors.push(`${q?.id}: ${message}`);
    if (seen.has(q?.id)) errors.push(`${q.id}: identificador duplicado`);
    seen.add(q?.id);
  }
  return errors;
}

export function validateProfile(p) {
  const errors = [];
  if (!ID.test(p?.id || '')) errors.push('identificador inválido');
  if (!text(p?.role)) errors.push('falta el nombre del cargo');
  if (p?.url && !isSafeUrl(p.url)) errors.push('el enlace debe ser http o https');
  const weights = Object.values(p?.weights || {});
  if (!weights.length || weights.some((w) => !(w >= 0)) || !weights.some((w) => w > 0)) errors.push('ponderaciones inválidas');
  return errors;
}

export const BACKUP_VERSION = 1;

// Las migraciones solo agregan campos: nunca descartan datos del usuario.
export function migrateBackup(data) {
  if (!data || typeof data !== 'object' || data.app !== 'TechnicalAssessmentTrainer') throw new Error('No es un respaldo de este entrenador.');
  if (!(data.version >= 0) || data.version > BACKUP_VERSION) throw new Error('El respaldo es de una versión más nueva.');
  const out = { ...data, version: BACKUP_VERSION };
  out.attempts = Array.isArray(data.attempts) ? data.attempts.filter((a) => text(a?.id) && a.result) : [];
  out.progress = data.progress && typeof data.progress === 'object' ? data.progress : {};
  out.favorites = Array.isArray(data.favorites) ? data.favorites.filter(text) : [];
  out.flagged = Array.isArray(data.flagged) ? data.flagged.filter(text) : [];
  out.profiles = Array.isArray(data.profiles) ? data.profiles.filter((p) => !validateProfile(p).length) : [];
  out.banks = Array.isArray(data.banks) ? data.banks.filter((b) => !validateBank(b).length) : [];
  return out;
}

// Neutraliza la inyección de fórmulas al abrir el CSV en una hoja de cálculo.
export function csvCell(value) {
  let s = value === null || value === undefined ? '' : String(value);
  if (typeof value !== 'number' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return `"${s.replaceAll('"', '""')}"`;
}

export const toCsv = (rows) => `﻿${rows.map((r) => r.map(csvCell).join(';')).join('\r\n')}\r\n`;
