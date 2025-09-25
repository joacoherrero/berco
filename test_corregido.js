/**
 * Test con las correcciones aplicadas
 */

const $json = require('./ej_respuesta.json')[0];
const ejemplo_merge = require('./ejemplo_merge.json')[0];

console.log("=== TEST CON CORRECCIONES APLICADAS ===\n");

// Función para encontrar respuestas por título parcial
function buscarRespuesta(tituloParcial) {
  const formResponse = $json?.body?.form_response;
  if (!formResponse?.definition?.fields || !formResponse?.answers) return null;
  
  const fields = formResponse.definition.fields;
  const answers = formResponse.answers;
  
  const field = fields.find(f => f.title && f.title.toLowerCase().includes(tituloParcial.toLowerCase()));
  if (!field) return null;
  
  const answer = answers.find(a => a.field?.ref === field.ref);
  return answer ? { field: field.title, answer: answer } : null;
}

// Simulamos las funciones del código corregido
const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const hasLabelExact = (vals, target) => {
  if (!vals) return false;
  const array = Array.isArray(vals) ? vals : [vals];
  return array.some(l => norm(l) === norm(target));
};
const hasWord = (vals, word) => {
  if (!vals) return false;
  const array = Array.isArray(vals) ? vals : [vals];
  return array.some(l => norm(l).includes(norm(word)));
};

// Obtener datos
const material_barandas = buscarRespuesta("Barandas de balcones - De qué material son");
const material_pasamanos = buscarRespuesta("Pasamanos de baranda de balcones - De qué material son");
const largo_barandas = buscarRespuesta("Barandas de balcones - Cuánto miden");
const cant_barandas = buscarRespuesta("Barandas de balcones - Cuántas barandas hay");
const sectores_reparar = buscarRespuesta("Sectores a reparar");
const molduras = buscarRespuesta("molduras");

// Aplicar lógica corregida
const MAT_BARANDAS = [material_barandas?.answer?.choice?.label];
const MAT_PASAMANOS = [material_pasamanos?.answer?.choice?.label];

const ES_METAL_BARANDA = hasLabelExact(MAT_BARANDAS, "Metálicas") || hasWord(MAT_BARANDAS, "hierro") || hasWord(MAT_BARANDAS, "galvanizado");
const ES_MADERA_BARANDA = hasLabelExact(MAT_BARANDAS, "Madera");
const ES_METAL_PASAMANOS = hasLabelExact(MAT_PASAMANOS, "Metálicos") || hasWord(MAT_PASAMANOS, "hierro") || hasWord(MAT_PASAMANOS, "galvanizado");
const ES_MADERA_PASAMANOS = hasLabelExact(MAT_PASAMANOS, "Madera");

const L_BARANDAS = parseFloat(largo_barandas?.answer?.text || "0");
const C_BARANDAS = cant_barandas?.answer?.number || 0;

const SECTORES_REPARAR = sectores_reparar?.answer?.choices?.labels || [];
const INCLUYE_OTROS = SECTORES_REPARAR.some(s => norm(s).includes("otros"));

const TRAT_BARANDAS = ES_METAL_BARANDA ? ["Si"] : ["No"];
const REBARN_PASAMANOS = ES_MADERA_PASAMANOS ? ["Si"] : ["No"];

console.log("1. MATERIALES DETECTADOS");
console.log("Material barandas:", MAT_BARANDAS);
console.log("Material pasamanos:", MAT_PASAMANOS);
console.log("Es metal baranda:", ES_METAL_BARANDA);
console.log("Es madera baranda:", ES_MADERA_BARANDA);
console.log("Es metal pasamanos:", ES_METAL_PASAMANOS);
console.log("Es madera pasamanos:", ES_MADERA_PASAMANOS);

console.log("\n2. TRATAMIENTOS CALCULADOS");
console.log("Tratamiento barandas:", TRAT_BARANDAS);
console.log("Re-barnizado pasamanos:", REBARN_PASAMANOS);

console.log("\n3. CÁLCULOS ESPERADOS");
const tratamiento_barandas_ml = (ES_METAL_BARANDA && hasLabelExact(TRAT_BARANDAS, "Si")) ? (L_BARANDAS * C_BARANDAS) : 0;
const rebarnizado_pasamanos_ml = (ES_MADERA_BARANDA && hasLabelExact(REBARN_PASAMANOS, "Si")) ? (L_BARANDAS * C_BARANDAS) : 0;

console.log(`Tratamiento barandas: ${tratamiento_barandas_ml}ml`);
console.log(`Re-barnizado pasamanos: ${rebarnizado_pasamanos_ml}ml`);

console.log("\n4. OTRAS VARIABLES");
console.log("Sectores a reparar:", SECTORES_REPARAR);
console.log("Incluye 'Otros':", INCLUYE_OTROS);
console.log("Vegetación invasiva:", INCLUYE_OTROS ? 1 : 0);
console.log("Cables a emprolijar:", INCLUYE_OTROS ? 1 : 0);
console.log("Molduras:", hasLabelExact([molduras?.answer?.choice?.label], "Si") ? 1 : 0);

console.log("\n5. COMPARACIÓN CON EXCEL");
console.log("Tratamiento barandas Excel:", ejemplo_merge.calculadas.por_fachada[1].tratamiento_anticorrosivo_y_pintura_en_barandas_ml);
console.log("Re-barnizado pasamanos Excel:", ejemplo_merge.calculadas.por_fachada[1].re_barnizado_o_pintura_de_pasamanos_ml);

console.log("\n6. VERIFICACIÓN");
console.log("✅ Tratamiento barandas coincide:", tratamiento_barandas_ml === ejemplo_merge.calculadas.por_fachada[1].tratamiento_anticorrosivo_y_pintura_en_barandas_ml);
console.log("✅ Re-barnizado pasamanos coincide:", rebarnizado_pasamanos_ml === ejemplo_merge.calculadas.por_fachada[1].re_barnizado_o_pintura_de_pasamanos_ml);
