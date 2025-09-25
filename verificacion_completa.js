/**
 * Verificación completa de todos los campos mencionados
 */

const $json = require('./ej_respuesta.json')[0];
const ejemplo_merge = require('./ejemplo_merge.json')[0];

console.log("=== VERIFICACIÓN COMPLETA DE CAMPOS ===\n");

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

// 1. VERIFICAR BALANCINES ELECTROMECÁNICOS
console.log("1. BALANCINES ELECTROMECÁNICOS");
const balancines = buscarRespuesta("balancines electromecánicos");
console.log("Balancines en Typeform:", balancines?.answer?.number);
console.log("Balancines en merge:", ejemplo_merge.cleaned.cuantos_balancines_electromecanicos_se_necesitan);
console.log("Balancines en variables:", ejemplo_merge.variables?.balancines_electromecanicos);

// 2. VERIFICAR VEGETACIÓN INVASIVA
console.log("\n2. VEGETACIÓN INVASIVA");
// Buscar campos específicos de vegetación
const vegetacion1 = buscarRespuesta("vegetación invasiva");
const vegetacion2 = buscarRespuesta("vegetacion invasiva");
const vegetacion3 = buscarRespuesta("retirar vegetación");
const vegetacion4 = buscarRespuesta("retirar plantas");

console.log("Vegetación campo 1:", vegetacion1?.answer?.number || vegetacion1?.answer?.text);
console.log("Vegetación campo 2:", vegetacion2?.answer?.number || vegetacion2?.answer?.text);
console.log("Vegetación campo 3:", vegetacion3?.answer?.number || vegetacion3?.answer?.text);
console.log("Vegetación campo 4:", vegetacion4?.answer?.number || vegetacion4?.answer?.text);
console.log("Vegetación en variables:", ejemplo_merge.variables?.vegetacion_invasiva_a_retirar);

// 3. VERIFICAR CABLES A EMPROLIJAR
console.log("\n3. CABLES A EMPROLIJAR");
const cables1 = buscarRespuesta("cables a emprolijar");
const cables2 = buscarRespuesta("emprolijar cables");
const cables3 = buscarRespuesta("reordenamiento de cables");
const cables4 = buscarRespuesta("cables");

console.log("Cables campo 1:", cables1?.answer?.number || cables1?.answer?.text);
console.log("Cables campo 2:", cables2?.answer?.number || cables2?.answer?.text);
console.log("Cables campo 3:", cables3?.answer?.number || cables3?.answer?.text);
console.log("Cables campo 4:", cables4?.answer?.number || cables4?.answer?.text);
console.log("Cables en variables:", ejemplo_merge.variables?.cables_a_emprolijar);

// 4. VERIFICAR METROS CÚBICOS DE TIERRA
console.log("\n4. METROS CÚBICOS DE TIERRA");
const tierra1 = buscarRespuesta("metros cúbicos de tierra");
const tierra2 = buscarRespuesta("metros cubicos de tierra");
const tierra3 = buscarRespuesta("tierra a retirar");
const tierra4 = buscarRespuesta("retirar tierra");

console.log("Tierra campo 1:", tierra1?.answer?.number || tierra1?.answer?.text);
console.log("Tierra campo 2:", tierra2?.answer?.number || tierra2?.answer?.text);
console.log("Tierra campo 3:", tierra3?.answer?.number || tierra3?.answer?.text);
console.log("Tierra campo 4:", tierra4?.answer?.number || tierra4?.answer?.text);
console.log("Tierra en variables:", ejemplo_merge.variables?.metros_cubicos_tierra_a_retirar);

// 5. VERIFICAR NOMBRES DE FACHADAS
console.log("\n5. NOMBRES DE FACHADAS");
const nombre_fachada1 = buscarRespuesta("1. Nombre de la fachada");
const nombre_fachada2 = buscarRespuesta("2. Nombre de la fachada");
const nombre_fachada3 = buscarRespuesta("3. Nombre de la fachada");
const nombre_fachada4 = buscarRespuesta("4. Nombre de la fachada");

console.log("Nombre fachada 1:", nombre_fachada1?.answer?.text);
console.log("Nombre fachada 2:", nombre_fachada2?.answer?.text);
console.log("Nombre fachada 3:", nombre_fachada3?.answer?.text);
console.log("Nombre fachada 4:", nombre_fachada4?.answer?.text);

console.log("Nombres en merge:");
console.log("- Fachada 1:", ejemplo_merge.cleaned.fachada_1_nombre_de_la_fachada);
console.log("- Fachada 2:", ejemplo_merge.cleaned.fachada_2_nombre_de_la_fachada);
console.log("- Fachada 3:", ejemplo_merge.cleaned.fachada_3_nombre_de_la_fachada);
console.log("- Fachada 4:", ejemplo_merge.cleaned.fachada_4_nombre_de_la_fachada);

// 6. BUSCAR TODOS LOS CAMPOS DISPONIBLES
console.log("\n6. CAMPOS DISPONIBLES EN TYPEFORM");
const formResponse = $json?.body?.form_response;
if (formResponse?.definition?.fields) {
  console.log("Total de campos:", formResponse.definition.fields.length);
  console.log("\nCampos relacionados con vegetación/cables/tierra:");
  formResponse.definition.fields
    .filter(f => f.title && (
      f.title.toLowerCase().includes("vegetacion") ||
      f.title.toLowerCase().includes("cables") ||
      f.title.toLowerCase().includes("tierra") ||
      f.title.toLowerCase().includes("plantas") ||
      f.title.toLowerCase().includes("emprolijar")
    ))
    .forEach(f => console.log(`- ${f.title}`));
}

console.log("\n=== RESUMEN ===");
console.log("Revisar si estos campos existen realmente en Typeform:");
console.log("1. Vegetación invasiva");
console.log("2. Cables a emprolijar");
console.log("3. Metros cúbicos de tierra");
console.log("4. Nombres de fachadas 2, 3, 4");
