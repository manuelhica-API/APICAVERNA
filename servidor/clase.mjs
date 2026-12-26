// Caverna · clase opcional y panel del profesor, con inicio de sesión con Google (cuenta del centro).
// El alumno entra con su cuenta @g.educaand.es; el servidor comprueba el token con Google,
// identifica al alumno por su correo (guardado como hash) y devuelve una sesión firmada.
// Variables de entorno:
//   SESION_SECRET   (obligatoria, secreta) texto aleatorio largo para firmar las sesiones
//   PROFE_CLAVE     (obligatoria)          contraseña del panel del profesor (#profe)
//   CODIGO_CLASE    (recomendada)          código que el alumno introduce para unirse
//   GOOGLE_CLIENT_ID (opcional)            por defecto, el ID de cliente de Caverna
//   DOMINIO_CLASE   (opcional)             por defecto g.educaand.es
//   GRUPOS          (opcional)             grupos separados por comas

import { anotarActividad, resumenActividad } from "./actividad.mjs";

const GOOGLE_CLIENT_ID_DEF = "74349875926-s1bbftpv8lh1ufpq3nsp5t7iteg2o3rf.apps.googleusercontent.com";

const json = (status, body) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json; charset=utf-8" } });

const limpia = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, n);
const idOk = (s) => typeof s === "string" && /^[\w-]{8,64}$/.test(s);
const num = (x) => (typeof x === "number" && isFinite(x) ? Math.max(0, Math.min(1, x)) : null);
const COPIA_MAX_CHARS = 4000000;

const hex = (buf) => [...new Uint8Array(buf)].map((x) => x.toString(16).padStart(2, "0")).join("");
async function sha256hex(texto) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto)));
}
async function firmar(texto, secreto) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(secreto), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return hex(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(texto)));
}

// Comprueba el token de Google y devuelve el correo, o null si no es válido.
// Con libre = true vale cualquier cuenta de Google verificada (por libre). Si no, solo la del centro.
async function correoDeGoogle(idtoken, env, libre) {
  const r = await fetch("https://oauth2.googleapis.com/tokeninfo?id_token=" + encodeURIComponent(idtoken));
  if (!r.ok) return null;
  const t = await r.json();
  const dominio = (env.DOMINIO_CLASE || "g.educaand.es").toLowerCase();
  const correo = String(t.email || "").toLowerCase();
  const valido =
    t.aud === (env.GOOGLE_CLIENT_ID || GOOGLE_CLIENT_ID_DEF) &&
    ["accounts.google.com", "https://accounts.google.com"].includes(t.iss) &&
    (t.email_verified === true || t.email_verified === "true") &&
    (libre || correo.endsWith("@" + dominio)) &&
    Number(t.exp) * 1000 > Date.now();
  return valido ? correo : null;
}

// Devuelve { id, sesion } si la petición trae una sesión válida o un token de Google válido; si no, null.
async function identificar(b, env) {
  if (!env.SESION_SECRET) return null;
  if (typeof b.sesion === "string") {
    const [id, firma] = b.sesion.split(".");
    if (idOk(id) && firma && firma === (await firmar(id, env.SESION_SECRET))) return { id, sesion: b.sesion };
    return null;
  }
  if (typeof b.centro === "string") return identificarCentro(b, env);
  if (typeof b.idtoken === "string") {
    const correo = await correoDeGoogle(b.idtoken, env, b.libre === true);
    if (!correo) return null;
    const id = await sha256hex(correo);
    return { id, sesion: id + "." + (await firmar(id, env.SESION_SECRET)) };
  }
  return null;
}

// Entrada con la cuenta del centro vía Apps Script: { centro: base64(correo|tiempo|azar), firma: HMAC-SHA256 }.
// Caduca a los 5 minutos y solo acepta correos del dominio del centro.
async function identificarCentro(b, env) {
  if (!env.CENTRO_SECRET || typeof b.firma !== "string") return null;
  let carga;
  try { carga = atob(b.centro.replace(/-/g, "+").replace(/_/g, "/")); } catch { return null; }
  const partes = carga.split("|");
  if (partes.length !== 3) return null;
  const correo = partes[0].toLowerCase();
  const dominio = (env.DOMINIO_CLASE || "g.educaand.es").toLowerCase();
  const edad = Date.now() - Number(partes[1]);
  if (!(edad >= 0 && edad < 5 * 60 * 1000)) return null;
  if (!correo.endsWith("@" + dominio)) return null;
  if (b.firma !== (await firmar(carga, env.CENTRO_SECRET))) return null;
  const id = await sha256hex(correo);
  return { id, sesion: id + "." + (await firmar(id, env.SESION_SECRET)) };
}

