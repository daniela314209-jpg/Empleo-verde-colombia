/* Página de inicio: calcula en vivo la muestra, KPI 1 y KPI 7 para los recuadros del pie. */
document.addEventListener("DOMContentLoaded", () => {
  try {
    const totalVacantes = VACANTES_VERDES.length + TRAD_SALARIOS.length;
    const totalVerdes = VACANTES_VERDES.length;
    const ciudadesUnicas = new Set(VACANTES_VERDES.map((v) => v.ciudad)).size;
    const conSalarioNumerico = VACANTES_VERDES.filter((v) => typeof v.salario === "number").length;

    document.getElementById("stat-total").textContent = totalVacantes.toLocaleString("es-CO");
    document.getElementById("stat-verdes").textContent = totalVerdes.toLocaleString("es-CO");
    document.getElementById("stat-ciudades").textContent = ciudadesUnicas.toLocaleString("es-CO");
    document.getElementById("stat-salario").textContent = conSalarioNumerico.toLocaleString("es-CO");

    const kpi1 = calcularKPI1();
    document.getElementById("kpi1-box-valor").textContent = formatoPct(kpi1.pct);

    const kpi7 = calcularKPI7();
    const top = kpi7[0];
    document.getElementById("kpi7-box-valor").textContent = formatoPct(top.pct);
  } catch (e) {
    console.error("Error calculando cifras de Inicio:", e);
    document.querySelectorAll("[data-calculo]").forEach((el) => {
      el.textContent = "No disponible";
    });
  }
});
