/* Pruebas de los retos (generación y corrección por código), de las láminas y del panel del profesorado:  node tests/retos_test.cjs
   Carga curriculum.js, labs.js, nucleo.js y retos.js en un mismo contexto, como hace el navegador. */
const fs = require('fs'), vm = require('vm'), path = require('path');
const src = ['curriculum.js', 'labs.js', 'nucleo.js', 'retos.js'].map(f => fs.readFileSync(path.join(__dirname, '../src', f), 'utf8')).join('\n;\n');
const ctx = vm.createContext({module: {exports: {}}, Math, Number, String, JSON, Object, Array, Set, Date, isFinite, Infinity, NaN, parseFloat, Error});
vm.runInContext(src + '\n;globalThis.X = {LABS, MISIONES, TEMAS, RA, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, agrega, validaLabs, validaRegistro, DICCIONARIO, ESQUEMA, catAreaPasi, ptsRegion, pasiTotal, pasiFinal,   scoradInt, scoradTotal, pctIntensidad, reduccionPct,   bsaNueves, bsaPalmas, unidadesFtu, gramosFtu, diasTubo,   irrMwDeUvi, uviDeIrr, segHastaMed, dosisSed, nivelUvi,   catTmel, espesorMicro, faltaMm, incidencia100k,   cicloPelo, pctTelogeno, caidaDiaria, longPeloCm, pctTricograma, };', ctx);
const X = ctx.X;
let fallos = 0;
const ok = (c, m) => { if (!c) { fallos++; console.log('✕', m); } else console.log('✓', m); };

/* rellena una plantilla como lo hará la interfaz (para comprobar que no quedan huecos sin rellenar) */
const rt = (x, l) => x === null || x === undefined ? '' : typeof x === 'number' ? String(x) : typeof x === 'string' ? x : Array.isArray(x) ? x.map(y => rt(y, l)).join(' · ')
  : x.j ? x.j.map(y => rt(y, l)).join('; ') : x.t ? fill(x.t[l], x.a, l) : x[l] !== undefined ? x[l] : JSON.stringify(x);
const fill = (s, a, l) => String(s).replace(/\{(\d+)\}/g, (m, i) => a && a[+i] !== undefined ? rt(a[+i], l) : m);