// Aciertos en preguntas de vídeo: { idVideo: { ok, r (contestadas), n (total) } }.
function vqLimpio(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const out = {};
  const n = (y) => (Number.isInteger(y) ? Math.max(0, Math.min(99, y)) : 0);
  for (const [k, v] of Object.entries(x).slice(0, 30)) {
    if (!/^[\w-]{6,20}$/.test(k) || !v || typeof v !== "object") continue;
    out[k] = { ok: n(v.ok), r: n(v.r), n: n(v.n) };
  }
  return Object.keys(out).length ? out : null;
}

function progresoLimpio(p) {
  if (!p || typeof p !== "object") return null;
  const au = {};
  for (const [k, v] of Object.entries(p.au || {}).slice(0, 8)) {
    if (!/^[a-z]{3,12}$/.test(k) || !v) continue;
    au[k] = { v: num(v.v), te: typeof v.te === "number" ? Math.max(0, Math.min(10, v.te)) : null };
  }
  return {
    vq: vqLimpio(p.vq),
    est: Array.isArray(p.est) ? p.est.slice(0, 6).map((x) => (typeof x === "number" && isFinite(x) ? Math.max(0, Math.min(1, x)) : 0)) : null,
    t: num(p.t), th: num(p.th), tx: num(p.tx), te: num(p.te), ds: num(p.ds),
    via: ["a", "b", "both"].includes(p.via) ? p.via : "a",
    st: Number.isInteger(p.st) ? Math.max(0, Math.min(20, p.st)) : 0,
    rc: Number.isInteger(p.rc) ? Math.max(0, Math.min(999, p.rc)) : 0,
    rcm: Number.isInteger(p.rcm) ? Math.max(0, Math.min(999, p.rcm)) : 0,
    ins: Number.isInteger(p.ins) ? Math.max(0, Math.min(50, p.ins)) : 0,
    pr: Array.isArray(p.pr) ? p.pr.filter((x) => typeof x === "string" && /^[a-z0-9-]{2,20}$/.test(x)).slice(0, 10) : [],
    au,
  };
}

// Copia del progreso: un objeto clave→texto (cada valor es el JSON que la web guarda en el navegador).
function copiaLimpia(c) {
  if (!c || typeof c !== "object" || Array.isArray(c)) return null;
  const out = {};
  let total = 0;
  for (const [k, v] of Object.entries(c).slice(0, 80)) {
    if (!/^[\w-]{1,40}$/.test(k) || typeof v !== "string") continue;
    total += v.length;
    if (total > COPIA_MAX_CHARS) break;
    out[k] = v;
  }
  return Object.keys(out).length ? out : null;
}

// Configuración de aperturas: { "ruta": { a: boolean, f: "AAAA-MM-DD" | null } }, y para un grupo "1º A|ruta".
// Ruta = "filosofo", "filosofo/teoria", "filosofo/teoria/seccion", "filosofo/textos", "filosofo/video/n".
const CLAVE_APERTURAS = "config:aperturas";
function aperturasLimpias(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return null;
  const out = {};
  for (const [k, v] of Object.entries(x).slice(0, 400)) {
    const partes = k.split("|");
    const ruta = partes[partes.length - 1];
    if (partes.length > 2 || !/^[\w\/-]{1,80}$/.test(ruta)) continue;
    if (partes.length === 2 && !/^[^|]{1,12}$/.test(partes[0])) continue;
    if (!v || typeof v !== "object") continue;
    const f = typeof v.f === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v.f) ? v.f : null;
    out[k] = { a: v.a !== false, f };
  }
  return out;
}

// Ficha personal (nombre, curso y foto): va en su propia clave, así sobrevive a "salir" y no sale en el progreso.
const FOTO_MAX_CHARS = 120000;
function perfilLimpio(b) {
  const texto = (v, n) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, "").trim().slice(0, n) : "");
  let foto = "";
  if (typeof b.foto === "string" && b.foto) {
    if (b.foto.length > FOTO_MAX_CHARS || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(b.foto)) return null;
    foto = b.foto;
  }
  return { nombre: texto(b.nombre, 40), curso: texto(b.curso, 30), foto };
}

const NO_SESION = "Inicia sesión con tu cuenta del centro";

