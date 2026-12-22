// Arranque y enrutado por hash.

import { h, notify, select } from './dom.js';
import { activeProfile, init, profiles, saveSettings, state } from './state.js';
import { analyticsView, homeView, planView } from './view-dashboard.js';
import { documentsView } from './view-documents.js';
import { examView, resultView, setupView, stopTimer } from './view-exam.js';
import { manageView } from './view-manage.js';
import { explorerView, studyView } from './view-study.js';

const ROUTES = {
  inicio: ['Inicio', homeView], simular: ['Simular', setupView], estudiar: ['Estudiar', studyView], explorar: ['Explorar', explorerView],
  analitica: ['Analítica', analyticsView], plan: ['Plan', planView], convocatorias: ['Convocatorias', manageView], doc: ['Documentos', documentsView],
  examen: [null, examView], resultado: [null, resultView],
};

const main = document.getElementById('main');
let turn = 0;

async function render() {
  const [, name = 'inicio', arg] = location.hash.split('/');
  const route = ROUTES[name] ? name : 'inicio';
  const mine = ++turn;
  stopTimer();
  notify('');
  document.getElementById('nav').replaceChildren(...Object.entries(ROUTES).filter(([, [label]]) => label).map(([key, [label]]) =>
    h('a', { href: `#/${key}`, 'aria-current': key === route ? 'page' : undefined }, label)));
  const picker = document.getElementById('profileSelect');
  picker.replaceChildren(...select(profiles().map((p) => [p.id, p.role]), activeProfile().id).children);
  picker.value = activeProfile().id;
  picker.disabled = route === 'examen';
  main.replaceChildren(h('p', {}, 'Cargando…'));
  try {
    const view = await ROUTES[route][1](arg);
    if (mine === turn) main.replaceChildren(view);
  } catch (error) {
    console.error(error);
    if (mine === turn) main.replaceChildren(h('div', { class: 'card' }, h('p', {}, `Algo falló: ${error.message}`), h('a', { class: 'btn', href: '#/inicio' }, 'Volver al inicio')));
  }
}

const applyTheme = () => { document.documentElement.dataset.theme = state.settings.theme; };

try {
  await init();
  applyTheme();
  document.getElementById('profileSelect').addEventListener('change', async (e) => {
    state.settings.profileId = e.target.value;
    await saveSettings();
    render();
  });
  document.getElementById('themeBtn').addEventListener('click', async () => {
    state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    await saveSettings();
  });
  window.addEventListener('hashchange', render);
  await render();
} catch (error) {
  console.error(error);
  main.replaceChildren(h('p', {}, `No se pudo iniciar: ${error.message}. Abre la app desde un servidor web (http://).`));
}
