// Caverna · evolución de la clase por semanas, meses, trimestres y cursos.
// Cada alumno guarda en su propia ficha los días en que trabajó (act) y su progreso (prog).
// El panel solo recibe totales y medias: nunca qué día entró cada alumno.
//   act  = { "AAAA-MM-DD": { t: tests terminados, e: escrituras completas, c: disertaciones corregidas } }
//   prog = { "AAAA-MM-DD": progreso total (0-1) al cerrar ese día }
//   progDesde = primer día en que se empezó a guardar el progreso

const MAX_DIAS = 400;
const DIA = 864e5;
const ES_DIA = /^\d{4}-\d{2}-\d{2}$/;
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

const aNum = (s) => Math.round(Date.parse(s + "T00:00:00Z") / DIA);
const aStr = (n) => new Date(n * DIA).toISOString().slice(0, 10);
export const diaMadrid = (ms) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
const diaValido = (s, hoy) => ES_DIA.test(s) && Number.isFinite(aNum(s)) && aStr(aNum(s)) === s && aNum(s) <= aNum(hoy) + 1 && aNum(s) > aNum(hoy) - MAX_DIAS;
const cuenta = (x) => (Number.isInteger(x) ? Math.max(0, Math.min(200, x)) : 0);
const leer = (copia, k, def) => { try { const v = JSON.parse(copia[k]); return v && typeof v === "object" ? v : def; } catch { return def; } };

