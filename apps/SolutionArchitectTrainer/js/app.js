// Enrutado por hash y bloqueo de soluciones durante un examen activo.
import * as exam from './exam.js';
import * as study from './views-study.js';
import * as content from './views-content.js';
import * as lab from './views-lab.js';
import * as data from './data.js';
import { $, render, esc } from './ui.js';

const ROUTES = {
  inicio: ['Dashboard', study.dashboard], diagnostico: ['Diagnóstico', study.diagnostic], conocimientos: ['Conocimientos', content.knowledge],
  glosario: ['Glosario', content.glossary], banco: ['Preguntas', content.bank], competencias: ['Por competencia', study.competencies],
  simulador: ['Simuladores', study.simulator], examen: ['En curso', exam.view], arquitectura: ['Lab. arquitectura', lab.architecture],
  modelamiento: ['Modelamiento', lab.modeling], laboratorios: ['Laboratorios', content.labs], casos: ['Casos', content.cases],
  gsbpm: ['GSBPM', content.gsbpm], errores: ['Errores', study.errors], historial: ['Historial', study.historyView],
  plan: ['Plan', study.planner], entrevistas: ['Entrevistas', content.interviews], experiencia: ['Mi experiencia', content.profileView],
  biblioteca: ['Biblioteca', content.library], documentos: ['PDF', content.documents]
};
// Con examen activo solo se puede rendir, revisar el dashboard y el historial.
const ALLOWED_IN_EXAM = ['inicio', 'examen', 'simulador'];

async function route() {
  exam.stopTimer();
  const [, name = 'inicio', arg = ''] = location.hash.split('/');
  const current = ROUTES[name] || name === 'resultado' ? name : 'inicio';
  $('#main').onchange = null;
  $('#main').oninput = null;
  $('#nav').innerHTML = Object.entries(ROUTES).map(([k, [label]]) =>
    `<a href="#/${k}"${k === current ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  try {
    if (exam.sweep()) return;
    if (exam.examActive() && !ALLOWED_IN_EXAM.includes(current)) {
      render('<div class="card"><h2>Examen en curso</h2><p>Las soluciones, el glosario y el banco se desbloquean al entregar.</p><a class="btn primary" href="#/examen">Volver al examen</a></div>');
      return;
    }
    if (current === 'resultado') await exam.result(arg);
    else await ROUTES[current][1](decodeURIComponent(arg));
  } catch (error) {
    console.error(error);
    render(`<div class="card bad"><h2>No se pudo cargar la sección</h2><p>${esc(error.message)}</p><p class="muted">Abre la suite desde un servidor local (PHP, Docker o python3 -m http.server), no como archivo.</p></div>`);
  }
}

window.addEventListener('hashchange', route);
window.addEventListener('storage', route);
route();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(async () => {
    await navigator.serviceWorker.ready;
    const idx = await data.index();
    $('#offline').textContent = `v${idx.version} · disponible sin conexión`;
  }).catch(() => { $('#offline').textContent = 'Sin modo offline (se requiere localhost o HTTPS)'; });
}
