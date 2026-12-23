/* ══ Retos de los 6 laboratorios de umh8705: se GENERAN y se CORRIGEN por código (lógica pura, sin DOM; se prueba en Node: tests/retos_test.cjs).
   Un reto guarda DATOS, no frases: el enunciado es una referencia a LABS[lab].retos[plantilla] y sus huecos ({0}, {1}…) son números,
   textos {es,en,pt} o plantillas anidadas {t, a}. La interfaz lo traduce al pintar, en el idioma del momento.
   Misma semilla → mismo reto (el profesorado puede reproducir cualquier variante). ══ */

/* semilla a partir de un texto (FNV-1a de 32 bits) */
function hashStr(s) { let h = 0x811c9dc5; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
const elige = (r, a) => a[Math.floor(r() * a.length)];
function mezcla(a, r) { const b = a.slice(); for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; }
/* opción múltiple: la correcta y los distractores, mezclados; devuelve {opc, ok} */
function om(r, buena, malas) { const o = mezcla([buena, ...malas], r); return {opc: o, ok: o.indexOf(buena)}; }
const entre = (r, a, b, paso = 1) => a + Math.floor(r() * (Math.floor((b - a) / paso) + 1)) * paso;

/* formato de números dentro de los retos: cadenas ya con la coma o el punto de cada idioma, para que la interfaz no redondee */
const fx = (x, d = 1) => { const s = Number(x).toFixed(d); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const nfr = (x, d = 1) => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : fx(x, d);
const num2 = x => { const s = String(+Number(x).toPrecision(6)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const lst = (arr, d = 0) => { const f = x => Number(x).toFixed(d); return {es: arr.map(x => f(x).replace('.', ',')).join('; '), en: arr.map(f).join(', '), pt: arr.map(x => f(x).replace('.', ',')).join('; ')}; };
const lstPc = arr => { const f = x => String(x); return {es: arr.map(x => f(x).replace('.', ',') + ' %').join('; '), en: arr.map(x => f(x) + ' %').join(', '), pt: arr.map(x => f(x).replace('.', ',') + ' %').join('; ')}; };
const pcn = (x, d = null) => { const f = fx(x, d === null ? (Number.isInteger(x) ? 0 : 1) : d); return {es: f.es + ' %', en: f.en + ' %', pt: f.pt + ' %'}; };
const mulx = x => { const f = fx(x, 1); return {es: '×' + f.es, en: '×' + f.en, pt: '×' + f.pt}; };
const letras = ['A', 'B', 'C'];


/* plantillas de post-test de cada laboratorio (la «pre» es el reto de predicción, siempre el primero) */
const PLANTILLAS = {psoriasis: ['region', 'areacat', 'total', 'mejora'], atopica: ['total', 'aporte', 'b', 'cambio'], superficie: ['nueves', 'manos', 'gramos', 'tubo'],
  uv: ['uvi', 'irr', 'tiempo', 'dosis'], melanoma: ['cat', 'micro', 'umbral', 'tasa'], pelo: ['fraccion', 'caida', 'longitud', 'tricograma']};
/* tema del programa que trabaja cada plantilla */
const _tm = (t, pl) => Object.fromEntries(['pre', ...pl].map(p => [p, t]));
const TEMA_PL = {psoriasis: _tm('A1', PLANTILLAS.psoriasis), atopica: _tm('A2', PLANTILLAS.atopica), superficie: _tm('A3', PLANTILLAS.superficie), uv: _tm('B1', PLANTILLAS.uv), melanoma: _tm('B2', PLANTILLAS.melanoma), pelo: _tm('B3', PLANTILLAS.pelo)};

/* tres cifras significativas con coma o punto según el idioma */
const sig3 = x => { const s = String(+Number(x).toPrecision(3)); return {es: s.replace('.', ','), en: s, pt: s.replace('.', ',')}; };
const veces = (k, mayor = true) => ({es: `${k} veces ${mayor ? 'mayor' : 'menor'}`, en: `${k} times ${mayor ? 'higher' : 'lower'}`, pt: `${k} vezes ${mayor ? 'maior' : 'menor'}`});
const por = k => ({es: '×' + k, en: '×' + k, pt: '×' + k});
const eligeN = (r, a, n) => mezcla(a, r).slice(0, n);
/* notación científica con coma o punto según el idioma */
const _sup = n => String(n).replace(/-/g, '⁻').replace(/\d/g, d => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]);
const cient = x => { const [m, e] = Number(x).toExponential(2).split('e'), ms = String(+m), ex = _sup(+e); return {es: `${ms.replace('.', ',')}·10${ex}`, en: `${ms}×10${ex}`, pt: `${ms.replace('.', ',')}·10${ex}`}; };


/* generadores: cada uno recibe el PRNG de su semilla y devuelve el reto como datos (tipo, opciones, respuesta, huecos del enunciado y de la solución).
   Las cifras salen siempre de src/nucleo.js. «clave» y «numeros» son lo que el tutor no puede decir. */
const R1 = x => Math.round(x * 10) / 10;
const R2 = x => Math.round(x * 100) / 100;
const GEN = {
  /* ── 1 · PASI ── */
  psoriasis: (() => {
    const O = LABS.psoriasis.op;
    return {
      pre: r => { const sev = elige(r, [4, 6, 8]), area = elige(r, [2, 3, 4]), h = R1(ptsRegion(sev, area, 0.1)), l = R1(ptsRegion(sev, area, 0.4));
        return {tipo: 'om', ...om(r, O.piernas, [O.cabeza, O.igual, O.nose]), a: [sev, area], solA: [sev, area, nfr(h, 1), nfr(l, 1)], clave: [O.piernas], numeros: [sev], data: {sev, area, h, l}}; },
      region: r => { const w = elige(r, [0.1, 0.2, 0.3, 0.4]), sev = elige(r, [4, 5, 6, 7, 8, 9]), area = elige(r, [1, 2, 3, 4, 5]), x = ptsRegion(sev, area, w);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: '', a: [num2(w), sev, area], solA: [num2(w), sev, area, nfr(x, 2)], numeros: [x], data: {w, sev, area}}; },
      areacat: r => { const pct = elige(r, [5, 15, 25, 35, 45, 55, 65, 75, 85, 95]), x = catAreaPasi(pct);
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [pct], solA: [pct, x], numeros: [x], data: {pct}}; },
      total: r => { const s = () => elige(r, [3, 4, 5, 6, 7, 8]), ar = () => elige(r, [1, 2, 3, 4]), v = [s(), ar(), s(), ar(), s(), ar(), s(), ar()], x = R1(pasiTotal(...v));
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '', a: v, solA: [...v, nfr(x, 1)], numeros: [x], data: {v}}; },
      mejora: r => { const p0 = elige(r, [12, 16, 20, 24, 30, 36]), pct = elige(r, [50, 75, 90]), x = pasiFinal(p0, pct);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '', a: [p0, pct], solA: [p0, pct, nfr(x, 1)], numeros: [x], data: {p0, pct}}; }
    };
  })(),

  /* ── 2 · SCORAD ── */
  atopica: (() => {
    const O = LABS.atopica.op;
    return {
      pre: r => { const A = elige(r, [10, 20, 30]), B = elige(r, [6, 9, 12]), C = elige(r, [5, 10, 15]), s0 = scoradTotal(A, B, C), s1 = scoradTotal(2 * A, B, C);
        return {tipo: 'om', ...om(r, O.poco, [O.dup, O.igual, O.baja]), a: [A, B, C], solA: [A, B, C, nfr(s0, 1), nfr(s1, 1)], clave: [O.poco], numeros: [A], data: {A, B, C, s0, s1}}; },
      total: r => { const A = elige(r, [10, 20, 30, 40, 50, 60]), B = elige(r, [4, 6, 8, 10, 12]), C = elige(r, [4, 8, 12, 16]), x = scoradTotal(A, B, C);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '', a: [A, B, C], solA: [A, B, C, nfr(x, 1)], numeros: [x], data: {A, B, C}}; },
      aporte: r => { const A = elige(r, [10, 20, 30, 40, 50, 60]), B = elige(r, [4, 6, 8, 10, 12]), C = elige(r, [4, 8, 12, 16]), t = scoradTotal(A, B, C), i = scoradInt(B), x = pctIntensidad(A, B, C);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [A, B, C], solA: [A, B, C, nfr(t, 1), nfr(i, 1), nfr(x, 1)], numeros: [x], data: {A, B, C, t, i}}; },
      b: r => { let it; do { it = [0, 1, 2, 3, 4, 5].map(() => elige(r, [0, 1, 2, 3])); } while (it.reduce((p, q) => p + q, 0) < 4);
        const B = it.reduce((p, q) => p + q, 0), x = scoradInt(B);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '', a: it, solA: [...it, B, nfr(x, 1)], numeros: [x], data: {it, B}}; },
      cambio: r => { const v0 = elige(r, [30, 40, 50, 60, 70]), pc = elige(r, [20, 30, 40, 50, 60, 70]), v1 = v0 * (100 - pc) / 100, x = reduccionPct(v0, v1);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: '%', a: [v0, v1], solA: [v0, v1, nfr(x, 1)], numeros: [x], data: {v0, v1}}; }
    };
  })(),

  /* ── 3 · superficie ── */
  superficie: (() => {
    const O = LABS.superficie.op;
    return {
      pre: r => ({tipo: 'om', ...om(r, O.n36, [O.n18, O.n9, O.n27]), a: [], solA: [], clave: [O.n36], numeros: [36], data: {}}),
      nueves: r => { const b = elige(r, [0, 1, 2]), p = elige(r, [0, 1, 2]), x = bsaNueves(b, p);
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '%', a: [b, p], solA: [b, p, x], numeros: [x], data: {b, p}}; },
      manos: r => { const n = elige(r, [3, 5, 8, 12, 20]), p = elige(r, [0.5, 0.8, 1]), x = bsaPalmas(n, p);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '%', a: [n, num2(p)], solA: [n, num2(p), nfr(x, 1)], numeros: [x], data: {n, p}}; },
      gramos: r => { const bsa = elige(r, [4, 10, 18, 27, 36]), u = unidadesFtu(bsa), x = gramosFtu(bsa);
        return {tipo: 'num', ok: x, tolAbs: 0.05, unidad: 'g', a: [bsa], solA: [bsa, nfr(u, 1), nfr(x, 2)], numeros: [x], data: {bsa}}; },
      tubo: r => { const g = elige(r, [30, 60, 100]), bsa = elige(r, [4, 10, 20]), v = elige(r, [1, 2]), pa = bsa * 0.25, pd = pa * v, x = diasTubo(g, bsa, v);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'd', a: [g, bsa, v], solA: [g, bsa, v, nfr(pa, 2), nfr(pd, 2), nfr(x, 1)], numeros: [x], data: {g, bsa, v}}; }
    };
  })(),

  /* ── 4 · radiación UV ── */
  uv: (() => {
    const O = LABS.uv.op;
    return {
      pre: r => { const uvi = elige(r, [4, 6, 8, 10]);
        return {tipo: 'om', ...om(r, O.tipo1, [O.tipo4, O.igual, O.hora]), a: [uvi], solA: [], clave: [O.tipo1], numeros: [uvi], data: {uvi}}; },
      uvi: r => { const irr = elige(r, [50, 100, 175, 250, 300, 375]), x = uviDeIrr(irr);
        return {tipo: 'num', ok: x, tolAbs: 0.1, unidad: '', a: [irr], solA: [irr, x], numeros: [x], data: {irr}}; },
      irr: r => { const uvi = elige(r, [2, 3, 5, 7, 8, 10, 11]), x = irrMwDeUvi(uvi);
        return {tipo: 'num', ok: x, tolAbs: 0.5, unidad: 'mW/m²', a: [uvi], solA: [uvi, x], numeros: [x], data: {uvi}}; },
      tiempo: r => { const med = elige(r, [200, 300, 400]), uvi = elige(r, [3, 5, 6, 8, 10]), s = segHastaMed(med, uvi), x = s / 60;
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'min', a: [med, uvi], solA: [med, uvi, nfr(uvi * 0.025, 3), nfr(s, 0), nfr(x, 1)], numeros: [x], data: {med, uvi}}; },
      dosis: r => { const uvi = elige(r, [3, 5, 8, 10]), min = elige(r, [10, 20, 30, 60]), x = dosisSed(uvi, min), j = x * 100;
        return {tipo: 'num', ok: x, tolRel: 0.03, unidad: 'SED', a: [uvi, min], solA: [uvi, min, nfr(uvi * 0.025, 3), nfr(j, 0), nfr(x, 2)], numeros: [x], data: {uvi, min}}; }
    };
  })(),

  /* ── 5 · melanoma ── */
  melanoma: (() => {
    const O = LABS.melanoma.op;
    return {
      pre: r => { const t = elige(r, [0.5, 0.6, 1.3, 1.7, 2.4, 3.1, 4.6]), n = catTmel(t, false).n;
        return {tipo: 'om', ...om(r, O.sigue, [O.sube, O.igual, O.baja]), a: [num2(t)], solA: [num2(t), n, 'T' + n + 'a → T' + n + 'b'], clave: [O.sigue], numeros: [t], data: {t, n}}; },
      cat: r => { const t = elige(r, [0.4, 0.6, 1.3, 1.7, 2.4, 3.1, 3.8, 4.6, 6.2, 7.5]), x = catTmel(t, false).n;
        return {tipo: 'num', ok: x, tolAbs: 0, unidad: '', a: [num2(t)], solA: [num2(t), x], numeros: [x], data: {t}}; },
      micro: r => { const d = elige(r, [8, 12, 16, 20, 30, 40]), cal = elige(r, [0.05, 0.1]), x = espesorMicro(d, cal);
        return {tipo: 'num', ok: x, tolAbs: 0.01, unidad: 'mm', a: [d, num2(cal)], solA: [d, num2(cal), nfr(x, 2)], numeros: [x], data: {d, cal}}; },
      umbral: r => { const t = elige(r, [0.6, 0.9, 1.2, 1.5, 1.8]), x = faltaMm(t, 2);
        return {tipo: 'num', ok: x, tolAbs: 0.02, unidad: 'mm', a: [num2(t)], solA: [num2(t), nfr(x, 1)], numeros: [x], data: {t}}; },
      tasa: r => { const pk = elige(r, [250, 400, 500, 800]), rate = elige(r, [8, 12, 20, 24, 30]), casos = rate * pk / 100, x = incidencia100k(casos, pk);
        return {tipo: 'num', ok: x, tolAbs: 0.2, unidad: '', a: [pk, casos], solA: [pk, casos, nfr(x, 1)], numeros: [x], data: {pk, casos, rate}}; }
    };
  })(),

  /* ── 6 · ciclo del pelo ── */
  pelo: (() => {
    const O = LABS.pelo.op;
    return {
      pre: r => { const y = elige(r, [2, 3, 4, 5]), f1 = pctTelogeno(y, 21, 90), f2 = pctTelogeno(y / 2, 21, 90);
        return {tipo: 'om', ...om(r, O.sube, [O.baja, O.igual, O.cero]), a: [y], solA: [y, nfr(f1, 1), nfr(f2, 1)], clave: [O.sube], numeros: [y], data: {y, f1, f2}}; },
      fraccion: r => { const y = elige(r, [2, 3, 4, 5]), c = elige(r, [14, 21]), t = elige(r, [90, 100, 120]), ci = cicloPelo(y, c, t), x = pctTelogeno(y, c, t);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [y, c, t], solA: [y, c, t, ci, nfr(x, 1)], numeros: [x], data: {y, c, t}}; },
      caida: r => { const nk = elige(r, [80, 100, 120]), ci = elige(r, [1000, 1250, 1500, 2000]), x = caidaDiaria(nk * 1000, ci);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: '', a: [nk, ci], solA: [nk, ci, nfr(x, 1)], numeros: [x], data: {nk, ci}}; },
      longitud: r => { const v = elige(r, [0.3, 0.35, 0.4]), y = elige(r, [2, 3, 4, 5]), mm = v * 365 * y, x = longPeloCm(v, y);
        return {tipo: 'num', ok: x, tolRel: 0.02, unidad: 'cm', a: [num2(v), y], solA: [num2(v), y, nfr(mm, 0), nfr(x, 1)], numeros: [x], data: {v, y}}; },
      tricograma: r => { const [n, t] = elige(r, [[100, 12], [100, 18], [100, 25], [80, 10], [80, 20], [120, 24], [50, 10], [60, 9]]), x = pctTricograma(n, t);
        return {tipo: 'num', ok: x, tolAbs: 0.3, unidad: '%', a: [n, t], solA: [n, t, nfr(x, 1)], numeros: [x], data: {n, t}}; }
    };
  })()
};

