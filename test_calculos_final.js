/**
 * Script de prueba para verificar los cálculos con datos actualizados
 * Simula el comportamiento del nodo Code de n8n
 */

// Simulamos el input de n8n
const $json = require('./ej_respuesta.json')[0];

// Copiamos el código del nodo parseo mejorado
const formResponse = $json?.body?.form_response || $json?.form_response || $json;
if (!formResponse?.definition || !formResponse?.answers) {
  console.log("Error: No encuentro form_response.definition/answers en el input");
  process.exit(1);
}

const fields = formResponse.definition.fields;
const answers = formResponse.answers;

// Helpers de normalización
const toSnake = (s) => (s || "")
  .toString()
  .toLowerCase()
  .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // saca acentos
  .replace(/[^a-z0-9]+/g, "_")
  .replace(/^_+|_+$/g, "");

const trimUnders = (s) => s.replace(/^_+|_+$/g, "");

const parseTitle = (title) => {
  const m = (title || "").match(/^\s*(\d+)\.\s*(.*)$/);
  if (m) {
    const n = parseInt(m[1], 10);
    const base = m[2] || "";
    return { n: (n >= 1 && n <= 4) ? n : null, base };
  }
  return { n: null, base: title || "" };
};

// Mapa ref -> { varName, fachadaN (1..4|null) }
const fieldMap = {};
fields.forEach(f => {
  const { n, base } = parseTitle(f.title);
  const baseSnake = toSnake(base);
  const varName = n ? `fachada_${n}_${baseSnake}` : toSnake(f.title);
  fieldMap[f.ref] = { varName: trimUnders(varName), fachada: n };
});

// Limpieza: respuesta → objeto plano cleaned
const cleaned = {};
const ensureArray = (v) => Array.isArray(v) ? v : (v != null ? [v] : []);
const isFiniteNum = (x) => typeof x === "number" && isFinite(x);
const toNum = (v) => {
  if (v === null || v === undefined) return 0;
  if (typeof v === "number") return isFinite(v) ? v : 0;
  const parsed = parseFloat(String(v).replace(",", "."));
  return isFinite(parsed) ? parsed : 0;
};

answers.forEach(a => {
  const ref = a?.field?.ref;
  if (!ref || !fieldMap[ref]) return;
  const { varName } = fieldMap[ref];

  switch (a.type) {
    case "text":
      cleaned[varName] = a.text;
      break;
    case "date":
      cleaned[varName] = a.date;
      break;
    case "number":
      cleaned[varName] = toNum(a.number);
      break;
    case "choice":
      cleaned[varName] = [a.choice?.label].filter(Boolean);
      break;
    case "choices":
      cleaned[varName] = a.choices?.labels || [];
      break;
    case "boolean":
      cleaned[varName] = !!a.boolean;
      break;
    default:
      cleaned[varName] = a[a.type] ?? null;
  }
});

// Helpers de cálculos
const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const hasLabelExact = (vals, target) => ensureArray(vals).some(l => norm(l) === norm(target));
const hasWord = (vals, word) => ensureArray(vals).some(l => norm(l).includes(norm(word)));
const N = (v) => toNum(v);

// Getters globales
const get = (key) => cleaned[key];

// Getters por fachada
const GF = (n, baseSnake) => cleaned[`fachada_${n}_${baseSnake}`];

// Variables globales de materiales
const MAT_BARANDAS = get("barandas_de_balcones_de_que_material_son");
const MAT_PASAMANOS = get("pasamanos_de_baranda_de_balcones_de_que_material_son");
const MATERIAL_MARCO = get("seleccionar_material_del_marco");

// Reglas de materiales
const ES_METAL_BARANDA = hasLabelExact(MAT_BARANDAS, "Metálicas") || hasWord(MAT_BARANDAS, "hierro");
const ES_MADERA_BARANDA = hasLabelExact(MAT_BARANDAS, "Madera");
const ES_METAL_PASAMANOS = hasLabelExact(MAT_PASAMANOS, "Metálicos") || hasWord(MAT_PASAMANOS, "hierro");
const ES_MADERA_PASAMANOS = hasLabelExact(MAT_PASAMANOS, "Madera");
const MARCO_ES_METAL = hasLabelExact(MATERIAL_MARCO, "Hierro");

