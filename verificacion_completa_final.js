/**
 * Verificación completa final - Uno por uno todos los valores
 */

const $json = require('./ej_respuesta.json')[0];
const ejemplo_merge = require('./ejemplo_merge.json')[0];

console.log("=== VERIFICACIÓN COMPLETA FINAL ===\n");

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

// Funciones auxiliares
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
const N = (v) => {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const parsed = parseFloat(String(v).replace(",", "."));
  return isFinite(parsed) ? parsed : 0;
};

console.log("=== 1. ANDAMIAJE TUBULAR ===");
const andamiaje = buscarRespuesta("andamiajes tubulares");
console.log("Campo encontrado:", andamiaje?.field);
console.log("Valor Typeform:", andamiaje?.answer?.number);
console.log("Valor en variables:", ejemplo_merge.variables?.andamiaje_tubular);
console.log("Valor en cleaned:", ejemplo_merge.cleaned?.cuantos_andamiajes_tubulares_se_necesitan);
console.log("✅ COINCIDE:", andamiaje?.answer?.number === ejemplo_merge.variables?.andamiaje_tubular);

console.log("\n=== 2. BALANCINES ELECTROMECÁNICOS ===");
const balancines = buscarRespuestaExacta("Cuántos balancines electromecánicos se necesitan?_ _");
console.log("Campo encontrado:", balancines?.field);
console.log("Valor Typeform:", balancines?.answer?.number);
console.log("Valor en variables:", ejemplo_merge.variables?.balancines_electromecanicos);
console.log("Valor en cleaned:", ejemplo_merge.cleaned?.cuantos_balancines_electromecanicos_se_necesitan);
console.log("✅ COINCIDE:", balancines?.answer?.number === ejemplo_merge.variables?.balancines_electromecanicos);

console.log("\n=== 3. METROS CÚBICOS DE TIERRA ===");
const tierra = buscarRespuestaExacta("1. Cuántos metros cúbicos de tierra hay que remover, para luego impermeabilizar cantero?");
console.log("Campo encontrado:", tierra?.field);
console.log("Valor Typeform:", tierra?.answer?.number);
console.log("Valor en variables:", ejemplo_merge.variables?.metros_cubicos_tierra_a_retirar);
console.log("✅ COINCIDE:", tierra?.answer?.number === ejemplo_merge.variables?.metros_cubicos_tierra_a_retirar);

console.log("\n=== 4. CABLES A EMPROLIJAR ===");
const cables = buscarRespuestaExacta("1. Cuántos cables hay que emprolijar o remover?");
console.log("Campo encontrado:", cables?.field);
console.log("Valor Typeform:", cables?.answer?.number);
console.log("Valor en variables:", ejemplo_merge.variables?.cables_a_emprolijar);
console.log("✅ COINCIDE:", cables?.answer?.number === ejemplo_merge.variables?.cables_a_emprolijar);

console.log("\n=== 5. VEGETACIÓN INVASIVA ===");
const sectores = buscarRespuestaExacta("1. Sectores a reparar");
const incluye_otros = sectores?.answer?.choices?.labels?.includes("Otros");
console.log("Sectores a reparar:", sectores?.answer?.choices?.labels);
console.log("Incluye 'Otros':", incluye_otros);
console.log("Valor esperado:", incluye_otros ? 1 : 0);
console.log("Valor en variables:", ejemplo_merge.variables?.vegetacion_invasiva_a_retirar);
console.log("✅ COINCIDE:", (incluye_otros ? 1 : 0) === ejemplo_merge.variables?.vegetacion_invasiva_a_retirar);

console.log("\n=== 6. TRATAMIENTO BARRANDAS ===");
const material_barandas = buscarRespuesta("Barandas de balcones - De qué material son");
const largo_barandas = buscarRespuesta("Barandas de balcones - Cuánto miden");
const cant_barandas = buscarRespuesta("Barandas de balcones - Cuántas barandas hay");
console.log("Material barandas:", material_barandas?.answer?.choice?.label);
console.log("Largo barandas:", largo_barandas?.answer?.text);
console.log("Cantidad barandas:", cant_barandas?.answer?.number);

const material_text = material_barandas?.answer?.choice?.label || "";
const es_metalico = material_text.toLowerCase().includes("hierro") || material_text.toLowerCase().includes("galvanizado");
const largo_num = N(largo_barandas?.answer?.text);
const cant_num = cant_barandas?.answer?.number || 0;
const tratamiento_esperado = es_metalico ? (largo_num * cant_num) : 0;

console.log("Es metálico:", es_metalico);
console.log("Cálculo esperado:", tratamiento_esperado);
console.log("Valor en Excel:", ejemplo_merge.calculadas?.por_fachada?.[1]?.tratamiento_anticorrosivo_y_pintura_en_barandas_ml);
console.log("✅ COINCIDE:", tratamiento_esperado === ejemplo_merge.calculadas?.por_fachada?.[1]?.tratamiento_anticorrosivo_y_pintura_en_barandas_ml);