/* reto completo a partir de laboratorio, plantilla y semilla */
function nuevoReto(lab, pl, seed) {
  const s = seed >>> 0, g = GEN[lab][pl](prng(s), s);
  return {id: `${lab}.${pl}#${s}`, lab, pl, seed: s, pre: pl === 'pre', tema: g.tema || TEMA_PL[lab][pl], tipo: g.tipo, a: g.a || [], opc: g.opc, ok: g.ok,
    tolAbs: g.tolAbs, tolRel: g.tolRel, unidad: g.unidad || '', pares: g.pares, orden: g.orden, pistaA: g.pistaA || g.a || [], solA: g.solA || g.a || [],
    clave: g.clave || [], numeros: g.numeros || [], data: g.data || {}};
}
/* corrección: el código decide; devuelve si es correcta y la puntuación con la penalización del programa (para el simulacro) */
function corrige(reto, resp) { const p = puntuaItem(reto, resp); return {ok: p === 1, p}; }

/* siguiente plantilla dentro de un laboratorio: primero las que tocan repaso (Leitner), luego la caja más baja y la más antigua;
   nunca la misma dos veces seguidas (práctica intercalada). Devuelve también el motivo, para enseñarlo. */
function eligePlantilla(lab, cajas, ultima, ahora = Date.now()) {
  const pls = PLANTILLAS[lab], est = pls.map((pl, i) => { const c = cajas[lab + '.' + pl]; return {pl, i, nueva: !c, toca: tocaRepasar(c, ahora), caja: c ? c.caja : 0, ts: c ? c.ts : 0}; });
  const cand = est.filter(e => e.pl !== ultima || pls.length === 1);
  cand.sort((a, b) => (b.toca - a.toca) || (a.caja - b.caja) || (a.ts - b.ts) || (a.i - b.i));
  const e = cand[0]; return {pl: e.pl, motivo: e.nueva ? 'nueva' : e.toca ? 'toca_repaso' : 'menor_caja'};
}
/* repasos pendientes en todos los laboratorios (plantillas ya vistas a las que les toca según su caja) */
const pendientesRepaso = (cajas, ahora = Date.now()) => Object.keys(cajas).filter(k => tocaRepasar(cajas[k], ahora)).sort((a, b) => cajas[a].caja - cajas[b].caja || cajas[a].ts - cajas[b].ts);

