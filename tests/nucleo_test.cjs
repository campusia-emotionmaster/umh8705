/* Pruebas de la lógica pura de umh8705:  node tests/nucleo_test.cjs
   Valores de referencia: cálculos a mano y fórmulas de las escalas (PASI de Fredriksson y Pettersson, SCORAD del ETFAD, regla de los nueves, índice UV de la OMS, AJCC 8.ª edición y ciclo del folículo). */
const fs = require('fs'), vm = require('vm'), path = require('path');
const _m = {exports: {}}; vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/nucleo.js'), 'utf8'), {module: _m, Math, Number, String, isFinite, Infinity, Date, NaN, Array, Object, Set});
const N = _m.exports;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };
const cerca = (a, b, tol) => Math.abs(a - b) <= tol;



/* 1 · PASI */
ok(N.catAreaPasi(0) === 0 && N.catAreaPasi(5) === 1 && N.catAreaPasi(10) === 2 && N.catAreaPasi(29) === 2 && N.catAreaPasi(30) === 3 && N.catAreaPasi(55) === 4 && N.catAreaPasi(75) === 5 && N.catAreaPasi(90) === 6 && N.catAreaPasi(100) === 6, 'PASI: categorías de área 0-6');
ok(cerca(N.ptsRegion(6, 3, 0.4), 7.2, 1e-12) && cerca(N.pasiTotal(12, 6, 12, 6, 12, 6, 12, 6), 72, 1e-9) && cerca(N.pasiTotal(0, 0, 0, 0, 0, 0, 0, 0), 0, 1e-12) && cerca(N.pasiTotal(4, 2, 6, 3, 8, 2, 5, 4), 0.8 + 3.6 + 4.8 + 8, 1e-9) && cerca(N.pasiFinal(20, 75), 5, 1e-12), 'PASI: región, total (máximo 72) y reducción');
/* 2 · SCORAD */
ok(cerca(N.scoradTotal(100, 18, 20), 103, 1e-12) && cerca(N.scoradTotal(0, 0, 0), 0, 1e-12) && cerca(N.scoradTotal(30, 9, 10), 6 + 31.5 + 10, 1e-12) && cerca(N.scoradInt(6), 21, 1e-12) && cerca(N.pctIntensidad(30, 9, 10), 31.5 / 47.5 * 100, 1e-9) && cerca(N.reduccionPct(50, 30), 40, 1e-12), 'SCORAD: máximo 103, aportes y reducción');
/* 3 · superficie */
ok(N.bsaNueves(2, 2) === 81 && N.bsaNueves(0, 0) === 27 && N.bsaNueves(1, 1) === 54 && cerca(N.bsaPalmas(8, 0.8), 6.4, 1e-12) && cerca(N.unidadesFtu(10), 5, 1e-12) && cerca(N.gramosFtu(10), 2.5, 1e-12) && cerca(N.diasTubo(60, 10, 2), 12, 1e-12), 'superficie: regla de los nueves, palmas, FTU y duración de un tubo');
/* 4 · UV */
ok(cerca(N.irrMwDeUvi(8), 200, 1e-12) && cerca(N.uviDeIrr(250), 10, 1e-12) && cerca(N.segHastaMed(300, 8), 1500, 1e-9) && cerca(N.dosisSed(8, 30), 3.6, 1e-9) && cerca(N.dosisSed(10, 60), 9, 1e-9) && N.nivelUvi(2) === 0 && N.nivelUvi(3) === 1 && N.nivelUvi(6) === 2 && N.nivelUvi(8) === 3 && N.nivelUvi(11) === 4, 'UV: índice e irradiancia, tiempo hasta la MED, SED y niveles');
/* 5 · melanoma */
ok(N.catTmel(0.5, false).n === 1 && N.catTmel(0.5, false).letra === 'a' && N.catTmel(0.5, true).letra === 'b' && N.catTmel(0.8, false).letra === 'b' && N.catTmel(1, false).n === 1 && N.catTmel(1.01, false).n === 2 && N.catTmel(2, true).n === 2 && N.catTmel(2, true).letra === 'b' && N.catTmel(2.1, false).n === 3 && N.catTmel(4, false).n === 3 && N.catTmel(4.1, true).n === 4, 'melanoma: categorías T de la AJCC 8.ª edición');
ok(cerca(N.espesorMicro(20, 0.05), 1, 1e-12) && cerca(N.faltaMm(1.4, 2), 0.6, 1e-12) && cerca(N.incidencia100k(60, 500), 12, 1e-12), 'melanoma: micrómetro ocular, distancia al umbral e incidencia');
/* 6 · pelo */
ok(N.cicloPelo(3, 21, 100) === 1216 && cerca(N.pctTelogeno(3, 21, 100), 100 / 1216 * 100, 1e-12) && cerca(N.caidaDiaria(100000, 1250), 80, 1e-12) && cerca(N.longPeloCm(0.35, 3), 38.325, 1e-9) && cerca(N.pctTricograma(80, 10), 12.5, 1e-12) && N.pctTelogeno(1.5, 21, 90) > N.pctTelogeno(3, 21, 90), 'pelo: ciclo, porcentaje en telógeno, caída diaria, longitud y tricograma');

