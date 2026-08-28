/*
 * Drill-down: clic en cualquier categoría/segmento de un KPI abre esta tabla con las
 * vacantes verdes de esa categoría. Opera siempre sobre VACANTES_VERDES (56), nunca sobre
 * los tradicionales. Sin umbral de supresión por muestra chica salvo el caso límite: si tras
 * filtrar quedan 0 o 1 registros, se muestra un mensaje en vez de una tabla.
 */

function crearModalDrilldown() {
  if (document.getElementById("drilldown-overlay")) return;
  const overlay = document.createElement("div");
  overlay.id = "drilldown-overlay";
  overlay.className = "dd-overlay";
  overlay.innerHTML = `
    <div class="dd-modal" role="dialog" aria-modal="true" aria-labelledby="dd-titulo">
      <div class="dd-header">
        <div>
          <p class="dd-eyebrow">VACANTES VERDES</p>
          <h3 id="dd-titulo" class="dd-titulo"></h3>
          <p class="dd-subtitulo"></p>
        </div>
        <button type="button" class="dd-cerrar" aria-label="Cerrar">✕</button>
      </div>
      <div class="dd-body"></div>
    </div>`;
  document.body.appendChild(overlay);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) cerrarDrilldown();
  });
  overlay.querySelector(".dd-cerrar").addEventListener("click", cerrarDrilldown);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarDrilldown();
  });
}

function cerrarDrilldown() {
  const overlay = document.getElementById("drilldown-overlay");
  if (overlay) overlay.classList.remove("dd-abierto");
  document.body.classList.remove("dd-bloqueado");
}

function abrirDrilldown(titulo, filtroFn) {
  crearModalDrilldown();
  const overlay = document.getElementById("drilldown-overlay");
  const filtradas = VACANTES_VERDES.filter(filtroFn);

  overlay.querySelector("#dd-titulo").textContent = titulo;
  const subtitulo = overlay.querySelector(".dd-subtitulo");
  const body = overlay.querySelector(".dd-body");

  if (filtradas.length <= 1) {
    subtitulo.textContent = "";
    body.innerHTML = `<p class="dd-vacio">No se muestra el detalle: tras aplicar este filtro queda una muestra insuficiente (${filtradas.length} ${filtradas.length === 1 ? "registro" : "registros"}).</p>`;
  } else {
    subtitulo.textContent = `${filtradas.length} vacantes verdes`;
    body.innerHTML = tablaVacantes(filtradas);
  }

  overlay.classList.add("dd-abierto");
  document.body.classList.add("dd-bloqueado");
}

function tablaVacantes(vacantes) {
  const filas = vacantes
    .map(
      (v) => `
      <tr>
        <td>${escapeHtml(v.titulo)}</td>
        <td>${escapeHtml(v.ciudad)}</td>
        <td>${escapeHtml(v.sector || "Sin sector declarado")}</td>
        <td>${escapeHtml(v.salario === null ? "Salario confidencial" : formatoMillones(v.salario))}</td>
        <td>${escapeHtml(v.resumen)}</td>
        <td>${escapeHtml(v.educacion)}</td>
        <td>${escapeHtml(v.modalidad)}</td>
      </tr>`
    )
    .join("");
  return `
    <div class="dd-tabla-wrap">
      <table class="dd-tabla">
        <thead>
          <tr>
            <th>Cargo</th>
            <th>Ciudad</th>
            <th>Sector económico</th>
            <th>Salario</th>
            <th>Qué debe hacer</th>
            <th>Educación</th>
            <th>Modalidad</th>
          </tr>
        </thead>
        <tbody>${filas}</tbody>
      </table>
    </div>`;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}