/* pre/post por laboratorio: pre = reto de predicción; post = primeros 3 retos de práctica. Solo cuentan los laboratorios con los dos. */
function prePost(labs) {
  const pares = Object.keys(labs || {}).map(k => labs[k]).filter(l => l && l.pre && l.post && l.post.length).map(l => ({pre: l.pre.ok ? 1 : 0, post: media(l.post.slice(0, 3).map(x => x.ok ? 1 : 0))}));
  if (!pares.length) return {n: 0, pre: null, post: null, g: null};
  const pre = media(pares.map(x => x.pre)), post = media(pares.map(x => x.post));
  return {n: pares.length, pre: redondea(pre * 100, 0), post: redondea(post * 100, 0), g: gananciaNorm(pre * 100, post * 100, 100)};
}

/* ── registro exportado y panel del profesorado ── */
const ESQUEMA = 'umh8705-registro';
const DICCIONARIO = [
  ['esquema', 'texto', 'Siempre «umh8705-registro»'], ['version', 'entero', 'Versión del formato'], ['app', 'texto', 'Identificador de la app (umh8705)'],
  ['pid', 'texto', 'Seudónimo aleatorio creado en el navegador; no identifica a la persona'], ['dia', 'fecha', 'Día de la exportación (AAAA-MM-DD), sin hora'], ['idioma', 'texto', 'Idioma de la interfaz (es, en, pt)'],
  ['eventos[].t', 'entero', 'Segundos desde el primer evento registrado'], ['eventos[].v', 'texto', 'Tipo: respuesta, pista, solucion, tutor, explicacion, experimento'],
  ['eventos[].lab', 'texto', 'Laboratorio (psoriasis, atopica, superficie, uv, melanoma, pelo)'], ['eventos[].pl', 'texto', 'Plantilla del reto (pre = predicción)'],
  ['eventos[].tema', 'texto', 'Tema del programa (A1, A2, A3, B1, B2, B3)'], ['eventos[].ok', 'lógico', 'Respuesta correcta (solo en «respuesta»)'], ['eventos[].pre', 'lógico', 'Es el reto de predicción (pre-test)'],
  ['eventos[].ms', 'entero', 'Milisegundos desde que se mostró el reto hasta la respuesta'], ['eventos[].pistas', 'entero', 'Pistas vistas antes de responder'],
  ['eventos[].conf', 'entero', 'Confianza declarada en la predicción (1 = poca, 3 = mucha)'], ['eventos[].conceptos', 'entero', 'Conceptos clave detectados en la explicación (no se exporta el texto salvo que la persona lo marque)'],
  ['eventos[].texto', 'texto', 'Solo si la persona lo autoriza: texto de su explicación'], ['resumen.pre', 'número', '% de acierto en las predicciones (laboratorios con pre y post)'],
  ['resumen.post', 'número', '% de acierto en los 3 primeros retos de práctica de esos laboratorios'], ['resumen.g', 'número', 'Ganancia normalizada de Hake: (post − pre) / (100 − pre)'],
  ['resumen.dominio', 'objeto', 'Probabilidad de dominio (BKT con olvido) por tema al exportar']
];
function validaRegistro(j) { return !!(j && j.esquema === ESQUEMA && Array.isArray(j.eventos) && typeof j.pid === 'string'); }
const pearson = (x, y) => { const n = x.length; if (n < 3) return null; const mx = media(x), my = media(y); let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (x[i] - mx) * (y[i] - my); sx += (x[i] - mx) ** 2; sy += (y[i] - my) ** 2; } return sx && sy ? redondea(sxy / Math.sqrt(sx * sy), 2) : null; };
/* agrega los registros de varios estudiantes: dificultad (p) y discriminación (correlación ítem-resto) por plantilla, dominio por tema y propuestas */
function agrega(regs) {
  const ok = regs.filter(validaRegistro), por = {}, est = [];
  ok.forEach(j => { const resp = j.eventos.filter(e => e.v === 'respuesta'), m = {}; resp.forEach(e => { const k = e.lab + '.' + e.pl; (m[k] = m[k] || []).push(e.ok ? 1 : 0); }); est.push({m, todos: resp.map(e => e.ok ? 1 : 0)}); });
  const claves = [...new Set(est.flatMap(e => Object.keys(e.m)))].sort();
  claves.forEach(k => {
    const con = est.filter(e => e.m[k]), it = con.map(e => media(e.m[k])), resto = con.map(e => { const o = Object.keys(e.m).filter(x => x !== k).flatMap(x => e.m[x]); return o.length ? media(o) : null; });
    const v = it.map((x, i) => [x, resto[i]]).filter(x => x[1] !== null);
    por[k] = {n: con.length, intentos: con.reduce((s, e) => s + e.m[k].length, 0), p: con.length ? redondea(media(it), 2) : null, disc: pearson(v.map(x => x[0]), v.map(x => x[1]))};
  });
  const res = ok.map(j => j.resumen || {}), num = a => a.filter(x => typeof x === 'number');
  const dom = {}; ok.forEach(j => Object.entries((j.resumen || {}).dominio || {}).forEach(([t, p]) => (dom[t] = dom[t] || []).push(p)));
  const domM = {}; Object.keys(dom).sort().forEach(t => domM[t] = redondea(media(dom[t]), 2));
  const propuestas = [];
  Object.entries(por).forEach(([k, x]) => {
    if (x.n >= 3 && x.p !== null && x.p < 0.3) propuestas.push({tipo: 'dificil', k, v: x.p});
    if (x.n >= 5 && x.p !== null && x.p > 0.95) propuestas.push({tipo: 'facil', k, v: x.p});
    if (x.n >= 5 && x.disc !== null && x.disc < 0.1) propuestas.push({tipo: 'discrimina', k, v: x.disc});
  });
  Object.entries(domM).forEach(([t, p]) => { if (dom[t].length >= 3 && p < 0.4) propuestas.push({tipo: 'tema', k: t, v: p}); });
  const pre = num(res.map(x => x.pre)), post = num(res.map(x => x.post)), g = num(res.map(x => x.g));
  return {n: ok.length, descartados: regs.length - ok.length, pre: pre.length ? redondea(media(pre), 1) : null, post: post.length ? redondea(media(post), 1) : null,
    g: g.length ? redondea(media(g), 2) : null, nG: g.length, items: por, dominio: domM, propuestas};
}