/* puntuación, dominio, ruta adaptativa, repaso espaciado y filtro del tutor (genéricos) */
ok(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 1) === 1 && cerca(N.puntuaItem({tipo: 'om', ok: 1, opc: ['a', 'b', 'c', 'd']}, 0), -1 / 3, 1e-12) && N.puntuaItem({tipo: 'vf', ok: true}, false) === -1, 'puntuación con penalización (opción múltiple y V/F)');
ok(N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '16,3') === 1 && N.puntuaItem({tipo: 'num', ok: 16.1, tolAbs: 0.5}, '17') === 0 && N.puntuaItem({tipo: 'num', ok: 100, tolRel: 0.05}, 104) === 1, 'respuesta numérica con tolerancia absoluta o relativa y coma decimal');
let p = N.BKT.p0; for (let i = 0; i < 5; i++) p = N.bkt(p, true, 0.25);
ok(p > 0.8 && N.bkt(0.5, false, 0.25) < 0.5 && N.conOlvido(0.9, 14) < 0.9 && cerca(N.conOlvido(0.9, 14), 0.2 + 0.7 / 2, 1e-12), 'BKT sube con aciertos, baja con fallos y se olvida con semivida de 14 días');
const dom = N.dominios([{tema: 'S1', ok: true, G: 0.25, ts: 1e9}, {tema: 'S1', ok: true, G: 0.25, ts: 1e9 + 1}], ['S1', 'S2'], 1e9 + 2);
ok(dom.S1.p > dom.S2.p && dom.S2.p === 0.2, 'dominio por tema');
const ms = [{id: 'a', temas: ['S1']}, {id: 'b', temas: ['S2']}], sm = N.siguienteMision(ms, dom, []);
ok(sm.id === 'b' && sm.motivo === 'pendiente_menor_dominio' && N.siguienteMision(ms, dom, ['a', 'b']).motivo === 'repaso_menor_dominio', 'ruta adaptativa: el tema menos dominado y su motivo');
ok(N.cajaNueva(1, true) === 2 && N.cajaNueva(5, true) === 5 && N.cajaNueva(4, false) === 1 && N.tocaRepasar({caja: 2, ts: 0}, 3 * 864e5) === true && N.tocaRepasar({caja: 3, ts: 0}, 3 * 864e5) === false, 'cajas de Leitner');
const f = N.filtraChivatazo('Piensa en el error estándar. La respuesta es 4,2. El valor 4.2 sale de dividir. ¿Qué pasa con n?', ['error estándar'], [4.2]);
ok(f.quitadas === 3 && f.texto === '¿Qué pasa con n?', 'el filtro quita las frases que revelan la respuesta (término, cifra y «la respuesta es»)');
ok(N.gananciaNorm(1, 2, 2) === 1 && N.gananciaNorm(2, 2, 2) === null && N.gananciaNorm(0, 1, 2) === 0.5, 'ganancia normalizada de Hake');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