const labs = Object.keys(X.PLANTILLAS);
ok(labs.length === 6 && labs.every(l => X.MISIONES.some(m => m.id === l)), '6 laboratorios, uno por misión');
const temas = new Set(X.TEMAS.map(t => t.id));
let estructura = true, huecos = [], deterministas = true, unica = true, correctaPasa = true, malaFalla = true, total = 0;
for (const lab of labs) for (const pl of ['pre', ...X.PLANTILLAS[lab]]) {
  const T = X.LABS[lab].retos[pl];
  if (!T || !T.enun || !T.sol || !Array.isArray(T.pistas) || !T.pistas.length) { estructura = false; console.log('  falta texto', lab, pl); continue; }
  for (let s = 1; s <= 150; s++) {
    total++;
    const r = X.nuevoReto(lab, pl, s * 7919);
    if (JSON.stringify(r) !== JSON.stringify(X.nuevoReto(lab, pl, s * 7919))) deterministas = false;
    if (!temas.has(r.tema)) { estructura = false; console.log('  tema desconocido', lab, pl, r.tema); }
    for (const l of ['es', 'en', 'pt']) {
      const textos = [fill(T.enun[l], r.a, l), fill(T.sol[l], r.solA, l), ...T.pistas.map(p => fill(p[l], r.pistaA, l)), ...(r.opc || []).map(o => rt(o, l))];
      textos.forEach(t => { if (/\{\d+\}|undefined|NaN|\[object/.test(t)) huecos.push(`${lab}.${pl} ${l}: ${t.slice(0, 90)}`); });
    }
    if (r.tipo === 'om') {
      const ops = r.opc.map(o => rt(o, 'es'));
      if (new Set(ops).size !== ops.length || r.ok < 0 || r.ok >= ops.length) { unica = false; console.log('  opciones repetidas o sin correcta', lab, pl, ops); }
      if (!X.corrige(r, r.ok).ok) correctaPasa = false;
      if (X.corrige(r, (r.ok + 1) % ops.length).ok) { malaFalla = false; console.log("  acepta mal om", lab, pl); }
    } else if (r.tipo === 'num') {
      if (!X.corrige(r, r.ok).ok || !X.corrige(r, String(r.ok).replace('.', ',')).ok) correctaPasa = false;
      if (X.corrige(r, r.ok + Math.max(Math.abs(r.ok), 1) * 0.6 + 1).ok) { malaFalla = false; console.log("  acepta mal", lab, pl, r.ok); }
    } else if (r.tipo === 'vf') { if (!X.corrige(r, r.ok).ok || X.corrige(r, !r.ok).ok) correctaPasa = false; }
    else if (r.tipo === 'pos') { if (!X.corrige(r, r.ok).ok || X.corrige(r, 'nada').ok) correctaPasa = false; }
    else if (r.tipo === 'emp') { if (!X.corrige(r, r.pares.map((_x, i) => i)).ok || X.corrige(r, [1, 0, 2, 3]).ok) correctaPasa = false; }
  }
}
ok(estructura, 'cada plantilla tiene enunciado, solución y pistas, y su tema existe');
ok(!huecos.length, `${total} retos × 3 idiomas sin huecos sin rellenar` + (huecos.length ? '\n   ' + huecos.slice(0, 6).join('\n   ') : ''));
ok(deterministas, 'misma semilla → mismo reto');
ok(unica, 'opción múltiple: opciones distintas y una correcta');
ok(correctaPasa, 'la respuesta correcta se acepta (también con coma decimal)');
ok(malaFalla, 'una respuesta incorrecta se rechaza');


/* verdades de dominio que el generador debe respetar */
const bucle = (n, f) => { for (let sd = 1; sd <= n; sd++) if (!f(sd)) return false; return true; };
const gen = (lab, pl, sd) => X.nuevoReto(lab, pl, sd);
const cerca = (a, b, t) => Math.abs(a - b) <= t;
/* 1 · psoriasis */
ok(bucle(150, sd => { const r = gen('psoriasis', 'pre', sd), d = r.data; return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'The lower limbs' && cerca(d.l, 4 * d.h, 1e-9) && d.l > d.h; }), 'psoriasis: con igual gravedad y área, los miembros inferiores (peso 0,4) aportan más que la cabeza (0,1)');
ok(bucle(200, sd => { const r = gen('psoriasis', 'region', sd), d = r.data; return cerca(r.ok, d.sev * d.area * d.w, 1e-9) && r.ok > 0.3 && r.ok < 20; }) && bucle(200, sd => { const r = gen('psoriasis', 'areacat', sd), d = r.data; return r.ok === X.catAreaPasi(d.pct) && r.ok >= 1 && r.ok <= 6 && Number.isInteger(r.ok); }), 'psoriasis: puntos de una región y categoría de área');
ok(bucle(200, sd => { const r = gen('psoriasis', 'total', sd), v = r.data.v; return cerca(r.ok, 0.1 * v[0] * v[1] + 0.2 * v[2] * v[3] + 0.3 * v[4] * v[5] + 0.4 * v[6] * v[7], 0.06) && r.ok > 0 && r.ok <= 72; }) && bucle(200, sd => { const r = gen('psoriasis', 'mejora', sd), d = r.data; return cerca(r.ok, d.p0 * (1 - d.pct / 100), 1e-12) && r.ok < d.p0 && r.ok >= 1; }), 'psoriasis: PASI total de cuatro regiones y PASI final tras una reducción');
/* 2 · atopica */
ok(bucle(150, sd => { const r = gen('atopica', 'pre', sd), d = r.data; return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It rises, but by much less than double' && d.s1 > d.s0 && d.s1 < 1.2 * d.s0 && cerca(d.s1 - d.s0, d.A / 5, 1e-9); }), 'atopica: al duplicar la extensión el SCORAD sube mucho menos del doble');
ok(bucle(200, sd => { const r = gen('atopica', 'total', sd), d = r.data; return cerca(r.ok, d.A / 5 + 3.5 * d.B + d.C, 1e-12) && r.ok < 103; }) && bucle(200, sd => { const r = gen('atopica', 'aporte', sd), d = r.data; return cerca(r.ok, 100 * d.i / d.t, 1e-9) && r.ok > 20 && r.ok < 90; }), 'atopica: SCORAD total y porcentaje que aporta la intensidad');
ok(bucle(200, sd => { const r = gen('atopica', 'b', sd), d = r.data; return cerca(r.ok, 3.5 * d.it.reduce((p, q) => p + q, 0), 1e-12) && d.it.length === 6 && d.it.every(v => v >= 0 && v <= 3) && r.ok <= 63; }) && bucle(200, sd => { const r = gen('atopica', 'cambio', sd), d = r.data; return cerca(d.v1, Math.round(d.v1), 1e-9) && cerca(r.ok, 100 * (d.v0 - d.v1) / d.v0, 1e-9) && r.ok >= 20 && r.ok <= 70; }), 'atopica: puntos de la intensidad y reducción porcentual del SCORAD');
/* 3 · superficie */
ok(bucle(100, sd => { const r = gen('superficie', 'pre', sd); return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === '36 %'; }), 'superficie: dos piernas completas son el 36 % (regla de los nueves)');
ok(bucle(200, sd => { const r = gen('superficie', 'nueves', sd), d = r.data; return r.ok === 27 + 9 * d.b + 18 * d.p && r.ok >= 27 && r.ok <= 81; }) && bucle(200, sd => { const r = gen('superficie', 'manos', sd), d = r.data; return cerca(r.ok, d.n * d.p, 1e-12) && r.ok >= 1.5 && r.ok <= 20; }), 'superficie: regla de los nueves y palmas');
ok(bucle(200, sd => { const r = gen('superficie', 'gramos', sd), d = r.data; return cerca(r.ok, d.bsa * 0.25, 1e-12) && cerca(r.ok / 0.5 * 2, d.bsa, 1e-9); }) && bucle(200, sd => { const r = gen('superficie', 'tubo', sd), d = r.data; return cerca(r.ok * d.bsa * 0.25 * d.v, d.g, 1e-9) && r.ok >= 3 && r.ok <= 100; }), 'superficie: gramos con la unidad de la punta del dedo y días que dura un tubo');
/* 4 · uv */
ok(bucle(150, sd => { const r = gen('uv', 'pre', sd), d = r.data; return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'The person of phototype I' && X.segHastaMed(200, d.uvi) < X.segHastaMed(400, d.uvi); }), 'uv: a igual irradiancia, una MED menor se alcanza antes');
ok(bucle(200, sd => { const r = gen('uv', 'uvi', sd), d = r.data; return cerca(r.ok * 25, d.irr, 1e-9) && r.ok >= 2 && r.ok <= 15; }) && bucle(200, sd => { const r = gen('uv', 'irr', sd), d = r.data; return cerca(r.ok / 25, d.uvi, 1e-12) && X.uviDeIrr(r.ok) === d.uvi; }), 'uv: índice UV e irradiancia eritemática (1 UVI = 25 mW/m²)');
ok(bucle(200, sd => { const r = gen('uv', 'tiempo', sd), d = r.data; return cerca(r.ok * 60 * d.uvi * 0.025, d.med, 1e-6) && r.ok > 10 && r.ok < 100; }) && bucle(200, sd => { const r = gen('uv', 'dosis', sd), d = r.data; return cerca(r.ok * 100, d.uvi * 0.025 * d.min * 60, 1e-9) && r.ok >= 0.3 && r.ok <= 10; }), 'uv: minutos hasta la MED y dosis en SED');
/* 5 · melanoma */
ok(bucle(150, sd => { const r = gen('melanoma', 'pre', sd), d = r.data; return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It stays in the same T number, but moves from subcategory «a» to «b»' && X.catTmel(d.t, false).n === X.catTmel(d.t, true).n && X.catTmel(d.t, false).letra === 'a' && X.catTmel(d.t, true).letra === 'b'; }), 'melanoma: la ulceración cambia la letra y no el número T');
ok(bucle(200, sd => { const r = gen('melanoma', 'cat', sd), d = r.data, t = d.t; return r.ok === (t <= 1 ? 1 : t <= 2 ? 2 : t <= 4 ? 3 : 4) && X.catTmel(t, false).letra === 'a' && (t < 0.8 || t > 1); }) && bucle(200, sd => { const r = gen('melanoma', 'micro', sd), d = r.data; return cerca(r.ok, d.d * d.cal, 1e-12) && r.ok > 0.3 && r.ok < 5; }), 'melanoma: categoría T sin ulceración y espesor con micrómetro ocular');
ok(bucle(200, sd => { const r = gen('melanoma', 'umbral', sd), d = r.data; return cerca(r.ok + d.t, 2, 1e-9) && r.ok > 0.1 && r.ok < 1.5; }) && bucle(200, sd => { const r = gen('melanoma', 'tasa', sd), d = r.data; return cerca(r.ok, d.rate, 1e-9) && Number.isInteger(d.casos) && cerca(r.ok * d.pk * 1000 / 1e5, d.casos, 1e-9); }), 'melanoma: milímetros hasta el umbral e incidencia por 100 000');
/* 6 · pelo */
ok(bucle(150, sd => { const r = gen('pelo', 'pre', sd), d = r.data; return r.opc.length === 4 && new Set(r.opc.map(o => o.en)).size === 4 && r.opc[r.ok].en === 'It increases' && d.f2 > d.f1 && d.f1 > 0 && d.f2 < 100; }), 'pelo: al acortar el anagen sube la fracción en telógeno');
ok(bucle(200, sd => { const r = gen('pelo', 'fraccion', sd), d = r.data; return cerca(r.ok, 100 * d.t / (d.y * 365 + d.c + d.t), 1e-9) && r.ok > 3 && r.ok < 20; }) && bucle(200, sd => { const r = gen('pelo', 'caida', sd), d = r.data; return cerca(r.ok * d.ci, d.nk * 1000, 1e-6) && r.ok > 30 && r.ok < 130; }), 'pelo: porcentaje en telógeno y caída diaria');
ok(bucle(200, sd => { const r = gen('pelo', 'longitud', sd), d = r.data; return cerca(r.ok * 10, d.v * 365 * d.y, 1e-9) && r.ok > 20 && r.ok < 80; }) && bucle(200, sd => { const r = gen('pelo', 'tricograma', sd), d = r.data; return cerca(r.ok, 100 * d.t / d.n, 1e-12) && r.ok > 5 && r.ok < 30; }), 'pelo: longitud al final del anagen y porcentaje de un tricograma');
ok(Object.keys(X.PLANTILLAS).every(l => X.PLANTILLAS[l].length >= 4), 'cada laboratorio tiene al menos 4 plantillas de práctica');
ok(X.MISIONES.every(m => X.TEMA_PL[m.id].pre && m.temas.every(t => X.TEMAS.some(x => x.id === t))) && X.TEMAS.every(t => t.ra.every(a => X.RA.some(r => r.id === a))), 'currículo coherente: misiones, temas y objetivos existen');

/* ruta dentro del laboratorio (Leitner + intercalado) */
const ahora = Date.UTC(2026, 11, 15);
const e1 = X.eligePlantilla('psoriasis', {}, null, ahora); ok(e1.pl === 'region' && e1.motivo === 'nueva', 'primera plantilla: la primera nueva');
const caj = {'psoriasis.region': {caja: 3, ts: ahora}, 'psoriasis.areacat': {caja: 1, ts: ahora - 2 * 864e5}};
ok(X.eligePlantilla('psoriasis', caj, 'areacat', ahora).pl !== 'proy', 'intercalado: no repite la plantilla anterior');
ok(X.eligePlantilla('psoriasis', {'psoriasis.region': {caja: 2, ts: ahora}, 'psoriasis.areacat': {caja: 2, ts: ahora}, 'psoriasis.total': {caja: 2, ts: ahora}, 'psoriasis.mejora': {caja: 2, ts: ahora}, 'psoriasis.mejora': {caja: 1, ts: ahora - 3 * 864e5}}, 'region', ahora).motivo === 'toca_repaso', 'Leitner: elige la que toca repasar');
ok(X.pendientesRepaso(caj, ahora).join() === 'psoriasis.areacat', 'repasos pendientes');

/* pre/post y ganancia */
const pp = X.prePost({psoriasis: {pre: {ok: false}, post: [{ok: true}, {ok: true}, {ok: false}, {ok: false}]}, atopica: {pre: {ok: true}, post: [{ok: true}]}, pelo: {pre: {ok: false}}});
ok(pp.n === 2 && pp.pre === 50 && pp.post === 83 && pp.g === 0.67, `pre/post solo con laboratorios completos (pre ${pp.pre}, post ${pp.post}, g ${pp.g})`);

/* panel del profesorado: dificultad, discriminación y propuestas */
const reg = (pid, aciertos) => ({esquema: 'umh8705-registro', version: 1, pid, eventos: aciertos.map(([pl, o]) => ({v: 'respuesta', lab: 'psoriasis', pl, ok: o})), resumen: {pre: 50, post: 80, g: 0.6, dominio: {A1: 0.3, A2: 0.8}}});
const regs = [reg('a', [['region', 1], ['areacat', 1], ['total', 0]]), reg('b', [['region', 1], ['areacat', 0], ['total', 0]]), reg('c', [['region', 0], ['areacat', 0], ['total', 0]]), {basura: true}];
const ag = X.agrega(regs);
ok(ag.n === 3 && ag.descartados === 1, 'agregado: 3 registros válidos, 1 descartado');
ok(ag.items['psoriasis.total'].p === 0 && ag.items['psoriasis.region'].p === 0.67, 'agregado: dificultad por plantilla');
ok(ag.propuestas.some(p => p.tipo === 'dificil' && p.k === 'psoriasis.total') && ag.propuestas.some(p => p.tipo === 'tema' && p.k === 'A1'), 'agregado: propone revisar el ítem difícil y el tema con dominio bajo');
ok(X.agrega([]).n === 0, 'agregado vacío');

/* labs.json del profesorado: validación */
const copia = JSON.parse(JSON.stringify(X.LABS));
ok(X.validaLabs(copia).length === 0, 'labs.json: la copia exacta es válida');
copia.psoriasis.retos.region.enun.pt = ''; copia.atopica.retos.total.enun.en = 'No placeholders here';
const err = X.validaLabs(copia); ok(err.length === 2 && err.some(e => e.includes('region.enun.pt')) && err.some(e => e.includes('{n}')), 'labs.json: detecta traducción vacía y huecos perdidos (' + err.join('; ') + ')');
ok(X.validaLabs({}).length > 0, 'labs.json: rechaza un fichero vacío');
ok(X.DICCIONARIO.length > 15, 'diccionario de datos');

console.log(fallos ? `\n${fallos} fallo(s)` : '\nTodo correcto'); process.exit(fallos ? 1 : 0);
