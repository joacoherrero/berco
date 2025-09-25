/**
 * Script de verificación detallada - Compara valores uno por uno
 */

// Simulamos el input de n8n
const $json = require('./ej_respuesta.json')[0];
const ejemplo_merge = require('./ejemplo_merge.json')[0];

console.log("=== VERIFICACIÓN DETALLADA DE VALORES ===\n");

// Función para encontrar valores en la respuesta de Typeform
function encontrarValorEnTypeform(titulo) {
  const formResponse = $json?.body?.form_response;
  if (!formResponse?.definition?.fields || !formResponse?.answers) return null;
  
  const fields = formResponse.definition.fields;
  const answers = formResponse.answers;
  
  // Buscar campo por título
  const field = fields.find(f => f.title && f.title.toLowerCase().includes(titulo.toLowerCase()));
  if (!field) return null;
  
  // Buscar respuesta
  const answer = answers.find(a => a.field?.ref === field.ref);
  if (!answer) return null;
  
  return answer;
}

// Función para normalizar texto
const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

// 1. VERIFICAR ANDAMIAJE TUBULAR Y BALANCINES
console.log("1. ANDAMIAJE TUBULAR Y BALANCINES");
const andamiaje_field = encontrarValorEnTypeform("Cuántos andamiajes tubulares");
const balancines_field = encontrarValorEnTypeform("Cuántos balancines electromecánicos");

console.log("Andamiaje tubular en Typeform:", andamiaje_field?.number);
console.log("Balancines en Typeform:", balancines_field?.number);
console.log("Andamiaje en ejemplo merge:", ejemplo_merge.cleaned.cuantos_andamiajes_tubulares_se_necesitan);
console.log("Balancines en ejemplo merge:", ejemplo_merge.cleaned.cuantos_balancines_electromecanicos_se_necesitan);

// 2. VERIFICAR MATERIALES DE BARRANDAS Y PASAMANOS
console.log("\n2. MATERIALES DE BARRANDAS Y PASAMANOS");
const barandas_material = encontrarValorEnTypeform("Barandas de balcones - De qué material son");
const pasamanos_material = encontrarValorEnTypeform("Pasamanos de baranda de balcones - De qué material son");

console.log("Material barandas en Typeform:", barandas_material?.choice?.label);
console.log("Material pasamanos en Typeform:", pasamanos_material?.choice?.label);
console.log("Material barandas en merge:", ejemplo_merge.cleaned.barandas_de_balcones_de_que_material_son);
console.log("Material pasamanos en merge:", ejemplo_merge.cleaned.pasamanos_de_baranda_de_balcones_de_que_material_son);

// 3. VERIFICAR TRATAMIENTOS DE BARRANDAS Y PASAMANOS
console.log("\n3. TRATAMIENTOS DE BARRANDAS Y PASAMANOS");
const trat_barandas = encontrarValorEnTypeform("Hay que aplicar tratamiento anticorrosivo y pintura en barandas");
const rebarn_pasamanos = encontrarValorEnTypeform("Hay que aplicar re-barnizado o pintura de pasamanos");

console.log("Tratamiento barandas en Typeform:", trat_barandas?.choice?.label);
console.log("Re-barnizado pasamanos en Typeform:", rebarn_pasamanos?.choice?.label);
console.log("Tratamiento barandas en merge:", ejemplo_merge.cleaned.fachada_1_hay_que_aplicar_tratamiento_anticorrosivo_y_pintura_en_barandas_de_balcon);
console.log("Re-barnizado pasamanos en merge:", ejemplo_merge.cleaned.fachada_1_hay_que_aplicar_re_barnizado_o_pintura_de_pasamanos_de_barandas_de_balcon);

// 4. VERIFICAR FACHADA HISTÓRICA
console.log("\n4. FACHADA HISTÓRICA");
const fachada_historica = encontrarValorEnTypeform("Es un edificio con fachada histórica");
console.log("Fachada histórica en Typeform:", fachada_historica?.choice?.label);
console.log("Fachada histórica en merge:", ejemplo_merge.cleaned.es_un_edificio_con_fachada_historica);

// 5. VERIFICAR VEGETACIÓN INVASIVA
console.log("\n5. VEGETACIÓN INVASIVA");
// Buscar en sectores a reparar
const sectores_reparar = encontrarValorEnTypeform("Sectores a reparar");
console.log("Sectores a reparar en Typeform:", sectores_reparar?.choices?.labels);
console.log("Sectores a reparar en merge:", ejemplo_merge.cleaned.fachada_1_sectores_a_reparar);

// 6. VERIFICAR EMPROLIJADO DE CABLES
console.log("\n6. EMPROLIJADO DE CABLES");
// También en sectores a reparar
console.log("¿Incluye 'Otros' en sectores?:", sectores_reparar?.choices?.labels?.includes("Otros"));

// 7. VERIFICAR MOLDURAS
console.log("\n7. MOLDURAS");
const molduras = encontrarValorEnTypeform("Molduras");
console.log("Molduras en Typeform:", molduras?.number);
console.log("Molduras en merge:", ejemplo_merge.cleaned.cantidad_de_molduras);

// 8. VERIFICAR DIMENSIONES DE BARRANDAS
console.log("\n8. DIMENSIONES DE BARRANDAS");
const largo_barandas = encontrarValorEnTypeform("Barandas de balcones - Cuánto miden las barandas");
const cant_barandas = encontrarValorEnTypeform("Barandas de balcones - Cuántas barandas hay");

console.log("Largo barandas en Typeform:", largo_barandas?.text);
console.log("Cantidad barandas en Typeform:", cant_barandas?.number);
console.log("Largo barandas en merge:", ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuanto_miden_las_barandas);
console.log("Cantidad barandas en merge:", ejemplo_merge.cleaned.fachada_1_barandas_de_balcones_cuantas_barandas_hay);

// Calcular tratamiento anticorrosivo esperado
const largo_barandas_num = parseFloat(largo_barandas?.text || "0");
const cant_barandas_num = cant_barandas?.number || 0;
const material_barandas = barandas_material?.choice?.label;
const tratamiento_barandas = trat_barandas?.choice?.label;

console.log("\nCÁLCULO ESPERADO TRATAMIENTO BARRANDAS:");
console.log(`Largo: ${largo_barandas_num}m`);
console.log(`Cantidad: ${cant_barandas_num}`);
console.log(`Material: ${material_barandas}`);
console.log(`Tratamiento: ${tratamiento_barandas}`);
console.log(`Es metálico: ${material_barandas === "Metálicas"}`);
console.log(`Aplicar tratamiento: ${tratamiento_barandas === "Si"}`);
console.log(`Resultado esperado: ${(material_barandas === "Metálicas" && tratamiento_barandas === "Si") ? largo_barandas_num * cant_barandas_num : 0}ml`);

// 9. VERIFICAR VALORES EN EXCEL
console.log("\n9. VALORES EN EXCEL (ejemplo merge)");
console.log("Tratamiento barandas en excel:", ejemplo_merge.calculadas.por_fachada[1].tratamiento_anticorrosivo_y_pintura_en_barandas_ml);
console.log("Re-barnizado pasamanos en excel:", ejemplo_merge.calculadas.por_fachada[1].re_barnizado_o_pintura_de_pasamanos_ml);

console.log("\n=== FIN DE VERIFICACIÓN ===");
