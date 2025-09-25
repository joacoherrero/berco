/**
 * Test final con todas las correcciones aplicadas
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

console.log("=== TEST FINAL CON TODAS LAS CORRECCIONES ===\n");

// Variables específicas corregidas con ref IDs
const METROS_CUBICOS_TIERRA = N(get("2550c947-ce9c-431c-91ea-056816c67d2b"));
const CANTIDAD_CABLES = N(get("4d37cfc3-c96f-48df-9fad-38665a20f751"));
const EMPROLIJADO_CABLES_SI = hasLabelExact(get("d81b5359-19e8-4c18-bd66-3afacfd5058f"), "Si");
const RETIRO_TIERRA_SI = hasLabelExact(get("488a348a-1a84-4442-97b3-89a78830a501"), "Si");
const MOLDURAS_SI = hasLabelExact(get("447b535e-e00c-4529-a284-2900c80848ef"), "Si");
const SECTORES_REPARAR = get("ed144785-cce1-4914-bca8-94060059207e");
const INCLUYE_OTROS = ensureArray(SECTORES_REPARAR).some(s => norm(s).includes("otros"));

// Balancines y andamiaje - CORREGIDOS CON REF IDs
const BALANCINES = N(get("ba326f97-d3c2-467f-aaf4-a19a0c1753dd"));
const ANDAMIAJE = N(get("3b1607e0-4750-47cf-8fdc-9696d409d983"));

console.log("=== VALORES OBTENIDOS ===");
console.log("Andamiaje tubular:", ANDAMIAJE);
console.log("Balancines electromecánicos:", BALANCINES);
console.log("Metros cúbicos tierra:", METROS_CUBICOS_TIERRA);
console.log("Cables a emprolijar:", CANTIDAD_CABLES);
console.log("Vegetación invasiva:", INCLUYE_OTROS ? 1 : 0);
console.log("Molduras:", MOLDURAS_SI ? 1 : 0);

console.log("\n=== CÁLCULOS FINALES ===");
const vegetacion_invasiva = INCLUYE_OTROS ? 1 : 0;
const cables_a_emprolijar = EMPROLIJADO_CABLES_SI ? CANTIDAD_CABLES : 0;
const metros_cubicos_tierra = RETIRO_TIERRA_SI ? METROS_CUBICOS_TIERRA : 0;
const molduras_cantidad = MOLDURAS_SI ? 1 : 0;

console.log("Variables globales calculadas:");
console.log("- andamiaje_tubular:", ANDAMIAJE);
console.log("- balancines_electromecanicos:", BALANCINES);
console.log("- vegetacion_invasiva_a_retirar:", vegetacion_invasiva);
console.log("- cables_a_emprolijar:", cables_a_emprolijar);
console.log("- metros_cubicos_tierra_a_retirar:", metros_cubicos_tierra);

console.log("\nVariables por fachada calculadas:");
console.log("- cantidad_de_molduras_cantidad:", molduras_cantidad);

console.log("\n=== VERIFICACIÓN CONTRA VALORES ESPERADOS ===");
console.log("✅ Andamiaje tubular (34):", ANDAMIAJE === 34);
console.log("✅ Balancines electromecánicos (3):", BALANCINES === 3);
console.log("✅ Metros cúbicos tierra (16):", metros_cubicos_tierra === 16);
console.log("✅ Cables a emprolijar (15):", cables_a_emprolijar === 15);
console.log("✅ Vegetación invasiva (1):", vegetacion_invasiva === 1);
console.log("✅ Molduras cantidad (1):", molduras_cantidad === 1);

console.log("\n=== RESUMEN ===");
const total_correctos = [
  ANDAMIAJE === 34,
  BALANCINES === 3,
  metros_cubicos_tierra === 16,
  cables_a_emprolijar === 15,
  vegetacion_invasiva === 1,
  molduras_cantidad === 1
].filter(Boolean).length;

console.log(`Total de valores correctos: ${total_correctos}/6`);
console.log("Estado:", total_correctos === 6 ? "✅ TODOS CORRECTOS" : "❌ HAY ERRORES");
