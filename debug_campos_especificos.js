/**
 * Debug de campos específicos para encontrar los nombres correctos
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
  return answer ? { field: field.title, ref: field.ref, answer: answer } : null;
}

console.log("=== DEBUG CAMPOS ESPECÍFICOS ===\n");

// 1. METROS CÚBICOS DE TIERRA
const tierra = buscarRespuestaExacta("1. Cuántos metros cúbicos de tierra hay que remover, para luego impermeabilizar cantero?");
console.log("1. METROS CÚBICOS DE TIERRA:");
console.log("Título:", tierra?.field);
console.log("Ref:", tierra?.ref);
console.log("Valor:", tierra?.answer?.number);

// 2. CABLES A EMPROLIJAR
const cables = buscarRespuestaExacta("1. Cuántos cables hay que emprolijar o remover?");
console.log("\n2. CABLES A EMPROLIJAR:");
console.log("Título:", cables?.field);
console.log("Ref:", cables?.ref);
console.log("Valor:", cables?.answer?.number);

// 3. EMPROLIJADO DE CABLES (SÍ/NO)
const emprolijado = buscarRespuestaExacta("Hay que realizar emprolijado / reordenamiento de cables ");
console.log("\n3. EMPROLIJADO DE CABLES (SÍ/NO):");
console.log("Título:", emprolijado?.field);
console.log("Ref:", emprolijado?.ref);
console.log("Valor:", emprolijado?.answer?.choice?.label);

// 4. RETIRO DE TIERRA (SÍ/NO)
const retiro_tierra = buscarRespuestaExacta("Hay que retirar tierra en cantero, reparacion e impermeabilización? (no se vuelve a colocar tierra o plantas)");
console.log("\n4. RETIRO DE TIERRA (SÍ/NO):");
console.log("Título:", retiro_tierra?.field);
console.log("Ref:", retiro_tierra?.ref);
console.log("Valor:", retiro_tierra?.answer?.choice?.label);

// 5. MOLDURAS
const molduras = buscarRespuestaExacta("1. Hay que reparar molduras?");
console.log("\n5. MOLDURAS:");
console.log("Título:", molduras?.field);
console.log("Ref:", molduras?.ref);
console.log("Valor:", molduras?.answer?.choice?.label);

console.log("\n=== NOMBRES DE CAMPOS PARA EL CÓDIGO ===");
console.log("Metros cúbicos tierra:", tierra?.ref);
console.log("Cables a emprolijar:", cables?.ref);
console.log("Emprolijado cables:", emprolijado?.ref);
console.log("Retiro tierra:", retiro_tierra?.ref);
console.log("Molduras:", molduras?.ref);
