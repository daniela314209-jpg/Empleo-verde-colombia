/*
 * Taxonomías fijas usadas para AGRUPAR los datos embebidos antes de que las cuentas
 * y porcentajes se calculen en vivo. La agrupación (ciudad→departamento→región,
 * palabra clave→categoría de habilidad) es un criterio editorial fijo; los NÚMEROS
 * que de ahí salen (conteos, %) siempre se calculan en JavaScript sobre VACANTES_VERDES.
 */

// KPI 8 — concentración geográfica: ciudad -> {departamento, region}
const CIUDAD_INFO = {
  "Bogotá":        { departamento: "Bogotá D.C.", region: "Bogotá y Cundinamarca" },
  "Mosquera":       { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Soacha":         { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Cajicá":         { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Chía":           { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Sibaté":         { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Tocancipá":      { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Madrid":         { departamento: "Cundinamarca", region: "Bogotá y Cundinamarca" },
  "Cartagena":      { departamento: "Bolívar", region: "Caribe" },
  "Barranquilla":   { departamento: "Atlántico", region: "Caribe" },
  "Sabanalarga":    { departamento: "Atlántico", region: "Caribe" },
  "Medellín":       { departamento: "Antioquia", region: "Andina" },
  "Rionegro":       { departamento: "Antioquia", region: "Andina" },
  "Girardota":      { departamento: "Antioquia", region: "Andina" },
  "Bucaramanga":    { departamento: "Santander", region: "Andina" },
  "Líbano":         { departamento: "Tolima", region: "Andina" },
  "Cali":           { departamento: "Valle del Cauca", region: "Pacífico" },
  "Puerto Tejada":  { departamento: "Cauca", region: "Pacífico" },
  "Villavicencio":  { departamento: "Meta", region: "Orinoquía" },
  "Inírida":        { departamento: "Guainía", region: "Amazonía" },
  "Villagarzón":    { departamento: "Putumayo", region: "Amazonía" }
};

const ORDEN_REGIONES = ["Bogotá y Cundinamarca", "Caribe", "Andina", "Pacífico", "Orinoquía", "Amazonía"];

// KPI 5 — etiqueta corta para el nombre completo del sector económico, solo para
// que la barra no se corte en la tarjeta. El drill-down sigue filtrando por el
// nombre completo (v.sector), nunca por esta versión corta.
const SECTOR_CORTO = {
  "Gestión del agua y saneamiento ambiental": "Agua y saneamiento",
  "Suministro de electricidad, gas y vapor": "Electricidad y gas",
  "Industrias manufactureras": "Manufactura",
  "Construcción": "Construcción",
  "Transporte y almacenamiento": "Transporte",
  "Agricultura, ganadería, caza, silvicultura y pesca": "Agro y silvicultura",
  "Actividades profesionales, científicas y técnicas": "Prof. científicas",
  "Administración pública y defensa": "Admin. pública",
  "Sin sector declarado": "Sin sector"
};

function sectorCorto(sector) {
  return SECTOR_CORTO[sector] || sector;
}

function infoCiudad(ciudad) {
  return CIUDAD_INFO[ciudad] || { departamento: "Sin dato", region: "Sin dato" };
}

// KPI 6 — categorías de habilidad verde. Reglas ordenadas de más específica a más
// genérica: cada palabra clave se asigna a la PRIMERA categoría cuyo patrón matchea.
function normalizarTexto(s) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, ""); // quita tildes/diacríticos
}

const REGLAS_CATEGORIA_HABILIDAD = [
  ["Agricultura sostenible", ["cultivo", "riego", "nutricion de los cultivos", "analisis nutricional", "analisis fisico-quimico de suelo", "fertilizar el suelo", "metodos foliares", "metodos radiculares", "preparacion del suelo", "propagacion", "plantulas", "cultivos sostenibles", "agroecosistema", "agro industrial", "cafe", "sostenibilidad agricola"]],
  ["Biodiversidad y restauración", ["biodiversidad", "conservacion de los recursos naturales", "manejo de fauna", "servicio ecosistemico", "servicios ecosistemicos", "ingenieria forestal", "ecologia", "biologia", "recursos naturales"]],
  ["Energías renovables", ["fotovolta", "energia renovable", "energia solar", "panel", "retie", "ntc 2050", "ntc2050", "autogeneracion", "bess", "almacenamiento de energia", "eolic", "generacion distribuida", "comunidad energetica", "comunidades energeticas", "electromovilidad", "movilidad electrica", "central solar", "centrales solares", "proyecto solar", "proyectos solares", "sistema solar", "sistemas solares", "generacion solar"]],
  ["Agua y saneamiento", ["agua", "hidraulic", "hidric", "wastewater", "water", "sewer", "stormwater", "drenaje", "drainage", "ptar", "acueducto", "alcantarillado", "saneamiento", "osmosis", "pump station", "lift station", "canal", "wtp", "wwtp", "pluvial", "treatment plant"]],
  ["Normativa y licenciamiento", ["legislacion ambiental", "normativa", "normatividad", "licencia ambiental", "permiso ambiental", "licenciamiento", "cumplimiento ambiental", "cumplimiento normativo", "iso 14001", "informe de cumplimiento", "informes de cumplimiento", "plan de manejo ambiental", "planes de manejo ambiental", "requisito legal", "requisitos legales", "matrices de aspectos", "autoridad ambiental", "autoridades ambientales", "organismo de control", "organismos de control", "entidad regulatoria", "entidades regulatorias", "documentacion ambiental", "estudio de impacto ambiental", "estudios de impacto ambiental", "viabilidad ambiental", "concesion de agua", "concesiones de agua", "aprovechamiento forestal", "compensacion ambiental", "compensaciones ambientales", "certificacion ambiental", "certificaciones ambientales", "geo certified", "audobon", "permisos ambientales", "auditoria interna", "vertimientos", "normas de seguridad", "cumplimiento normas"]],
  ["Energía y emisiones", ["energia electrica", "perdidas", "central hidraulica", "central hidroelectrica", "central termica", "central eolica", "centrales hidroelectricas", "centrales termicas", "centrales eolicas", "centrales hidraulicas", "emision", "descarbonizacion", "eficiencia energetica", "indicador esg", "indicadores esg", "transicion energetica", "generacion", "bono de recuperacion de energia", "auxilio de sostenibilidad", "sector energetico", "eficiencia", "energia"]],
  ["Gestión de residuos y reciclaje", ["residuo", "reciclable", "plastico", "papel", "carton", "compactacion", "desecho", "disposicion final", "embalaje de los residuos", "almacenaje de residuos", "manejo de residuos", "transporte de residuos", "manejo y separacion de residuos", "recoleccion", "carga", "descarga", "manejo de materiales", "almacenamiento", "control de inventarios"]],
  ["Sostenibilidad y economía circular", ["sostenib", "economia circular", "leed", "edge", "casa colombia", "diseno bioclimatico", "construccion sostenible", "desarrollo sostenible", "solucion sostenible", "soluciones sostenibles"]],
  ["Monitoreo e indicadores", ["indicador ambiental", "indicadores ambientales", "indicador de gestion", "indicadores de gestion", "kpi", "sig", "gis", "qgis", "sistema de informacion geografica", "sistemas de informacion geografica", "georreferenciacion", "informacion cartografica", "modelo digital del terreno", "modelos digitales del terreno", "metrologia", "parametros de control", "test de jarras", " ph", "turbiedad", "informe tecnico", "informes tecnicos", "calidad", "norma iso 9001", "normas iso 9001", "sello de calidad", "sellos de calidad", "norma certificada", "normas certificadas", "auditorias"]],
  ["Gestión ambiental y HSE", ["gestion ambiental", "manejo ambiental", "hse", "salud en el trabajo", "seguridad y salud", "iso 45001", "cuidado ambiental", "cuidado del medio ambiente", "control ambiental", "sensibilizacion ambiental", "capacitacion ambiental", "capacitaciones ambientales", "cultura ambiental", "induccion ambiental", "charla ambiental", "charlas ambientales", "gestion territorial", "elemento de proteccion", "elementos de proteccion", "seguridad fisica", "medio ambiente", "gestion social", "mejora continua", "planes de accion", "mantenimiento electromecanico"]]
];

function categoriaDeHabilidad(keyword) {
  const k = normalizarTexto(keyword);
  for (const [categoria, patrones] of REGLAS_CATEGORIA_HABILIDAD) {
    for (const p of patrones) {
      if (k.includes(p)) return categoria;
    }
  }
  return null;
}
