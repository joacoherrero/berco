/**
 * Test de la función get() corregida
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

// Función get() corregida
const get = (key) => {
  // Si es un ref ID (formato UUID), buscar en el objeto original de Typeform
  if (key.match(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i)) {
    const formResponse = $json?.body?.form_response || $json?.form_response || $json;
    if (!formResponse?.answers) return null;
    
    const answer = formResponse.answers.find(a => a.field?.ref === key);
    if (!answer) return null;
    
    switch (answer.type) {
      case "number": return answer.number;
      case "text": return answer.text;
      case "choice": return answer.choice?.label;
      case "choices": return answer.choices?.labels;
      default: return null;
    }
  }
  
  // Si no es ref ID, buscar en cleaned como antes
  return null; // Por ahora retornamos null para ref IDs no UUID
};

console.log("=== TEST FUNCIÓN GET() CORREGIDA ===\n");

// Test con ref IDs
console.log("1. ANDAMIAJE TUBULAR:");
const andamiaje = get("3b1607e0-4750-47cf-8fdc-9696d409d983");
console.log("Valor obtenido:", andamiaje);
console.log("✅ CORRECTO:", andamiaje === 34);

console.log("\n2. BALANCINES ELECTROMECÁNICOS:");
const balancines = get("ba326f97-d3c2-467f-aaf4-a19a0c1753dd");
console.log("Valor obtenido:", balancines);
console.log("✅ CORRECTO:", balancines === 3);

console.log("\n3. METROS CÚBICOS DE TIERRA:");
const tierra = get("2550c947-ce9c-431c-91ea-056816c67d2b");
console.log("Valor obtenido:", tierra);
console.log("✅ CORRECTO:", tierra === 16);

console.log("\n4. CABLES A EMPROLIJAR:");
const cables = get("4d37cfc3-c96f-48df-9fad-38665a20f751");
console.log("Valor obtenido:", cables);
console.log("✅ CORRECTO:", cables === 15);

console.log("\n5. EMPROLIJADO CABLES (SÍ/NO):");
const emprolijado = get("d81b5359-19e8-4c18-bd66-3afacfd5058f");
console.log("Valor obtenido:", emprolijado);
console.log("✅ CORRECTO:", emprolijado === "Si");

console.log("\n6. RETIRO TIERRA (SÍ/NO):");
const retiro_tierra = get("488a348a-1a84-4442-97b3-89a78830a501");
console.log("Valor obtenido:", retiro_tierra);
console.log("✅ CORRECTO:", retiro_tierra === "Si");

console.log("\n7. MOLDURAS (SÍ/NO):");
const molduras = get("447b535e-e00c-4529-a284-2900c80848ef");
console.log("Valor obtenido:", molduras);
console.log("✅ CORRECTO:", molduras === "Si");

console.log("\n8. SECTORES A REPARAR:");
const sectores = get("ed144785-cce1-4914-bca8-94060059207e");
console.log("Valor obtenido:", sectores);
console.log("Incluye 'Otros':", sectores?.includes("Otros"));

console.log("\n=== CÁLCULOS FINALES ===");
const EMPROLIJADO_CABLES_SI = hasLabelExact([emprolijado], "Si");
const RETIRO_TIERRA_SI = hasLabelExact([retiro_tierra], "Si");
const MOLDURAS_SI = hasLabelExact([molduras], "Si");
const INCLUYE_OTROS = sectores?.includes("Otros");

const vegetacion_invasiva = INCLUYE_OTROS ? 1 : 0;
const cables_a_emprolijar = EMPROLIJADO_CABLES_SI ? N(cables) : 0;
const metros_cubicos_tierra = RETIRO_TIERRA_SI ? N(tierra) : 0;
const molduras_cantidad = MOLDURAS_SI ? 1 : 0;

console.log("Variables globales calculadas:");
console.log("- andamiaje_tubular:", N(andamiaje));
console.log("- balancines_electromecanicos:", N(balancines));
console.log("- vegetacion_invasiva_a_retirar:", vegetacion_invasiva);
console.log("- cables_a_emprolijar:", cables_a_emprolijar);
console.log("- metros_cubicos_tierra_a_retirar:", metros_cubicos_tierra);
console.log("- cantidad_de_molduras_cantidad:", molduras_cantidad);

console.log("\n=== VERIFICACIÓN FINAL ===");
console.log("✅ Andamiaje tubular (34):", N(andamiaje) === 34);
console.log("✅ Balancines electromecánicos (3):", N(balancines) === 3);
console.log("✅ Metros cúbicos tierra (16):", metros_cubicos_tierra === 16);
console.log("✅ Cables a emprolijar (15):", cables_a_emprolijar === 15);
console.log("✅ Vegetación invasiva (1):", vegetacion_invasiva === 1);
console.log("✅ Molduras cantidad (1):", molduras_cantidad === 1);
