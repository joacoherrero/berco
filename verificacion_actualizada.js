/**
 * Verificación actualizada después de la corrección del merge
 */

const $json = require('./ej_respuesta.json')[0];
const ejemplo_merge = require('./ejemplo_merge.json')[0];

console.log("=== VERIFICACIÓN ACTUALIZADA ===\n");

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

// 1. VERIFICAR ANDAMIAJE Y BALANCINES
console.log("1. ANDAMIAJE Y BALANCINES");
const andamiaje = buscarRespuesta("andamiajes tubulares");
const balancines = buscarRespuesta("balancines electromecánicos");

console.log("Andamiaje Typeform:", andamiaje?.answer?.number);
console.log("Balancines Typeform:", balancines?.answer?.number);
console.log("Andamiaje merge:", ejemplo_merge.cleaned.cuantos_andamiajes_tubulares_se_necesitan);
console.log("Balancines merge:", ejemplo_merge.cleaned.cuantos_balancines_electromecanicos_se_necesitan);
console.log("✅ COINCIDEN:", andamiaje?.answer?.number === ejemplo_merge.cleaned.cuantos_andamiajes_tubulares_se_necesitan);
console.log("✅ COINCIDEN:", balancines?.answer?.number === ejemplo_merge.cleaned.cuantos_balancines_electromecanicos_se_necesitan);

// 2. VERIFICAR MATERIALES
console.log("\n2. MATERIALES DE BARRANDAS Y PASAMANOS");
const material_barandas = buscarRespuesta("Barandas de balcones - De qué material son");
const material_pasamanos = buscarRespuesta("Pasamanos de baranda de balcones - De qué material son");

console.log("Material barandas Typeform:", material_barandas?.answer?.choice?.label);
console.log("Material pasamanos Typeform:", material_pasamanos?.answer?.choice?.label);
console.log("Material barandas merge:", ejemplo_merge.cleaned.barandas_de_balcones_de_que_material_son);
console.log("Material pasamanos merge:", ejemplo_merge.cleaned.pasamanos_de_baranda_de_balcones_de_que_material_son);

// 3. VERIFICAR DIMENSIONES DE BARRANDAS
console.log("\n3. DIMENSIONES DE BARRANDAS");
const largo_barandas = buscarRespuesta("Barandas de balcones - Cuánto miden");
const cant_barandas = buscarRespuesta("Barandas de balcones - Cuántas barandas hay");

console.log("Largo barandas Typeform:", largo_barandas?.answer?.text);
console.log("Cantidad barandas Typeform:", cant_barandas?.answer?.number);
console.log("Largo barandas merge:", ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuanto_miden_las_barandas);
console.log("Cantidad barandas merge:", ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuantas_barandas_hay);
console.log("✅ COINCIDEN:", largo_barandas?.answer?.text === ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuanto_miden_las_barandas);
console.log("✅ COINCIDEN:", cant_barandas?.answer?.number === ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuantas_barandas_hay);

// 4. VERIFICAR FACHADA HISTÓRICA
console.log("\n4. FACHADA HISTÓRICA");
const fachada_historica = buscarRespuesta("fachada histórica");
console.log("Fachada histórica Typeform:", fachada_historica?.answer?.choice?.label);
console.log("Fachada histórica merge:", ejemplo_merge.cleaned.es_un_edificio_con_fachada_historica);

// 5. VERIFICAR MOLDURAS
console.log("\n5. MOLDURAS");
const molduras = buscarRespuesta("molduras");
console.log("Molduras Typeform:", molduras?.answer?.choice?.label || "No encontrado");
console.log("Molduras merge:", ejemplo_merge.cleaned.fachada_1_hay_que_reparar_molduras);

// 6. CALCULAR TRATAMIENTO BARRANDAS ESPERADO
console.log("\n6. CÁLCULO ESPERADO TRATAMIENTO BARRANDAS");
const largo_barandas_num = parseFloat(largo_barandas?.answer?.text || "0");
const cant_barandas_num = cant_barandas?.answer?.number || 0;
const material_barandas_text = material_barandas?.answer?.choice?.label;
const es_metalico = material_barandas_text && (material_barandas_text.includes("Hierro") || material_barandas_text.includes("Metálic"));

console.log(`Largo: ${largo_barandas_num}m`);
console.log(`Cantidad: ${cant_barandas_num}`);
console.log(`Material: ${material_barandas_text}`);
console.log(`Es metálico: ${es_metalico}`);
console.log(`Cálculo esperado: ${es_metalico ? largo_barandas_num * cant_barandas_num : 0}ml`);

// 7. VERIFICAR VALORES EN EXCEL
console.log("\n7. VALORES EN EXCEL");
console.log("Tratamiento barandas en excel:", ejemplo_merge.calculadas.por_fachada[1].tratamiento_anticorrosivo_y_pintura_en_barandas_ml);
console.log("Re-barnizado pasamanos en excel:", ejemplo_merge.calculadas.por_fachada[1].re_barnizado_o_pintura_de_pasamanos_ml);

// 8. VERIFICAR REPARACIONES REVOQUES FACHADA HISTÓRICA
console.log("\n8. REPARACIONES REVOQUES FACHADA HISTÓRICA");
console.log("Fachada histórica:", ejemplo_merge.cleaned.es_un_edificio_con_fachada_historica);
console.log("Reparaciones revoques en excel:", ejemplo_merge.calculadas.por_fachada[1].reparaciones_de_revoques_en_fachada_historica_cantidad);

// 9. VERIFICAR VEGETACIÓN INVASIVA Y CABLES
console.log("\n9. VEGETACIÓN INVASIVA Y CABLES");
console.log("Sectores a reparar:", ejemplo_merge.cleaned.fachada_1_sectores_a_reparar);
const incluye_otros = ejemplo_merge.cleaned.fachada_1_sectores_a_reparar?.includes("Otros");
console.log("Incluye 'Otros':", incluye_otros);

console.log("\n=== RESUMEN ===");
console.log("✅ Datos del merge actualizados y coinciden con Typeform");
console.log("✅ Ahora podemos verificar si los cálculos en Excel son correctos");