/* ¿un labs.json cargado por el profesorado tiene la misma forma que el original? (mismas claves y textos en los tres idiomas) */
function validaLabs(nuevo, base = LABS) {
  const errores = [];
  const recorre = (a, b, ruta) => {
    if (errores.length > 20) return;
    if (b && typeof b === 'object' && !Array.isArray(b) && 'es' in b && typeof b.es === 'string') {
      ['es', 'en', 'pt'].forEach(l => { if (!a || typeof a[l] !== 'string' || !a[l].trim()) errores.push(ruta + '.' + l); });
      const hu = s => [...new Set(String(s).match(/\{\d+\}/g) || [])].sort().join();
      if (a && ['es', 'en', 'pt'].some(l => typeof a[l] === 'string' && a[l].trim() && hu(a[l]) !== hu(b.es))) errores.push(ruta + ' {n}'); return;
    }
    if (Array.isArray(b)) { if (!Array.isArray(a) || a.length !== b.length) { errores.push(ruta + '[]'); return; } b.forEach((x, i) => recorre(a[i], x, ruta + '[' + i + ']')); return; }
    if (b && typeof b === 'object') { if (!a || typeof a !== 'object') { errores.push(ruta); return; } Object.keys(b).forEach(k => recorre(a[k], b[k], ruta ? ruta + '.' + k : k)); return; }
    if (typeof a !== typeof b) errores.push(ruta);
  };
  recorre(nuevo, base, ''); return errores;
}

if (typeof module !== 'undefined') module.exports = {hashStr, mezcla, om, PLANTILLAS, TEMA_PL, GEN, nuevoReto, corrige, eligePlantilla, pendientesRepaso, prePost, ESQUEMA, DICCIONARIO, validaRegistro, agrega, validaLabs, pearson};
