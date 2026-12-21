// Pruebas del motor. Se ejecutan en el navegador (tests/index.html) y con Node (engine.test.mjs).
import * as E from '../js/engine.js';
import { review, svg } from '../js/diagram.js';

const ok = (cond, msg) => { if (!cond) throw new Error(msg || 'aserción fallida'); };
const comps = [{ id: 'C01', puntos: 5 }, { id: 'C02', puntos: 1 }];
const bank = Array.from({ length: 60 }, (_, i) => ({ id: 'q' + i, competencia: i % 2 ? 'C02' : 'C01', dificultad: 1 + (i % 3) }));
const single = { tipo: 'unica', correctas: [1], competencia: 'C01' };

export default {
  'la selección es reproducible y sin repetidos'() {
    const a = E.select(bank, comps, 12, 'x').map(q => q.id);
    ok(a.join() === E.select(bank, comps, 12, 'x').map(q => q.id).join());
    ok(a.join() !== E.select(bank, comps, 12, 'y').map(q => q.id).join());
    ok(new Set(a).size === 12);
  },
  'la selección respeta el peso de las competencias'() {
    ok(E.select(bank, comps, 12, 'x').filter(q => q.competencia === 'C01').length === 10);
  },
  'corrige selección única, múltiple y abierta'() {
    ok(E.grade(single, { sel: [1] }) === 1);
    ok(E.grade(single, { sel: [0] }) === 0);
    const multi = { tipo: 'multiple', correctas: [0, 2] };
    ok(E.grade(multi, { sel: [0] }) === 0.5);
    ok(E.grade(multi, { sel: [0, 1] }) === 0);
    ok(E.grade(multi, { sel: [0, 2] }) === 1);
    ok(E.grade({ tipo: 'abierta' }, { text: 'palabras clave' }) === null, 'una abierta no se corrige sola');
  },
  'el plazo se conserva al serializar y vence'() {
    const a = E.createAttempt({ id: 'a', items: [], minutos: 120, modo: 'examen', now: 1000 });
    const restored = JSON.parse(JSON.stringify(a));
    ok(restored.fin === 1000 + 7200000);
    ok(E.remainingMs(restored, 61000) === 7140000);
    ok(!E.expired(restored, restored.fin - 1));
    ok(E.expired(restored, restored.fin));
    E.submit(restored, restored.fin + 999999);
    ok(restored.estado === 'entregado' && restored.entregado === restored.fin);
  },
  'los puntos de las secciones suman el total'() {
    const items = E.buildItems([
      { nombre: 's1', puntos: 30, entries: [{ ref: 'a', puntaje: 1 }, { ref: 'b', puntaje: 2 }] },
      { nombre: 's2', puntos: 70, entries: [{ ref: 'c', puntaje: 3 }] }
    ]);
    ok(Math.abs(items.reduce((s, i) => s + i.puntos, 0) - 100) < 1e-9);
    ok(Math.abs(items[1].puntos - 20) < 1e-9);
  },
  'una respuesta abierta queda pendiente hasta autoevaluarla'() {
    const q = { tipo: 'abierta', competencia: 'C01', rubrica: [{ puntos: 1 }, { puntos: 3 }] };
    const a = { items: [{ ref: 'q', puntos: 10 }], respuestas: { q: { text: 'algo' } } };
    ok(E.score(a, () => q).provisional);
    a.respuestas.q.checked = [1];
    const r = E.score(a, () => q);
    ok(!r.provisional && r.earned === 7.5);
  },
  'verdadero o falso reserva la mitad para la justificación'() {
    const q = { tipo: 'vf', correctas: [0], competencia: 'C01', rubrica: [{ puntos: 1 }] };
    const a = { items: [{ ref: 'q', puntos: 2 }], respuestas: { q: { sel: [0], text: 'porque' } } };
    const r = E.score(a, () => q);
    ok(r.earned === 1 && r.pending === 1);
    a.respuestas.q.checked = [0];
    ok(E.score(a, () => q).earned === 2);
  },
  'el plan prioriza brechas y cabe en el tiempo'() {
    const rows = [{ id: 'C01', puntos: 3, percent: 95 }, { id: 'C02', puntos: 3, percent: 10 }];
    const p = E.plan(rows, 120);
    ok(p.bloques[0].id === 'C02');
    ok(p.bloques.reduce((s, b) => s + b.minutos, 0) + p.reserva <= 130);
  },
  'el repaso espaciado sube, mantiene y reinicia la caja'() {
    const day = 86400000;
    const a = E.review(undefined, 'si', 0);
    ok(a.box === 2 && a.due === day);
    ok(E.review(a, 'dude', 0).box === 2);
    ok(E.review(a, 'no', 0).box === 1);
    ok(E.review({ box: 5 }, 'si', 0).box === 5);
  },
  'las tarjetas vencidas van antes que las nuevas'() {
    const deck = [{ id: 'n' }, { id: 'v' }, { id: 'f' }];
    const state = { v: { box: 2, due: 5 }, f: { box: 3, due: 999 } };
    ok(E.dueCards(deck, state, 10).map(c => c.id).join() === 'v,n');
    ok(E.dueCards(deck, state, 10, 1).length === 1);
  },
  'sin evaluaciones no hay dominio'() {
    const rows = E.mastery([], [{ id: 'C01', puntos: 5 }]);
    ok(rows[0].percent === null && E.readiness(rows) === 0);
  },
  'la revisión detecta puntos únicos de fallo y escapa etiquetas'() {
    const d = { nodos: [{ id: 'a', label: 'Web', tipo: 'cliente' }, { id: 'b', label: '<img>', tipo: 'servicio' }, { id: 'c', label: 'BD', tipo: 'datos' }],
      enlaces: [{ de: 'a', a: 'b', label: 'HTTPS' }, { de: 'b', a: 'c', label: 'SQL' }] };
    ok(review(d).some(t => t.includes('punto único')));
    ok(!svg(d).includes('<img>'));
  }
};
