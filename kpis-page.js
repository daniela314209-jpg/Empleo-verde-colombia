/*
 * Página de KPIs: calcula cada indicador en vivo y llena su tarjeta. Cada tarjeta se
 * calcula en un try/catch independiente — si una falla, esa tarjeta muestra un aviso
 * de error en vez de una cifra incorrecta; las demás siguen funcionando con normalidad.
 */

function marcarError(cardId, mensaje) {
  const card = document.getElementById(cardId);
  const resultado = card.querySelector(".kpi-resultado");
  if (resultado) resultado.remove();
  const chart = card.querySelector(".kpi-chart");
  if (chart) chart.innerHTML = "";
  const aviso = document.createElement("div");
  aviso.className = "kpi-error";
  aviso.textContent = `No se pudo calcular este indicador (${mensaje}). Ningún dato se muestra por error.`;
  card.appendChild(aviso);
}

document.addEventListener("DOMContentLoaded", () => {
  // KPI 1
  try {
    const kpi1 = calcularKPI1();
    document.getElementById("kpi1-valor").textContent = formatoPct(kpi1.pct);
    document.getElementById("kpi1-sub").textContent = `${kpi1.verdes} de ${kpi1.total.toLocaleString("es-CO")} vacantes analizadas`;
    document.getElementById("tag-kpi1").textContent = `RESULTADO · ${formatoPct(kpi1.pct)}`;
    document.getElementById("btn-kpi1").addEventListener("click", () => {
      abrirDrilldown("Todas las vacantes verdes", () => true);
    });
  } catch (e) { marcarError("card-kpi1", e.message); }

  // KPI 2
  try {
    const kpi2 = calcularKPI2();
    const chart = document.getElementById("chart-kpi2");
    const ratio = Math.min((kpi2.avgVerde / kpi2.avgTrad) * 100, 100);
    chart.innerHTML = `
      <div class="chart-donut">
        <svg viewBox="0 0 120 120" class="chart-donut-svg">
          <circle cx="60" cy="60" r="45" fill="none" stroke="#E5E5E5" stroke-width="16"></circle>
          <circle cx="60" cy="60" r="45" fill="none" stroke="#365953" stroke-width="16"
            stroke-dasharray="${(ratio / 100) * 2 * Math.PI * 45} ${2 * Math.PI * 45}"
            transform="rotate(-90 60 60)"></circle>
        </svg>
        <div class="chart-donut-centro"><strong>${formatoPct(ratio, 0)}</strong><span>Verde / Trad.</span></div>
      </div>
      <div class="chart-leyenda">
        <button type="button" class="leyenda-item" id="kpi2-bar-verde">
          <span class="leyenda-punto" style="background:#365953"></span>Empleos verdes (n=${kpi2.nVerde}) — ${formatoMillones(kpi2.avgVerde)}
        </button>
        <span class="leyenda-item" style="cursor:default;">
          <span class="leyenda-punto" style="background:#D2D2D2"></span>Empleos tradicionales (n=${kpi2.nTrad}) — ${formatoMillones(kpi2.avgTrad)}
        </span>
      </div>`;
    document.getElementById("tag-kpi2").textContent = `RESULTADO · ${kpi2.brechaPct >= 0 ? "+" : ""}${kpi2.brechaPct.toFixed(1).replace(".", ",")} %`;
    chart.querySelector("#kpi2-bar-verde").addEventListener("click", () => {
      abrirDrilldown("Empleos verdes con salario numérico", (v) => typeof v.salario === "number");
    });
  } catch (e) { marcarError("card-kpi2", e.message); }

  // KPI 3
  try {
    const kpi3 = calcularKPI3();
    renderBarrasH(document.getElementById("chart-kpi3"), kpi3, (item) => {
      abrirDrilldown(`Nivel educativo: ${item.categoria}`, (v) => v.educacion === item.categoria);
    });
  } catch (e) { marcarError("card-kpi3", e.message); }

  // KPI 4
  try {
    const kpi4 = calcularKPI4();
    renderBarrasH(document.getElementById("chart-kpi4"), kpi4, (item) => {
      abrirDrilldown(`Tipo de contrato: ${item.categoria}`, (v) => v.contrato === item.categoria);
    });
  } catch (e) { marcarError("card-kpi4", e.message); }

  // KPI 5
  try {
    const kpi5 = calcularKPI5();
    renderBarrasH(document.getElementById("chart-kpi5"), kpi5, (item) => {
      abrirDrilldown(`Sector económico: ${item.categoria}`, (v) => (v.sector || "Sin sector declarado") === item.categoria);
    });
  } catch (e) { marcarError("card-kpi5", e.message); }

  // KPI 6
  try {
    const kpi6 = calcularKPI6();
    const chart = document.getElementById("chart-kpi6");
    chart.innerHTML = `
      <div class="kpi6-resumen">
        <span class="kpi6-valor">${kpi6.promedio.toFixed(2).replace(".", ",")}</span>
        <span class="kpi6-valor-caption">palabras clave por vacante</span>
      </div>
      <div class="progreso">
        <div class="progreso-header"><span>Cobertura de la muestra</span><span class="progreso-valor">${formatoPct(kpi6.cobertura, 2)}</span></div>
        <div class="progreso-track"><div class="progreso-fill" style="width:${kpi6.cobertura}%"></div></div>
      </div>
      <div class="top10-wrap">
        <p class="dd-eyebrow">TOP 10 · CATEGORÍAS DE HABILIDAD VERDE</p>
        <div class="top10-scroll">
          <table class="top10-tabla">
            <thead><tr><th>#</th><th>Categoría</th><th>Vac.</th><th>%</th></tr></thead>
            <tbody>
              ${kpi6.top10.map((item, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>${item.categoria}</td>
                  <td>${item.n}</td>
                  <td>${formatoPct(item.pct, 1)}</td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
  } catch (e) { marcarError("card-kpi6", e.message); }

  // KPI 7
  try {
    const kpi7 = calcularKPI7();
    renderBarrasV(document.getElementById("chart-kpi7"), kpi7, (item) => {
      abrirDrilldown(`Etiqueta ambiental: ${item.categoria}`, (v) => v.etiqueta === item.categoria);
    });
  } catch (e) { marcarError("card-kpi7", e.message); }

  // KPI 9
  try {
    const kpi9 = calcularKPI9();
    const top = kpi9[0];
    renderDona(document.getElementById("chart-kpi9"), kpi9, top.categoria.toUpperCase(), formatoPct(top.pct, 0), (item) => {
      abrirDrilldown(`Modalidad: ${item.categoria}`, (v) => v.modalidad === item.categoria);
    });
  } catch (e) { marcarError("card-kpi9", e.message); }

  // KPI 10
  try {
    const kpi10 = calcularKPI10();
    renderSemaforo(document.getElementById("chart-kpi10"), kpi10, (item) => {
      abrirDrilldown(`Confianza de clasificación: ${item.etiqueta}`, (v) => {
        if (typeof v.confianza !== "number") return false;
        if (item.banda === "verde") return v.confianza >= 0.85;
        if (item.banda === "amarillo") return v.confianza >= 0.5 && v.confianza < 0.85;
        return v.confianza < 0.5;
      });
    });
  } catch (e) { marcarError("card-kpi10", e.message); }

  // KPI 8 (mapa)
  try {
    const kpi8 = calcularKPI8();
    renderMapaRegiones(document.getElementById("chart-kpi8"), kpi8, (region, ciudadItem) => {
      abrirDrilldown(`${ciudadItem.categoria} (${region.region})`, (v) => v.ciudad === ciudadItem.categoria);
    });
  } catch (e) { marcarError("card-kpi8", e.message); }
});
