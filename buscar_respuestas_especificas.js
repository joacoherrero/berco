/**
 * Buscar respuestas específicas para los campos encontrados
 */

const $json = require('./ej_respuesta.json')[0];

// Función para encontrar respuestas por título exacto
function buscarRespuestaExacta(titulo) {
  const formResponse = $json?.body?.form_response;
  if (!formResponse?.definition?.fields || !formResponse?.answers) return null;
  
  const fields = formResponse.definition.fields;
  const answers = formResponse.answers;
  
  const field = fields.find(f => f.title === titulo);
  if (!field) return null;
  
  const answer = answers.find(a => a.field?.ref === field.ref);
  return answer ? { field: field.title, answer: answer } : null;
}

console.log("=== BUSCAR RESPUESTAS ESPECÍFICAS ===\n");

// 1. METROS CÚBICOS DE TIERRA
const tierra = buscarRespuestaExacta("1. Cuántos metros cúbicos de tierra hay que remover, para luego impermeabilizar cantero?");
console.log("1. METROS CÚBICOS DE TIERRA:");
console.log("Campo:", tierra?.field);
console.log("Respuesta:", tierra?.answer?.number || tierra?.answer?.text);

// 2. CABLES A EMPROLIJAR
const cables = buscarRespuestaExacta("1. Cuántos cables hay que emprolijar o remover?");
console.log("\n2. CABLES A EMPROLIJAR:");
console.log("Campo:", cables?.field);
console.log("Respuesta:", cables?.answer?.number || cables?.answer?.text);

// 3. EMPROLIJADO DE CABLES (SÍ/NO)
const emprolijado = buscarRespuestaExacta("Hay que realizar emprolijado / reordenamiento de cables ");
console.log("\n3. EMPROLIJADO DE CABLES (SÍ/NO):");
console.log("Campo:", emprolijado?.field);
console.log("Respuesta:", emprolijado?.answer?.choice?.label);

// 4. RETIRO DE TIERRA (SÍ/NO)
const retiro_tierra = buscarRespuestaExacta("Hay que retirar tierra en cantero, reparacion e impermeabilización? (no se vuelve a colocar tierra o plantas)");
console.log("\n4. RETIRO DE TIERRA (SÍ/NO):");
console.log("Campo:", retiro_tierra?.field);
console.log("Respuesta:", retiro_tierra?.answer?.choice?.label);

// 5. VEGETACIÓN INVASIVA (buscar en sectores a reparar)
const sectores = buscarRespuestaExacta("1. Sectores a reparar");
console.log("\n5. SECTORES A REPARAR:");
console.log("Campo:", sectores?.field);
console.log("Respuesta:", sectores?.answer?.choices?.labels);

// Verificar si incluye "Otros" que podría contener vegetación
const incluye_otros = sectores?.answer?.choices?.labels?.includes("Otros");
console.log("Incluye 'Otros':", incluye_otros);

console.log("\n=== RESUMEN DE VALORES REALES ===");
console.log("Metros cúbicos tierra:", tierra?.answer?.number || tierra?.answer?.text || "No encontrado");
console.log("Cantidad cables:", cables?.answer?.number || cables?.answer?.text || "No encontrado");
console.log("Emprolijado cables:", emprolijado?.answer?.choice?.label || "No encontrado");
console.log("Retiro tierra:", retiro_tierra?.answer?.choice?.label || "No encontrado");
console.log("Vegetación (otros):", incluye_otros ? "Sí" : "No");