export async function clase(req, env, store) {
  if (req.method !== "POST") return json(405, { error: "Método no permitido" });
  let b;
  try { b = await req.json(); } catch { return json(400, { error: "Petición no válida" }); }
  const codigoClase = env.CODIGO_CLASE || "";
  const grupos = (env.GRUPOS || "2º Bach A").split(",").map((g) => limpia(g, 12)).filter(Boolean);
  // El código solo es necesario para unirse a una clase; los alumnos "por libre" no lo necesitan.
  const codigoOk = () => !codigoClase || b.codigo === codigoClase || b.libre === true;

  if (b.action === "grupos") return json(200, { ok: true, grupos });

  if (b.action === "sync") {
    if (!codigoOk()) return json(403, { error: "Código de clase incorrecto" });
    const yo = await identificar(b, env);
    if (!yo) return json(401, { error: NO_SESION });
    const previo = await store.get(yo.id);
    // Alias y grupo quedan fijos una vez elegidos; solo cambian si el alumno lo pide (b.cambiar).
    const fijos = previo && previo.alias && previo.grupo && b.cambiar !== true;
    const alias = fijos ? previo.alias : limpia(b.alias, 24);
    const grupo = fijos ? previo.grupo : b.libre === true ? "Por libre" : limpia(b.grupo, 12);
    const progreso = progresoLimpio(b.progreso);
    if (!alias || !grupo || !progreso) return json(400, { error: "Faltan datos" });
    if (!fijos && grupo !== "Por libre" && grupos.length && !grupos.includes(grupo)) return json(400, { error: "Ese grupo no existe" });
    // Si el dispositivo no tiene copia (está vacío), se conserva la que ya había en el servidor.
    const copia = copiaLimpia(b.copia) || (previo && previo.copia) || null;
    const rec = { id: yo.id, alias, grupo, progreso, updated: Date.now() };
    if (copia) rec.copia = copia;
    anotarActividad(rec, previo);
    await store.set(yo.id, rec);
    return json(200, { ok: true, id: yo.id, sesion: yo.sesion, alias, grupo });
  }

  if (b.action === "restaurar") {
    if (!codigoOk()) return json(403, { error: "Código de clase incorrecto" });
    const yo = await identificar(b, env);
    if (!yo) return json(401, { error: NO_SESION });
    const rec = await store.get(yo.id);
    return json(200, { ok: true, id: yo.id, sesion: yo.sesion, alias: rec ? rec.alias : null, grupo: rec ? rec.grupo : null, copia: rec && rec.copia ? rec.copia : null });
  }

  if (b.action === "salir") {
    if (codigoClase && b.codigo !== codigoClase && b.libre !== true) return json(403, { error: "Código de clase incorrecto" });
    const yo = await identificar(b, env);
    if (!yo) return json(401, { error: NO_SESION });
    await store.del(yo.id);
    return json(200, { ok: true });
  }

  // Aperturas de contenido: lectura pública (cualquiera) y escritura solo con la clave del profesor.
  // Sin configuración guardada, todo está abierto. El registro no tiene "progreso", así no sale en el panel.
  if (b.action === "aperturas") {
    const rec = await store.get(CLAVE_APERTURAS);
    return json(200, { ok: true, aperturas: rec && rec.aperturas ? rec.aperturas : {} });
  }

  if (b.action === "guardarAperturas") {
    const clave = env.PROFE_CLAVE || "";
    if (!clave || b.clave !== clave) return json(403, { error: "Contraseña incorrecta" });
    const limpio = aperturasLimpias(b.aperturas);
    if (limpio === null) return json(400, { error: "Configuración no válida" });
    await store.set(CLAVE_APERTURAS, { id: CLAVE_APERTURAS, aperturas: limpio, updated: Date.now() });
    return json(200, { ok: true, aperturas: limpio });
  }

  if (b.action === "perfilGuardar") {
    const yo = await identificar(b, env);
    if (!yo) return json(401, { error: NO_SESION });
    const p = perfilLimpio(b);
    if (!p) return json(400, { error: "Foto no válida" });
    await store.set("perfil:" + yo.id, { id: "perfil:" + yo.id, ...p, updated: Date.now() });
    return json(200, { ok: true });
  }

  if (b.action === "perfilLeer") {
    const yo = await identificar(b, env);
    if (!yo) return json(401, { error: NO_SESION });
    const rec = await store.get("perfil:" + yo.id);
    return json(200, { ok: true, perfil: rec ? { nombre: rec.nombre || "", curso: rec.curso || "", foto: rec.foto || "" } : null });
  }

  if (b.action === "panel") {
    const clave = env.PROFE_CLAVE || "";
    if (!clave || b.clave !== clave) return json(403, { error: "Contraseña incorrecta" });
    const registros = (await store.all()).filter((x) => x && x.progreso);
    // Los días de actividad de cada alumno no salen del servidor: el panel recibe solo totales.
    const alumnos = await Promise.all(registros
      .map(async ({ copia, act, prog, progDesde, ...resto }) => {
        const p = await store.get("perfil:" + resto.id);
        return p ? { ...resto, perfil: { nombre: p.nombre || "", curso: p.curso || "", foto: p.foto || "" } } : resto;
      }));
    return json(200, { ok: true, alumnos, actividad: resumenActividad(registros) });
  }

  return json(400, { error: "Acción desconocida" });
}