console.log("=== MATERIALES DETECTADOS ===");
console.log("Barandas:", MAT_BARANDAS, "- Es metal:", ES_METAL_BARANDA, "- Es madera:", ES_MADERA_BARANDA);
console.log("Pasamanos:", MAT_PASAMANOS, "- Es metal:", ES_METAL_PASAMANOS, "- Es madera:", ES_MADERA_PASAMANOS);
console.log("Marco:", MATERIAL_MARCO, "- Es metal:", MARCO_ES_METAL);

// Variables globales de superficies y materiales
const MATERIAL_MURO = get("muro_material");
const MATERIAL_FRENTINES = get("1_frentines_material");
const MATERIAL_CUBIERTA = get("de_que_material_son");
const MATERIAL_CIELORRASO = get("seleccionar_material");

console.log("\n=== MATERIALES DE CONSTRUCCIÓN ===");
console.log("Muro:", MATERIAL_MURO);
console.log("Frentines:", MATERIAL_FRENTINES);
console.log("Cubierta:", MATERIAL_CUBIERTA);
console.log("Cielorraso:", MATERIAL_CIELORRASO);

// Cálculos por fachada (solo fachada 1 para este test)
const f = 1;

// Datos base por fachada
const LARGO_FACHADA = N(GF(f, "largo_de_la_fachada_en_metros_completar_con_numeros"));
const ALTO_FACHADA = N(GF(f, "alto_de_la_fachada_en_metros_completar_con_numeros"));
const SUP_FACHADA = LARGO_FACHADA * ALTO_FACHADA;

const L_FRENTINES = N(GF(f, "largo_de_los_frentines_en_metros_completar_con_numeros"));
const A_FRENTINES = N(GF(f, "alto_de_los_frentines_en_metros_completar_con_numeros"));
const C_FRENTINES = N(GF(f, "cantidad_de_frentines_completar_con_numeros"));
const SUP_FRENTINES_F = L_FRENTINES * A_FRENTINES * C_FRENTINES;

// Aberturas
const AN_VENT_VACIO = N(GF(f, "ancho_de_las_ventanas_que_dan_al_vacio_en_metros_completar_con_numeros"));
const AL_VENT_VACIO = N(GF(f, "alto_de_las_ventanas_que_dan_al_vacio_en_metros_completar_con_numeros"));
const C_VENT_VACIO = N(GF(f, "cantidad_de_ventanas_que_dan_al_vacio_completar_con_numeros"));

const AN_VENT_BALCON = N(GF(f, "ancho_de_las_ventanas_que_dan_al_balcon_en_metros_completar_con_numeros"));
const AL_VENT_BALCON = N(GF(f, "alto_de_las_ventanas_que_dan_al_balcon_en_metros_completar_con_numeros"));
const C_VENT_BALCON = N(GF(f, "cantidad_de_ventanas_que_dan_al_balcon_en_unidades_completar_con_numeros"));

// Superficie de muro = superficie fachada - superficie frentines - superficie aberturas
const SUP_ABERTURAS = (AN_VENT_VACIO * AL_VENT_VACIO * C_VENT_VACIO) + (AN_VENT_BALCON * AL_VENT_BALCON * C_VENT_BALCON);
const SUP_MURO = SUP_FACHADA - SUP_FRENTINES_F - SUP_ABERTURAS;

// Barandas
const L_BARANDAS = N(GF(f, "barandas_de_balcones_cuanto_miden_las_barandas"));
const C_BARANDAS = N(GF(f, "barandas_de_balcones_cuantas_barandas_hay"));

// Tratamientos (sí/no) por fachada
const LIMPIEZA_FACHADA = get(`fachada_${f}_se_necesita_limpiar_la_fachada`);
const TRAT_BARANDAS = get(`fachada_${f}_hay_que_aplicar_tratamiento_anticorrosivo_y_pintura_en_barandas_de_balcon`);
const REBARN_PASAMANOS = get(`fachada_${f}_hay_que_aplicar_re_barnizado_o_pintura_de_pasamanos_de_barandas_de_balcon`);

// Vidrios
const REEMPL_VIDRIOS_SI = hasLabelExact(get("hay_que_reemplazar_los_vidrios"), "Si");
const L_VID = N(get(`fachada_${f}_largo_de_los_vidrios`));
const A_VID = N(get(`fachada_${f}_alto_de_los_vidrios`));
const C_VID = N(get(`fachada_${f}_cuantos_vidrios_hay_que_reemplazar`));

