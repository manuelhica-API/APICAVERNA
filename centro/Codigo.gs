const DOMINIO_CENTRO = "g.educaand.es";
const DESTINOS_PERMITIDOS = ["https://caverna.manueldefilosofia.com"];

function doGet(e) {
  const destino = String((e && e.parameter && e.parameter.destino) || "");
  const permitido = DESTINOS_PERMITIDOS.some(d => destino === d || destino.indexOf(d + "/") === 0);
  if (!permitido || destino.indexOf("#") !== -1) return aviso("Destino no permitido.");
  const correo = String(Session.getActiveUser().getEmail() || "").toLowerCase();
  if (!correo.endsWith("@" + DOMINIO_CENTRO)) return aviso("Inicia sesión con tu cuenta del centro (@" + DOMINIO_CENTRO + ") y vuelve a intentarlo.");
  const secreto = PropertiesService.getScriptProperties().getProperty("CENTRO_SECRET");
  if (!secreto) return aviso("Falta la configuración del servicio.");
  const carga = [correo, Date.now(), Utilities.getUuid()].join("|");
  const firma = Utilities.computeHmacSha256Signature(carga, secreto).map(b => ((b + 256) % 256).toString(16).padStart(2, "0")).join("");
  const token = Utilities.base64EncodeWebSafe(carga);
  const url = destino + (destino.indexOf("?") === -1 ? "?" : "&") + "centro=" + encodeURIComponent(token) + "&firma=" + firma;
  return HtmlService.createHtmlOutput('<script>location.replace(' + JSON.stringify(url) + ');</script>');
}

function aviso(m) {
  return HtmlService.createHtmlOutput('<p style="font-family:sans-serif">' + m + '</p>');
}
