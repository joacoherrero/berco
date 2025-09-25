/**
 * Test de correcciones con ref IDs
 */

const $json = require('./ej_respuesta.json')[0];

// Simulamos las funciones del código
const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const hasLabelExact = (vals, target) => {
  if (!vals) return false;
  const array = Array.isArray(vals) ? vals : [vals];
  return array.some(l => norm(l) === norm(target));
};
const N = (v) => {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const parsed = parseFloat(String(v).replace(",", "."));
  return isFinite(parsed) ? parsed : 0;
};
const ensureArray = (val) => Array.isArray(val) ? val : (val ? [val] : []);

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

console.log("=== TEST CORRECCIONES CON REF IDs ===\n");

// Variables específicas corregidas
const METROS_CUBICOS_TIERRA = N(get("2550c947-ce9c-431c-91ea-056816c67d2b"));
const CANTIDAD_CABLES = N(get("4d37cfc3-c96f-48df-9fad-38665a20f751"));
const EMPROLIJADO_CABLES_SI = hasLabelExact(get("d81b5359-19e8-4c18-bd66-3afacfd5058f"), "Si");
const RETIRO_TIERRA_SI = hasLabelExact(get("488a348a-1a84-4442-97b3-89a78830a501"), "Si");
const MOLDURAS_SI = hasLabelExact(get("447b535e-e00c-4529-a284-2900c80848ef"), "Si");

console.log("1. METROS CÚBICOS DE TIERRA:");
console.log("Valor obtenido:", METROS_CUBICOS_TIERRA);
console.log("✅ CORRECTO:", METROS_CUBICOS_TIERRA === 16);

console.log("\n2. CABLES A EMPROLIJAR:");
console.log("Valor obtenido:", CANTIDAD_CABLES);
console.log("✅ CORRECTO:", CANTIDAD_CABLES === 15);

console.log("\n3. EMPROLIJADO CABLES (SÍ/NO):");
console.log("Valor obtenido:", EMPROLIJADO_CABLES_SI);
console.log("✅ CORRECTO:", EMPROLIJADO_CABLES_SI === true);

console.log("\n4. RETIRO TIERRA (SÍ/NO):");
console.log("Valor obtenido:", RETIRO_TIERRA_SI);
console.log("✅ CORRECTO:", RETIRO_TIERRA_SI === true);

console.log("\n5. MOLDURAS (SÍ/NO):");
console.log("Valor obtenido:", MOLDURAS_SI);
console.log("✅ CORRECTO:", MOLDURAS_SI === true);

console.log("\n6. CÁLCULOS FINALES:");
// Obtener sectores a reparar para vegetación invasiva
const sectores = get("fachada_1_sectores_a_reparar");
const INCLUYE_OTROS = ensureArray(sectores).some(s => norm(s).includes("otros"));

const vegetacion_invasiva = INCLUYE_OTROS ? 1 : 0;
const cables_a_emprolijar = EMPROLIJADO_CABLES_SI ? CANTIDAD_CABLES : 0;
const metros_cubicos_tierra = RETIRO_TIERRA_SI ? METROS_CUBICOS_TIERRA : 0;
const molduras_cantidad = MOLDURAS_SI ? 1 : 0;

console.log("Vegetación invasiva:", vegetacion_invasiva);
console.log("Cables a emprolijar:", cables_a_emprolijar);
console.log("Metros cúbicos tierra:", metros_cubicos_tierra);
console.log("Molduras cantidad:", molduras_cantidad);

console.log("\n=== VERIFICACIÓN FINAL ===");
console.log("✅ Metros cúbicos tierra:", metros_cubicos_tierra === 16);
console.log("✅ Cables a emprolijar:", cables_a_emprolijar === 15);
console.log("✅ Vegetación invasiva:", vegetacion_invasiva === 1);
console.log("✅ Molduras cantidad:", molduras_cantidad === 1);
