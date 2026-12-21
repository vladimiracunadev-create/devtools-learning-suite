// Persistencia local aislada (localStorage con prefijo propio y versión).
const PREFIX = 'sat_v1:';

export function get(key, fallback) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function set(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    alert('No se pudo guardar el progreso: el almacenamiento local está lleno o bloqueado.');
    return false;
  }
}

export function remove(key) { localStorage.removeItem(PREFIX + key); }

export function keys() {
  return Object.keys(localStorage).filter(k => k.startsWith(PREFIX)).map(k => k.slice(PREFIX.length));
}

export function exportAll() {
  return Object.fromEntries(keys().map(k => [k, get(k, null)]));
}

export function clearAll() { keys().forEach(remove); }