console.log("\n=== DIMENSIONES FACHADA 1 ===");
console.log(`Largo fachada: ${LARGO_FACHADA}m, Alto fachada: ${ALTO_FACHADA}m`);
console.log(`Superficie fachada: ${SUP_FACHADA}m²`);
console.log(`Superficie frentines: ${SUP_FRENTINES_F}m²`);
console.log(`Superficie aberturas: ${SUP_ABERTURAS}m²`);
console.log(`Superficie muro: ${SUP_MURO}m²`);
console.log(`Barandas: ${L_BARANDAS}m x ${C_BARANDAS} unidades = ${L_BARANDAS * C_BARANDAS}ml`);

console.log("\n=== TRATAMIENTOS FACHADA 1 ===");
console.log("Limpieza fachada:", LIMPIEZA_FACHADA);
console.log("Tratamiento barandas:", TRAT_BARANDAS);
console.log("Re-barnizado pasamanos:", REBARN_PASAMANOS);
console.log("Reemplazar vidrios:", REEMPL_VIDRIOS_SI);

// Cálculos principales
const calculos = {
  // 1. Limpieza de los sectores a intervenir (m²)
  limpieza_m2: hasLabelExact(LIMPIEZA_FACHADA, "Si") ? SUP_FACHADA : 0,

  // 13. Tratamiento anticorrosivo y pintura en barandas de balcón (ml)
  tratamiento_barandas_ml: (ES_METAL_BARANDA && hasLabelExact(TRAT_BARANDAS, "Si")) ? (L_BARANDAS * C_BARANDAS) : 0,

  // 14. Re-barnizado o pintura de pasamanos de barandas (ml)
  rebarnizado_pasamanos_ml: (ES_MADERA_BARANDA && hasLabelExact(REBARN_PASAMANOS, "Si")) ? (L_BARANDAS * C_BARANDAS) : 0,

  // 21. Reemplazo de vidrios (m²)
  reemplazo_vidrios_m2: REEMPL_VIDRIOS_SI ? (L_VID * A_VID * C_VID) : 0,
};

console.log("\n=== RESULTADOS DE CÁLCULOS FACHADA 1 ===");
console.log(`Limpieza de sectores: ${calculos.limpieza_m2}m²`);
console.log(`Tratamiento barandas: ${calculos.tratamiento_barandas_ml}ml`);
console.log(`Re-barnizado pasamanos: ${calculos.rebarnizado_pasamanos_ml}ml`);
console.log(`Reemplazo vidrios: ${calculos.reemplazo_vidrios_m2}m²`);

// Verificar con el ejemplo esperado
const ejemplo = require('./ejemplo_merge.json')[0];
const calculadas_ejemplo = ejemplo.calculadas;

console.log("\n=== COMPARACIÓN CON EJEMPLO ESPERADO ===");
console.log(`Limpieza - Calculado: ${calculos.limpieza_m2}, Esperado: ${calculadas_ejemplo.por_fachada[1].limpieza_de_los_sectores_a_intervenir_m2}`);
console.log(`Tratamiento barandas - Calculado: ${calculos.tratamiento_barandas_ml}, Esperado: ${calculadas_ejemplo.por_fachada[1].tratamiento_anticorrosivo_y_pintura_en_barandas_ml}`);
console.log(`Reemplazo vidrios - Calculado: ${calculos.reemplazo_vidrios_m2}, Esperado: ${calculadas_ejemplo.por_fachada[1].reemplazo_de_vidrios_m2}`);

// Verificar algunos cálculos más
console.log("\n=== VERIFICACIÓN ADICIONAL ===");
console.log(`Superficie fachada calculada: ${SUP_FACHADA}m²`);
console.log(`Superficie fachada esperada: ${calculadas_ejemplo.por_fachada[1].limpieza_de_los_sectores_a_intervenir_m2}m²`);
console.log(`Coincide: ${SUP_FACHADA === calculadas_ejemplo.por_fachada[1].limpieza_de_los_sectores_a_intervenir_m2}`);

console.log("\n=== TEST COMPLETADO ===");
