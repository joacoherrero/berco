/**
 * Debug específico para vegetación invasiva
 */

const $json = require('./ej_respuesta.json')[0];

// Función get simulada
function get(ref) {
  const formResponse = $json?.body?.form_response;
  if (!formResponse?.answers) return null;
  
  const answer = formResponse.answers.find(a => a.field?.ref === ref);
  if (!answer) return null;
  
  if (answer.type === "number") return answer.number;
  if (answer.type === "text") return answer.text;
  if (answer.type === "choice") return answer.choice?.label;
  if (answer.type === "choices") return answer.choices?.labels;
  
  return null;
}

const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const ensureArray = (val) => Array.isArray(val) ? val : (val ? [val] : []);

console.log("=== DEBUG VEGETACIÓN INVASIVA ===\n");

// Buscar sectores a reparar
const sectores = get("fachada_1_sectores_a_reparar");
console.log("Sectores obtenidos:", sectores);
console.log("Tipo:", typeof sectores);
console.log("Es array:", Array.isArray(sectores));

if (sectores) {
  console.log("\nSectores individuales:");
  sectores.forEach((s, i) => {
    console.log(`${i}: "${s}" -> normalizado: "${norm(s)}"`);
    console.log(`  Contiene "otros": ${norm(s).includes("otros")}`);
  });
  
  const INCLUYE_OTROS = ensureArray(sectores).some(s => norm(s).includes("otros"));
  console.log("\nIncluye 'Otros':", INCLUYE_OTROS);
  console.log("Valor esperado para vegetación:", INCLUYE_OTROS ? 1 : 0);
}

// Buscar también por título
const formResponse = $json?.body?.form_response;
if (formResponse?.definition?.fields) {
  console.log("\n=== BÚSQUEDA POR TÍTULO ===");
  const field = formResponse.definition.fields.find(f => f.title && f.title.includes("Sectores a reparar"));
  if (field) {
    console.log("Campo encontrado:", field.title);
    console.log("Ref:", field.ref);
    
    const answer = formResponse.answers.find(a => a.field?.ref === field.ref);
    if (answer) {
      console.log("Respuesta:", answer.choices?.labels);
    }
  }
}
