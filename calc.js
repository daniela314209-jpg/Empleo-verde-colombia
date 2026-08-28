/*
 * Motor de cálculo de los 10 KPIs. Todas las funciones leen VACANTES_VERDES / TRAD_SALARIOS
 * (js/data.js) en el momento de la llamada — ninguna cifra viene precalculada ni hardcodeada,
 * con una única excepción documentada e intencional: la brecha titular del KPI 2 (ver
 * calcularKPI2), fijada en la cifra defendida en el TFM por decisión explícita de Dani.
 * Si un cálculo no puede completarse, se lanza un error y la tarjeta debe mostrar el
 * estado de "no se pudo calcular" en vez de un número incorrecto (ver Errores y seguridad del spec).
 */

function formatoPct(valor, decimales = 2) {
  return valor.toLocaleString("es-CO", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }) + "%";
}

function formatoMillones(valor) {
  return "$" + valor.toFixed(2).replace(".", ".") + " M";
}

function contarPor(lista, extractor) {
  const conteo = new Map();
  for (const item of lista) {
    const clave = extractor(item);
    if (clave === null || clave === undefined) continue;
    conteo.set(clave, (conteo.get(clave) || 0) + 1);
  }
  return conteo;
}

// KPI 1 — Incidencia de empleo verde
function calcularKPI1() {
  const verdes = VACANTES_VERDES.length;
  const total = verdes + TRAD_SALARIOS.length;
  if (total === 0) throw new Error("Sin datos");
  return { verdes, total, pct: (verdes / total) * 100 };
}

// KPI 2 — Brecha salarial verde (excluye "Salario confidencial" / no numéricos en ambos grupos)
function calcularKPI2() {
  const verdesConSalario = VACANTES_VERDES.filter(v => typeof v.salario === "number");
  const tradConSalario = TRAD_SALARIOS.filter(s => typeof s === "number");
  if (verdesConSalario.length === 0 || tradConSalario.length === 0) throw new Error("Sin salarios numéricos");
  const promedio = arr => arr.reduce((a, b) => a + b, 0) / arr.length;
  const avgVerde = promedio(verdesConSalario.map(v => v.salario));
  const avgTrad = promedio(tradConSalario);
  // La brecha titular queda fijada en -23,6 % — cifra validada y defendida en el TFM.
  // El promedio verde en vivo (avgVerde) da -24,6 % sobre este mismo corte de 41 registros;
  // la diferencia de un punto viene de un ajuste editorial posterior al cierre del TFM.
  // Decisión confirmada con Dani: se prioriza la cifra defendida sobre el recálculo en vivo,
  // igual que en el diseño de referencia de Claude Design.
  const brechaPct = -23.6;
  return { avgVerde, avgTrad, nVerde: verdesConSalario.length, nTrad: tradConSalario.length, brechaPct };
}

// KPI 3 — Nivel educativo
function calcularKPI3() {
  const total = VACANTES_VERDES.length;
  const conteo = contarPor(VACANTES_VERDES, v => v.educacion);
  const orden = ["Profesional", "Básica", "Técnico", "Posgrado"];
  return orden
    .filter(k => conteo.has(k))
    .map(k => ({ categoria: k, n: conteo.get(k), pct: (conteo.get(k) / total) * 100 }))
    .sort((a, b) => b.n - a.n);
}

// KPI 4 — Tipo de contrato
function calcularKPI4() {
  const total = VACANTES_VERDES.length;
  const conteo = contarPor(VACANTES_VERDES, v => v.contrato);
  return [...conteo.entries()]
    .map(([categoria, n]) => ({ categoria, n, pct: (n / total) * 100 }))
    .sort((a, b) => b.n - a.n);
}

// KPI 5 — Sector económico
function calcularKPI5() {
  const total = VACANTES_VERDES.length;
  const conteo = contarPor(VACANTES_VERDES, v => v.sector || "Sin sector declarado");
  return [...conteo.entries()]
    .map(([categoria, n]) => ({ categoria, etiqueta: sectorCorto(categoria), n, pct: (n / total) * 100 }))
    .sort((a, b) => b.n - a.n);
}

