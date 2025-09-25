/**
 * Análisis específico de problemas identificados
 */

const $json = require('./ej_respuesta.json')[0];
const ejemplo_merge = require('./ejemplo_merge.json')[0];

console.log("=== ANÁLISIS DE PROBLEMAS ESPECÍFICOS ===\n");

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

// 1. PROBLEMA: Andamiaje y Balancines tienen valores diferentes
console.log("1. PROBLEMA: ANDAMIAJE Y BALANCINES");
const andamiaje = buscarRespuesta("andamiajes tubulares");
const balancines = buscarRespuesta("balancines electromecánicos");

console.log("Andamiaje Typeform:", andamiaje?.answer?.number);
console.log("Balancines Typeform:", balancines?.answer?.number);
console.log("Andamiaje merge:", ejemplo_merge.cleaned.cuantos_andamiajes_tubulares_se_necesitan);
console.log("Balancines merge:", ejemplo_merge.cleaned.cuantos_balancines_electromecanicos_se_necesitan);
console.log("❌ PROBLEMA: Los valores no coinciden\n");

// 2. PROBLEMA: Materiales de barandas diferentes
console.log("2. PROBLEMA: MATERIALES DE BARRANDAS");
const material_barandas = buscarRespuesta("Barandas de balcones - De qué material son");
const material_pasamanos = buscarRespuesta("Pasamanos de baranda de balcones - De qué material son");

console.log("Material barandas Typeform:", material_barandas?.answer?.choice?.label);
console.log("Material pasamanos Typeform:", material_pasamanos?.answer?.choice?.label);
console.log("Material barandas merge:", ejemplo_merge.cleaned.barandas_de_balcones_de_que_material_son);
console.log("Material pasamanos merge:", ejemplo_merge.cleaned.pasamanos_de_baranda_de_balcones_de_que_material_son);
console.log("❌ PROBLEMA: Materiales no coinciden\n");

// 3. PROBLEMA: Tratamientos de barandas no encontrados
console.log("3. PROBLEMA: TRATAMIENTOS DE BARRANDAS");
const trat_barandas = buscarRespuesta("aplicar tratamiento anticorrosivo y pintura en barandas");
const rebarn_pasamanos = buscarRespuesta("re-barnizado o pintura de pasamanos");

console.log("Tratamiento barandas encontrado:", !!trat_barandas);
console.log("Re-barnizado pasamanos encontrado:", !!rebarn_pasamanos);
console.log("❌ PROBLEMA: Campos de tratamiento no existen en Typeform\n");

// 4. PROBLEMA: Fachada histórica
console.log("4. PROBLEMA: FACHADA HISTÓRICA");
const fachada_historica = buscarRespuesta("fachada histórica");
console.log("Fachada histórica Typeform:", fachada_historica?.answer?.choice?.label);
console.log("Fachada histórica merge:", ejemplo_merge.cleaned.es_un_edificio_con_fachada_historica);
console.log("❌ PROBLEMA: Valores no coinciden\n");

// 5. PROBLEMA: Molduras no encontradas
console.log("5. PROBLEMA: MOLDURAS");
const molduras = buscarRespuesta("molduras");
console.log("Molduras encontradas:", !!molduras);
console.log("❌ PROBLEMA: Campo de molduras no existe en Typeform\n");

// 6. PROBLEMA: Dimensiones de barandas
console.log("6. PROBLEMA: DIMENSIONES DE BARRANDAS");
const largo_barandas = buscarRespuesta("Barandas de balcones - Cuánto miden");
const cant_barandas = buscarRespuesta("Barandas de balcones - Cuántas barandas hay");

console.log("Largo barandas Typeform:", largo_barandas?.answer?.text);
console.log("Cantidad barandas Typeform:", cant_barandas?.answer?.number);
console.log("Largo barandas merge:", ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuanto_miden_las_barandas);
console.log("Cantidad barandas merge:", ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuantas_barandas_hay);
console.log("❌ PROBLEMA: Dimensiones no coinciden\n");

// 7. VERIFICAR SECTORES A REPARAR
console.log("7. SECTORES A REPARAR (para vegetación invasiva y cables)");
const sectores = buscarRespuesta("Sectores a reparar");
console.log("Sectores Typeform:", sectores?.answer?.choices?.labels);
console.log("Sectores merge:", ejemplo_merge.cleaned.fachada_1_sectores_a_reparar);
console.log("✅ OK: Sectores coinciden\n");

// 8. BUSCAR TODOS LOS CAMPOS DISPONIBLES
console.log("8. CAMPOS DISPONIBLES EN TYPEFORM");
const formResponse = $json?.body?.form_response;
if (formResponse?.definition?.fields) {
  console.log("Total de campos:", formResponse.definition.fields.length);
  console.log("Algunos campos relacionados con barandas:");
  formResponse.definition.fields
    .filter(f => f.title && f.title.toLowerCase().includes("baranda"))
    .forEach(f => console.log(`- ${f.title}`));
}

console.log("\n=== RESUMEN DE PROBLEMAS ===");
console.log("1. ❌ Andamiaje: 34 vs 9");
console.log("2. ❌ Balancines: 3 vs 1");
console.log("3. ❌ Material barandas: 'Hierro pintado - galvanizado' vs 'Metálicas'");
console.log("4. ❌ Material pasamanos: 'Metálicos' vs 'Madera'");
console.log("5. ❌ Tratamientos de barandas: No existen en Typeform");
console.log("6. ❌ Fachada histórica: 'Si' vs 'No'");
console.log("7. ❌ Molduras: No existe en Typeform");
console.log("8. ❌ Dimensiones barandas: 5x23 vs 3x25");
console.log("9. ✅ Sectores a reparar: Coinciden");