console.log("\n=== 7. RE-BARNIZADO PASAMANOS ===");
const material_pasamanos = buscarRespuesta("Pasamanos de baranda de balcones - De qué material son");
const material_pasamanos_text = material_pasamanos?.answer?.choice?.label || "";
const es_madera_pasamanos = material_pasamanos_text.toLowerCase().includes("madera");
const rebarnizado_esperado = es_madera_pasamanos ? (largo_num * cant_num) : 0;

console.log("Material pasamanos:", material_pasamanos?.answer?.choice?.label);
console.log("Es madera:", es_madera_pasamanos);
console.log("Cálculo esperado:", rebarnizado_esperado);
console.log("Valor en Excel:", ejemplo_merge.calculadas?.por_fachada?.[1]?.re_barnizado_o_pintura_de_pasamanos_ml);
console.log("✅ COINCIDE:", rebarnizado_esperado === ejemplo_merge.calculadas?.por_fachada?.[1]?.re_barnizado_o_pintura_de_pasamanos_ml);

console.log("\n=== 8. FACHADA HISTÓRICA ===");
const fachada_historica = buscarRespuesta("fachada histórica");
const es_historica = hasLabelExact([fachada_historica?.answer?.choice?.label], "Si");
console.log("Fachada histórica:", fachada_historica?.answer?.choice?.label);
console.log("Es histórica:", es_historica);
console.log("Valor esperado:", es_historica ? 1 : 0);
console.log("Valor en Excel:", ejemplo_merge.calculadas?.por_fachada?.[1]?.reparaciones_de_revoques_en_fachada_historica_cantidad);
console.log("✅ COINCIDE:", (es_historica ? 1 : 0) === ejemplo_merge.calculadas?.por_fachada?.[1]?.reparaciones_de_revoques_en_fachada_historica_cantidad);

console.log("\n=== 9. MOLDURAS ===");
const molduras = buscarRespuesta("molduras");
const hay_molduras = hasLabelExact([molduras?.answer?.choice?.label], "Si");
console.log("Molduras:", molduras?.answer?.choice?.label);
console.log("Hay molduras:", hay_molduras);
console.log("Valor esperado:", hay_molduras ? 1 : 0);
console.log("Valor en Excel:", ejemplo_merge.calculadas?.por_fachada?.[1]?.cantidad_de_molduras_cantidad);
console.log("✅ COINCIDE:", (hay_molduras ? 1 : 0) === ejemplo_merge.calculadas?.por_fachada?.[1]?.cantidad_de_molduras_cantidad);

console.log("\n=== 10. MANO DE OBRA ===");
const capataz = buscarRespuesta("capataz");
const oficial = buscarRespuesta("oficial");
const ayudante = buscarRespuesta("ayudante");
console.log("Capataz Typeform:", capataz?.answer?.number);
console.log("Oficial Typeform:", oficial?.answer?.number);
console.log("Ayudante Typeform:", ayudante?.answer?.number);
console.log("Capataz variables:", ejemplo_merge.variables?.mano_obra?.capataz);
console.log("Oficial variables:", ejemplo_merge.variables?.mano_obra?.oficial);
console.log("Ayudante variables:", ejemplo_merge.variables?.mano_obra?.ayudante);

console.log("\n=== RESUMEN DE PROBLEMAS ===");
const problemas = [];
if (andamiaje?.answer?.number !== ejemplo_merge.variables?.andamiaje_tubular) problemas.push("Andamiaje tubular");
if (balancines?.answer?.number !== ejemplo_merge.variables?.balancines_electromecanicos) problemas.push("Balancines electromecánicos");
if (tierra?.answer?.number !== ejemplo_merge.variables?.metros_cubicos_tierra_a_retirar) problemas.push("Metros cúbicos tierra");
if (cables?.answer?.number !== ejemplo_merge.variables?.cables_a_emprolijar) problemas.push("Cables a emprolijar");
if ((incluye_otros ? 1 : 0) !== ejemplo_merge.variables?.vegetacion_invasiva_a_retirar) problemas.push("Vegetación invasiva");
if (tratamiento_esperado !== ejemplo_merge.calculadas?.por_fachada?.[1]?.tratamiento_anticorrosivo_y_pintura_en_barandas_ml) problemas.push("Tratamiento barandas");
if (rebarnizado_esperado !== ejemplo_merge.calculadas?.por_fachada?.[1]?.re_barnizado_o_pintura_de_pasamanos_ml) problemas.push("Re-barnizado pasamanos");
if ((es_historica ? 1 : 0) !== ejemplo_merge.calculadas?.por_fachada?.[1]?.reparaciones_de_revoques_en_fachada_historica_cantidad) problemas.push("Fachada histórica");
if ((hay_molduras ? 1 : 0) !== ejemplo_merge.calculadas?.por_fachada?.[1]?.cantidad_de_molduras_cantidad) problemas.push("Molduras");

console.log("Problemas encontrados:", problemas.length > 0 ? problemas : "NINGUNO");
console.log("Total de problemas:", problemas.length);