// El historial de tests guarda "23 nov · 10:05", sin año: se toma la última fecha que no sea futura.
function diaDeHistorial(texto, hoy) {
  const m = /^(\d{1,2})\s+([a-zé]{3})/i.exec(String(texto || ""));
  const mes = m ? MESES.indexOf(m[2].toLowerCase()) : -1;
  if (mes < 0) return null;
  const con = (a) => `${a}-${String(mes + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
  const anio = Number(hoy.slice(0, 4));
  return con(anio) <= hoy ? con(anio) : con(anio - 1);
}

// Días de trabajo que se deducen de la copia del progreso del alumno (incluye los anteriores a esta función).
function actDeCopia(copia, hoy) {
  const act = {};
  if (!copia) return act;
  const dia = (d) => (diaValido(d, hoy) ? act[d] || (act[d] = { t: 0, e: 0, c: 0 }) : null);
  const dias = leer(copia, "dias", []);
  if (Array.isArray(dias)) dias.forEach((d) => dia(String(d)));
  Object.values(leer(copia, "seen", {})).forEach((ms) => { if (typeof ms === "number" && ms > 1.6e12 && ms < 1e13) dia(diaMadrid(ms)); });
  const hist = leer(copia, "hist", []);
  if (Array.isArray(hist)) hist.forEach((h) => { const x = dia(String(diaDeHistorial(h && h.date, hoy))); if (x) x.t++; });
  for (const [d, v] of Object.entries(leer(copia, "diario", {}))) {
    const x = dia(d);
    if (!x || !v) continue;
    x.t = Math.max(x.t, cuenta(v.t)); x.e = Math.max(x.e, cuenta(v.e)); x.c = Math.max(x.c, cuenta(v.c));
  }
  return act;
}

function unir(a, b) {
  const out = {};
  for (const d of [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].sort().slice(-MAX_DIAS)) {
    const x = (a && a[d]) || {}, y = (b && b[d]) || {};
    out[d] = { t: Math.max(x.t || 0, y.t || 0), e: Math.max(x.e || 0, y.e || 0), c: Math.max(x.c || 0, y.c || 0) };
  }
  return out;
}

// Se llama en cada sincronización: añade a la ficha nueva la actividad acumulada.
export function anotarActividad(rec, previo, ahora = Date.now()) {
  const hoy = diaMadrid(ahora);
  rec.act = unir(previo && (previo.act || actDeCopia(previo.copia, hoy)), actDeCopia(rec.copia, hoy));
  const prog = { ...((previo && previo.prog) || {}) };
  if (previo && !previo.prog && previo.progreso && previo.updated) prog[diaMadrid(previo.updated)] = previo.progreso.t || 0;
  prog[hoy] = rec.progreso.t || 0;
  // Solo se guardan los días en que el progreso cambia.
  rec.prog = {};
  let ultimo = null;
  for (const d of Object.keys(prog).sort()) if (prog[d] !== ultimo) { rec.prog[d] = prog[d]; ultimo = prog[d]; }
  rec.progDesde = (previo && previo.progDesde) || hoy;
}

const PERIODOS = {
  semanas: (d) => aStr(aNum(d) - ((new Date(aNum(d) * DIA).getUTCDay() + 6) % 7)),
  meses: (d) => d.slice(0, 7),
  trimestres: (d) => { const m = Number(d.slice(5, 7)), a = Number(d.slice(0, 4)); return m >= 9 ? `${a}-1` : m <= 3 ? `${a - 1}-2` : `${a - 1}-3`; },
  cursos: (d) => String(Number(d.slice(5, 7)) >= 9 ? Number(d.slice(0, 4)) : Number(d.slice(0, 4)) - 1),
};

function resumenDe(fichas, hoy, progDesde) {
  const dias = fichas.flatMap((f) => Object.keys(f.act)).filter((d) => d <= hoy).sort();
  const out = {};
  for (const [nombre, clave] of Object.entries(PERIODOS)) {
    const mapa = new Map();
    if (dias.length) for (let n = aNum(dias[0]); n <= aNum(hoy); n++) {
      const d = aStr(n), k = clave(d);
      if (!mapa.has(k)) mapa.set(k, { k, desde: d, hasta: d, activos: 0, dias: 0, tests: 0, escritas: 0, corregidas: 0, progreso: null });
      mapa.get(k).hasta = d;
    }
    for (const f of fichas) {
      const vistos = new Set();
      for (const [d, v] of Object.entries(f.act)) {
        const p = mapa.get(clave(d));
        if (!p || d > hoy) continue;
        if (!vistos.has(p.k)) { vistos.add(p.k); p.activos++; }
        p.dias++; p.tests += v.t || 0; p.escritas += v.e || 0; p.corregidas += v.c || 0;
      }
    }
    for (const p of mapa.values()) {
      if (!progDesde || p.hasta < progDesde) continue;
      const vals = fichas.map((f) => { const ds = Object.keys(f.prog).filter((d) => d <= p.hasta).sort(); return ds.length ? f.prog[ds[ds.length - 1]] : null; }).filter((x) => x !== null);
      if (vals.length) p.progreso = Math.round((vals.reduce((s, x) => s + x, 0) / vals.length) * 1000) / 1000;
    }
    out[nombre] = [...mapa.values()];
  }
  return { alumnos: fichas.length, empezadas: fichas.reduce((s, f) => s + f.empezadas, 0), ...out };
}

// Resumen para el panel: { hoy, progDesde, grupos: { "todos": …, "2º Bach A": …, "Por libre": … } }.
// "todos" es la clase entera, sin quienes usan la web por libre.
export function resumenActividad(registros, ahora = Date.now()) {
  const hoy = diaMadrid(ahora);
  const fichas = registros.map((r) => {
    const w = r.copia ? leer(r.copia, "essaysWritten", []) : [];
    return {
      grupo: r.grupo,
      act: r.act || actDeCopia(r.copia, hoy),
      prog: r.prog || (r.updated ? { [diaMadrid(r.updated)]: r.progreso.t || 0 } : {}),
      progDesde: r.progDesde || null,
      empezadas: Array.isArray(w) ? Math.min(w.length, 100) : 0,
    };
  });
  const progDesde = fichas.map((f) => f.progDesde).filter(Boolean).sort()[0] || null;
  const grupos = { todos: resumenDe(fichas.filter((f) => f.grupo !== "Por libre"), hoy, progDesde) };
  for (const g of [...new Set(fichas.map((f) => f.grupo))].sort()) grupos[g] = resumenDe(fichas.filter((f) => f.grupo === g), hoy, progDesde);
  return { hoy, progDesde, grupos };
}
