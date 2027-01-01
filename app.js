"use strict";
const $ = (id) => document.getElementById(id);
const porId = new Map(DOCUMENTOS.map((d) => [d.id, d]));
const marcados = new Set();
const CANALES = [["telegram", "Telegram"], ["correo", "Outlook"], ["qr", "QR"]];

const base = new URL(CONFIG.urlPublica || "./", location.href.split(/[?#]/)[0]).href;
const esLocal = !/^https?:/.test(base) || /^(localhost|127\.|\[::1\]|.*\.local$)/.test(new URL(base).hostname);
const referencia = (d, palabra) => (d.modelo ? ` (${palabra} ${d.modelo})` : "");
const urlPdf = (d) => new URL("documentos/" + encodeURIComponent(d.archivo), base).href;

// Un documento: enlace directo al PDF. Todos: la portada. Varios: la portada filtrada.
function urlConjunto(docs) {
  if (docs.length === 1) return urlPdf(docs[0]);
  if (docs.length === DOCUMENTOS.length) return base;
  return base + "?d=" + docs.map((d) => d.id).join(",");
}

/* ---------- Lista ---------- */
function crear(etiqueta, props = {}, ...hijos) {
  const e = Object.assign(document.createElement(etiqueta), props);
  e.append(...hijos);
  return e;
}

function botonesCanal(obtenerDocs, sufijo) {
  return CANALES.map(([canal, nombre]) => {
    const b = crear("button", { type: "button", className: "boton", textContent: nombre });
    b.setAttribute("aria-label", `${nombre}: ${sufijo}`);
    b.addEventListener("click", () => abrir(canal, obtenerDocs()));
    return b;
  });
}

function filaDocumento(d) {
  const casilla = crear("input", { type: "checkbox", className: "marca" });
  casilla.setAttribute("aria-label", "Marcar " + d.titulo);
  casilla.addEventListener("change", () => {
    casilla.checked ? marcados.add(d.id) : marcados.delete(d.id);
    pintarBarra();
  });
  const enlace = crear("a", { href: "documentos/" + encodeURIComponent(d.archivo), target: "_blank", rel: "noopener", textContent: d.titulo });
  enlace.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; // abrir en otra pestaña sigue disponible
    e.preventDefault();
    abrirVisor(d);
  });
  return crear("article", { className: "doc" },
    crear("span", { className: "modelo", textContent: d.modelo ? "Mod. " + d.modelo : "Esquema" }),
    crear("label", { className: "casilla" }, casilla),
    crear("div", { className: "texto" },
      crear("h4", {}, enlace),
      crear("p", { textContent: `${d.detalle} PDF, ${d.paginas} ${d.paginas === 1 ? "página" : "páginas"}.` })),
    crear("div", { className: "acciones" }, ...botonesCanal(() => [d], d.titulo)));
}

// Dos secciones, impresos (con número de modelo) y esquemas, cada una agrupada por temas.
function pintarLista(docs) {
  $("lista").replaceChildren(
    ...seccion("Modelos de impresos", docs.filter((d) => d.modelo)),
    ...seccion("Esquemas", docs.filter((d) => !d.modelo)));
}

function seccion(titulo, docs) {
  if (!docs.length) return [];
  const grupos = new Map();
  docs.forEach((d) => grupos.set(d.grupo, [...(grupos.get(d.grupo) || []), d]));
  return [crear("section", { className: "seccion" },
    crear("h2", { textContent: titulo }),
    ...[...grupos].map(([nombre, ds]) =>
      crear("section", { className: "grupo" }, crear("h3", { textContent: nombre }), ...ds.map(filaDocumento))))];
}

function pintarBarra() {
  $("barra").hidden = marcados.size === 0;
  $("cuenta").textContent = marcados.size === 1 ? "1 documento marcado" : `${marcados.size} documentos marcados`;
}

/* ---------- Diálogo ---------- */
let canalActual, docsBase, docsActuales, adjuntos = null, turno = 0;

function abrir(canal, docs) {
  canalActual = canal;
  docsBase = docs;
  const pareja = docs.length === 1 && porId.get(docs[0].acompana);
  $("d-junto").hidden = !pareja;
  $("d-junto-casilla").checked = false;
  if (pareja) $("d-junto").querySelector("span").textContent = `Incluir también: ${pareja.titulo}${referencia(pareja, "mod.")}`;

  $("d-titulo").textContent = { telegram: "Enviar por Telegram", correo: "Enviar por Outlook", qr: "Código QR" }[canal];
  $("d-envio").hidden = canal === "qr";
  $("d-qr").hidden = canal !== "qr";
  $("d-aviso").hidden = !esLocal;
  $("d-destino").value = "";
  $("d-error").textContent = "";
  $("d-destino").hidden = $("d-destino-txt").hidden = canal !== "correo";
  $("d-nota-telegram").hidden = canal !== "telegram";
  $("d-enviar").textContent = canal === "correo" ? "Abrir Outlook" : "Abrir Telegram";
  actualizar();
  $("dialogo").showModal();
}

function actualizar() {
  docsActuales = $("d-junto-casilla").checked ? [...docsBase, porId.get(docsBase[0].acompana)] : docsBase;
  $("d-docs").replaceChildren(...docsActuales.map((d) => crear("li", { textContent: d.titulo + referencia(d, "mod.") })));
  if (canalActual === "qr") return pintarQR();
  const saludo = docsActuales.length === 1 ? "Hola, aquí tienes el documento:" : "Hola, aquí tienes los documentos:";
  // Telegram recibe el enlace aparte y lo coloca él mismo delante del texto.
  $("d-mensaje").value = canalActual === "telegram"
    ? [saludo, ...docsActuales.map((d) => `${d.titulo}${referencia(d, "modelo")}`)].join("\n")
    : [saludo, ...docsActuales.map((d) => `${d.titulo}${referencia(d, "modelo")}\n${urlPdf(d)}`)].join("\n\n");
  prepararAdjuntos();
}

// Los PDF se cargan al abrir el diálogo: el navegador exige que compartir responda al toque sin esperas.
async function prepararAdjuntos() {
  const mio = ++turno;
  adjuntos = null;
  $("d-adjuntar").hidden = $("d-nota").hidden = true;
  if (!navigator.canShare) return;
  try {
    const archivos = await Promise.all(docsActuales.map(async (d) => {
      const r = await fetch("documentos/" + encodeURIComponent(d.archivo));
      if (!r.ok) throw new Error(r.status);
      return new File([await r.blob()], d.archivo, { type: "application/pdf" });
    }));
    if (mio !== turno || !navigator.canShare({ files: archivos })) return;
    adjuntos = archivos;
    $("d-adjuntar").textContent = archivos.length === 1 ? "Enviar el PDF adjunto" : "Enviar los PDF adjuntos";
    $("d-adjuntar").hidden = $("d-nota").hidden = false;
  } catch { /* sin adjuntos queda el envío por enlace */ }
}

function enviar(ev) {
  ev.preventDefault();
  const destino = $("d-destino").value.trim();
  const mensaje = encodeURIComponent($("d-mensaje").value);
  $("d-error").textContent = "";
  if (canalActual === "telegram") {
    window.open(`https://t.me/share/url?url=${encodeURIComponent(urlConjunto(docsActuales))}&text=${mensaje}`, "_blank", "noopener");
  } else {
    if (destino && !$("d-destino").checkValidity()) return fallo("Revisa la dirección: debe ser como nombre@ejemplo.es.");
    const asunto = docsActuales.length === 1 ? docsActuales[0].titulo : "Documentos solicitados";
    const datos = `to=${encodeURIComponent(destino)}&subject=${encodeURIComponent(asunto)}&body=${mensaje}`;
    if (/Android|iPhone|iPad/.test(navigator.userAgent)) {
      location.href = "ms-outlook://compose?" + datos;
    } else {
      const web = CONFIG.outlook === "personal" ? "https://outlook.live.com/mail/0/" : "https://outlook.office.com/mail/";
      window.open(`${web}deeplink/compose?${datos}`, "_blank", "noopener");
    }
  }
}

function fallo(texto) {
  $("d-error").textContent = texto;
  $("d-destino").focus();
}

function pintarQR() {
  const url = urlConjunto(docsActuales);
  const matriz = generarQR(url);
  const margen = 4, escala = 16, lado = (matriz.length + 2 * margen) * escala;
  const lienzo = $("d-canvas"), c = lienzo.getContext("2d");
  lienzo.width = lienzo.height = lado;
  c.fillStyle = "#fff";
  c.fillRect(0, 0, lado, lado);
  c.fillStyle = "#000";
  matriz.forEach((fila, y) => fila.forEach((oscuro, x) => {
    if (oscuro) c.fillRect((x + margen) * escala, (y + margen) * escala, escala, escala);
  }));
  $("d-url").textContent = url;
}

function tituloConjunto() {
  if (docsActuales.length === 1) return docsActuales[0].titulo;
  return docsActuales.length === DOCUMENTOS.length ? "Documentos de montes y medio ambiente" : docsActuales.map((d) => d.titulo).join(" · ");
}

async function copiar() {
  const b = $("d-copiar");
  try {
    await navigator.clipboard.writeText($("d-url").textContent);
    b.textContent = "Enlace copiado";
  } catch {
    getSelection().selectAllChildren($("d-url"));
    b.textContent = "Copia el enlace marcado";
  }
  setTimeout(() => { b.textContent = "Copiar enlace"; }, 2500);
}

function descargarPng() {
  const nombre = docsActuales.length === 1 ? docsActuales[0].archivo.replace(/\.pdf$/i, "") : "Documentos";
  crear("a", { href: $("d-canvas").toDataURL("image/png"), download: `QR_${nombre}.png` }).click();
}

async function imprimir() {
  const cartel = $("cartel"), img = cartel.querySelector("img");
  cartel.querySelector("h2").textContent = tituloConjunto();
  cartel.querySelector("small").textContent = $("d-url").textContent;
  img.src = $("d-canvas").toDataURL("image/png");
  await img.decode();
  document.body.classList.add("imprime-cartel");
  print();
}
addEventListener("afterprint", () => document.body.classList.remove("imprime-cartel"));

/* ---------- Visor de PDF ---------- */
let tareaPdf = null, turnoVisor = 0;

async function abrirVisor(d) {
  const mio = ++turnoVisor;
  const ruta = new URL("documentos/" + encodeURIComponent(d.archivo), document.baseURI).href;
  const zona = $("v-paginas");
  $("v-titulo").textContent = d.titulo;
  $("v-descargar").href = ruta;
  $("v-descargar").download = d.archivo;
  zona.replaceChildren(crear("p", { textContent: "Cargando el documento…" }));
  $("visor").showModal();
  zona.scrollTop = 0;
  history.pushState({ visor: true }, ""); // así el botón Atrás del móvil cierra el visor
  // Con index.html abierto sin servidor, el navegador bloquea PDF.js: se usa su propio visor.
  if (location.protocol === "file:") return mostrarNativo(d, ruta);
  try {
    const pdfjs = await import("./pdfjs/pdf.min.mjs");
    if (mio !== turnoVisor) return;
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs/pdf.worker.min.mjs", document.baseURI).href;
    tareaPdf = pdfjs.getDocument({ url: ruta, standardFontDataUrl: new URL("pdfjs/standard_fonts/", document.baseURI).href });
    const pdf = await tareaPdf.promise;
    if (mio === turnoVisor) zona.replaceChildren();
    for (let n = 1; n <= pdf.numPages && mio === turnoVisor; n++) {
      const pagina = await pdf.getPage(n);
      const ancho = Math.min(zona.clientWidth, 896) * Math.max(2, devicePixelRatio || 1);
      const vista = pagina.getViewport({ scale: Math.min(ancho, 2000) / pagina.getViewport({ scale: 1 }).width });
      const lienzo = crear("canvas", { width: Math.round(vista.width), height: Math.round(vista.height) });
      lienzo.setAttribute("role", "img");
      lienzo.setAttribute("aria-label", `Página ${n} de ${pdf.numPages}`);
      if (mio !== turnoVisor) return;
      zona.append(lienzo);
      await pagina.render({ canvasContext: lienzo.getContext("2d"), viewport: vista }).promise;
    }
  } catch (e) {
    if (mio !== turnoVisor) return; // se cerró mientras cargaba
    console.error(e);
    mostrarNativo(d, ruta);
  }
}

function mostrarNativo(d, ruta) {
  $("v-paginas").replaceChildren(navigator.pdfViewerEnabled
    ? crear("iframe", { src: ruta, title: d.titulo })
    : crear("p", { textContent: "No se ha podido mostrar el documento aquí. Pulsa «Descargar» para abrirlo." }));
}

// Cerrar = retroceder en el historial; el visor se cierra al completarse, así nunca se retrocede dos veces.
let retrocediendo = false;
function cerrarVisor() {
  if (retrocediendo) return;
  if (!history.state?.visor) return $("visor").close();
  retrocediendo = true;
  history.back();
}
$("v-cerrar").addEventListener("click", cerrarVisor);
$("visor").addEventListener("cancel", (e) => { e.preventDefault(); cerrarVisor(); }); // tecla Esc
$("visor").addEventListener("close", () => {
  turnoVisor++;
  tareaPdf?.destroy();
  tareaPdf = null;
  $("v-paginas").replaceChildren();
});
addEventListener("popstate", () => {
  retrocediendo = false;
  if ($("visor").open) $("visor").close();
});
if (history.state?.visor) history.replaceState(null, "");

/* ---------- Arranque ---------- */
const pedidos = (new URLSearchParams(location.search).get("d") || "").split(",").map((id) => porId.get(id)).filter(Boolean);
if (pedidos.length) {
  $("titulo").textContent = "Documentos que te han enviado";
  $("intro").textContent = "Toca el nombre de un documento para abrirlo o descargarlo.";
  $("qr-todos").hidden = true;
  $("ver-todos").hidden = false;
}
pintarLista(pedidos.length ? [...new Set(pedidos)] : DOCUMENTOS);
$("barra-acciones").append(...botonesCanal(() => DOCUMENTOS.filter((d) => marcados.has(d.id)), "documentos marcados"));
$("qr-todos").addEventListener("click", () => abrir("qr", DOCUMENTOS));
$("desmarcar").addEventListener("click", () => {
  marcados.clear();
  document.querySelectorAll(".marca").forEach((c) => { c.checked = false; });
  pintarBarra();
});
$("d-cerrar").addEventListener("click", () => $("dialogo").close());
$("dialogo").addEventListener("click", (e) => { if (e.target === $("dialogo")) $("dialogo").close(); });
$("d-junto-casilla").addEventListener("change", actualizar);
$("d-envio").addEventListener("submit", enviar);
$("d-adjuntar").addEventListener("click", () => adjuntos && navigator.share({ files: adjuntos }).catch((e) => {
  if (e.name !== "AbortError") $("d-error").textContent = "No se ha podido adjuntar. Usa el envío por enlace.";
}));
$("d-copiar").addEventListener("click", copiar);
$("d-png").addEventListener("click", descargarPng);
$("d-imprimir").addEventListener("click", imprimir);