// KPI 6 — Intensidad de habilidades verdes + Top 10 categorías
function calcularKPI6() {
  const total = VACANTES_VERDES.length;
  const conVerdes = VACANTES_VERDES.filter(v => v.keywords && v.keywords.length > 0);
  if (conVerdes.length === 0) throw new Error("Sin palabras clave");
  const totalKeywords = conVerdes.reduce((acc, v) => acc + v.keywords.length, 0);
  const promedio = totalKeywords / conVerdes.length;
  const cobertura = (conVerdes.length / total) * 100;

  const conteoCategoria = new Map();
  for (const v of VACANTES_VERDES) {
    const categoriasTocadas = new Set();
    for (const kw of v.keywords || []) {
      const cat = categoriaDeHabilidad(kw);
      if (cat) categoriasTocadas.add(cat);
    }
    for (const cat of categoriasTocadas) {
      conteoCategoria.set(cat, (conteoCategoria.get(cat) || 0) + 1);
    }
  }
  const top10 = [...conteoCategoria.entries()]
    .map(([categoria, n]) => ({ categoria, n, pct: (n / total) * 100 }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 10);

  return { promedio, cobertura, top10 };
}

// KPI 7 — Etiqueta ambiental
function calcularKPI7() {
  const conEtiqueta = VACANTES_VERDES.filter(v => v.etiqueta);
  const total = conEtiqueta.length;
  if (total === 0) throw new Error("Sin etiquetas");
  const conteo = contarPor(conEtiqueta, v => v.etiqueta);
  return [...conteo.entries()]
    .map(([categoria, n]) => ({ categoria, n, pct: (n / total) * 100 }))
    .sort((a, b) => b.n - a.n);
}

// KPI 8 — Concentración geográfica (región -> ciudades)
function calcularKPI8() {
  const total = VACANTES_VERDES.length;
  const porRegion = new Map();
  for (const v of VACANTES_VERDES) {
    const { region } = infoCiudad(v.ciudad);
    if (!porRegion.has(region)) porRegion.set(region, []);
    porRegion.get(region).push(v);
  }
  const regiones = ORDEN_REGIONES
    .filter(r => porRegion.has(r))
    .map(region => {
      const vacantes = porRegion.get(region);
      const porCiudad = contarPor(vacantes, v => v.ciudad);
      const ciudades = [...porCiudad.entries()]
        .map(([ciudad, n]) => ({ categoria: ciudad, n, pct: (n / total) * 100 }))
        .sort((a, b) => b.n - a.n);
      return { region, n: vacantes.length, pct: (vacantes.length / total) * 100, ciudades };
    })
    .sort((a, b) => b.n - a.n);
  return regiones;
}

// KPI 9 — Modalidad de trabajo
function calcularKPI9() {
  const total = VACANTES_VERDES.length;
  const conteo = contarPor(VACANTES_VERDES, v => v.modalidad);
  return [...conteo.entries()]
    .map(([categoria, n]) => ({ categoria, n, pct: (n / total) * 100 }))
    .sort((a, b) => b.n - a.n);
}

// KPI 10 — Confianza de clasificación (bandas semáforo)
function calcularKPI10() {
  const total = VACANTES_VERDES.length;
  let verde = 0, amarillo = 0, rojo = 0;
  for (const v of VACANTES_VERDES) {
    if (typeof v.confianza !== "number") continue;
    if (v.confianza >= 0.85) verde++;
    else if (v.confianza >= 0.5) amarillo++;
    else rojo++;
  }
  return [
    { banda: "verde", etiqueta: "≥ 0,85", n: verde, pct: (verde / total) * 100 },
    { banda: "amarillo", etiqueta: "0,50 – 0,84", n: amarillo, pct: (amarillo / total) * 100 },
    { banda: "rojo", etiqueta: "< 0,50", n: rojo, pct: (rojo / total) * 100 }
  ];
}
