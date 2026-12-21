// Enrutado por hash, navegación agrupada y bloqueo de soluciones durante un examen activo.
import * as exam from './exam.js';
import * as study from './views-study.js';
import * as content from './views-content.js';
import * as learn from './views-learn.js';
import * as lab from './views-lab.js';
import * as data from './data.js';
import { $, render, esc } from './ui.js';

const ROUTES = {
  inicio: ['Inicio', study.dashboard], lecciones: ['Lecciones', learn.lessons], tarjetas: ['Tarjetas', learn.flashcards],
  glosario: ['Glosario', content.glossary], conocimientos: ['Áreas', content.knowledge], gsbpm: ['GSBPM', content.gsbpm],
  casos: ['Casos', content.cases], entrevistas: ['Entrevistas', content.interviews],
  diagnostico: ['Diagnóstico', study.diagnostic], banco: ['Preguntas', content.bank], competencias: ['Por competencia', study.competencies],
  simulador: ['Simuladores', study.simulator], examen: ['En curso', exam.view], errores: ['Errores', study.errors], plan: ['Plan', study.planner],
  arquitectura: ['Lab. arquitectura', lab.architecture], modelamiento: ['Modelamiento', lab.modeling], laboratorios: ['Laboratorios', content.labs],
  historial: ['Historial', study.historyView], experiencia: ['Mi experiencia', content.profileView], biblioteca: ['Biblioteca', content.library], documentos: ['PDF', content.documents]
};
const GROUPS = [['', ['inicio']], ['Estudiar', ['lecciones', 'tarjetas', 'glosario', 'conocimientos', 'gsbpm', 'casos', 'entrevistas']],
  ['Practicar', ['diagnostico', 'banco', 'competencias', 'simulador', 'errores', 'plan']],
  ['Laboratorios', ['arquitectura', 'modelamiento', 'laboratorios']], ['Mi progreso', ['historial', 'experiencia', 'biblioteca', 'documentos']]];
const icon = d => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICONS = {
  inicio: icon('<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'), lecciones: icon('<path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zM4 19V5"/>'),
  tarjetas: icon('<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M7 3h10"/>'), simulador: icon('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>'),
  menu: icon('<path d="M4 6h16M4 12h16M4 18h16"/>')
};
const TABS = [['inicio', 'Inicio'], ['lecciones', 'Lecciones'], ['tarjetas', 'Tarjetas'], ['simulador', 'Simulacro']];
const ALLOWED_IN_EXAM = ['inicio', 'examen', 'simulador'];

// En GitHub Pages no existe el dashboard PHP: el enlace vuelve a la página de la suite.
if (location.hostname.endsWith('github.io')) $('#back').href = '../';

function chrome(current) {
  $('#nav').innerHTML = GROUPS.map(([title, keys]) => `<div class="group">${title ? `<b>${title}</b>` : ''}${keys.map(k =>
    `<a href="#/${k}"${k === current ? ' aria-current="page"' : ''}>${ROUTES[k][0]}</a>`).join('')}</div>`).join('');
  $('#tabbar').innerHTML = TABS.map(([k, label]) => `<a href="#/${k}"${k === current ? ' aria-current="page"' : ''}><span>${ICONS[k]}</span>${label}</a>`).join('') +
    `<a href="#" data-menu><span>${ICONS.menu}</span>Menú</a>`;
  $('#nav').classList.remove('open');
  $('#menu-btn').setAttribute('aria-expanded', 'false');
  document.body.classList.toggle('exam-active', current === 'examen');
}

const toggleMenu = e => {
  e?.preventDefault();
  const open = $('#nav').classList.toggle('open');
  $('#menu-btn').setAttribute('aria-expanded', String(open));
  if (open) window.scrollTo({ top: 0 });
};
$('#menu-btn').onclick = toggleMenu;
document.addEventListener('click', e => { if (e.target.closest('[data-menu]')) toggleMenu(e); });

async function route() {
  exam.stopTimer();
  const [, name = 'inicio', arg = ''] = location.hash.split('/');
  const current = ROUTES[name] || name === 'resultado' ? name : 'inicio';
  $('#main').onchange = null;
  $('#main').oninput = null;
  chrome(current);
  try {
    if (exam.sweep()) return;
    if (exam.examActive() && !ALLOWED_IN_EXAM.includes(current)) {
      render('<div class="card"><h2>Examen en curso</h2><p>Las soluciones, las lecciones, el glosario y el banco se desbloquean al entregar.</p><a class="btn primary" href="#/examen">Volver al examen</a></div>');
      return;
    }
    if (current === 'resultado') await exam.result(arg);
    else await ROUTES[current][1](decodeURIComponent(arg));
    if (!location.hash.includes('/examen')) window.scrollTo({ top: 0 });
  } catch (error) {
    console.error(error);
    render(`<div class="card bad"><h2>No se pudo cargar la sección</h2><p>${esc(error.message)}</p><p class="muted">Abre la app desde un servidor (https, localhost o python3 -m http.server), no como archivo.</p></div>`);
  }
}

window.addEventListener('hashchange', route);
window.addEventListener('storage', route);
route();

// Dentro de las apps nativas (Android, escritorio) no hay nada que instalar ni enlace al sitio.
const NATIVE = /SATApp/.test(navigator.userAgent);
if (NATIVE) document.documentElement.classList.add('native');

// Instalación como app en el celular o el computador.
let deferred = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#install').hidden = false; });
$('#install').onclick = async () => { if (deferred) { deferred.prompt(); await deferred.userChoice; deferred = null; $('#install').hidden = true; } };
window.addEventListener('appinstalled', () => { $('#install').hidden = true; });
if (/iphone|ipad/i.test(navigator.userAgent) && !navigator.standalone) {
  $('#offline').textContent = 'En iPhone: Compartir → Agregar a pantalla de inicio';
}

if ('serviceWorker' in navigator && !NATIVE) {
  navigator.serviceWorker.register('sw.js').then(async () => {
    await navigator.serviceWorker.ready;
    const idx = await data.index();
    if (!$('#offline').textContent) $('#offline').textContent = `v${idx.version} · disponible sin conexión`;
  }).catch(() => { $('#offline').textContent = 'Sin modo offline (requiere https o localhost)'; });
}
