/**
 * n8n Code node (JavaScript) - Versión mejorada y optimizada
 * INPUT: objeto Typeform completo (webhook) en $json
 * OUTPUT: {
 *   cleaned: {...},         // respuestas limpias y normalizadas
 *   calculadas: {
 *     por_fachada: { 1:{...}, 2:{...}, 3:{...}, 4:{...} },
 *     totales: {...}
 *   }
 * }
 */

// =====================
// 1) Limpieza / Normalización
// =====================

const formResponse = $json?.body?.form_response || $json?.form_response || $json;
if (!formResponse?.definition || !formResponse?.answers) {
  return [{ json: { error: "No encuentro form_response.definition/answers en el input" } }];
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
  // Detecta si el título inicia con "N. " -> devuelve { n: 1..4|null, base: string sin el "N. " }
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
      // Fallback: intenta guardar el valor bruto
      cleaned[varName] = a[a.type] ?? null;
  }
});

// =====================
// 2) Cálculos según las reglas proporcionadas
// =====================

// Helpers de cálculos
const norm = (s) => (s || "").toString().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const hasLabelExact = (vals, target) => ensureArray(vals).some(l => norm(l) === norm(target));
const hasWord = (vals, word) => ensureArray(vals).some(l => norm(l).includes(norm(word)));
const N = (v) => toNum(v);

// Getters globales - CORREGIDO PARA MANEJAR REF IDs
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
  return cleaned[key];
};

// Getters por fachada
const GF = (n, baseSnake) => cleaned[`fachada_${n}_${baseSnake}`];

// Variables globales de materiales
const MAT_BARANDAS = get("barandas_de_balcones_de_que_material_son");
const MAT_PASAMANOS = get("pasamanos_de_baranda_de_balcones_de_que_material_son");
const MATERIAL_MARCO = get("seleccionar_material_del_marco");

// Reglas de materiales - CORREGIDAS
const ES_METAL_BARANDA = hasLabelExact(MAT_BARANDAS, "Metálicas") || hasWord(MAT_BARANDAS, "hierro") || hasWord(MAT_BARANDAS, "galvanizado");
const ES_MADERA_BARANDA = hasLabelExact(MAT_BARANDAS, "Madera");
const ES_METAL_PASAMANOS = hasLabelExact(MAT_PASAMANOS, "Metálicos") || hasWord(MAT_PASAMANOS, "hierro") || hasWord(MAT_PASAMANOS, "galvanizado");
const ES_MADERA_PASAMANOS = hasLabelExact(MAT_PASAMANOS, "Madera");
const MARCO_ES_METAL = hasLabelExact(MATERIAL_MARCO, "Hierro");

// Variables globales de superficies y materiales
const MATERIAL_MURO = get("muro_material") || get("1_muro_material");
const MATERIAL_FRENTINES = get("frentines_material") || get("1_frentines_material");
const MATERIAL_CUBIERTA = get("de_que_material_son");
const MATERIAL_CIELORRASO = get("seleccionar_material");

  // Variables globales para sellados y cantidades
const M_SELLADO_MARCO_MURO = N(get("sellado_de_marco_muro"));
const M_JUNTA_ENTRE_PLACAS = N(get("sellado_de_junta_entre_placas"));

// Variables globales para sectores a reparar - CORREGIDO CON REF ID
const SECTORES_REPARAR = get("ed144785-cce1-4914-bca8-94060059207e");
const INCLUYE_OTROS = ensureArray(SECTORES_REPARAR).some(s => norm(s).includes("otros"));

// Variables específicas encontradas en Typeform - CORREGIDAS CON REF IDs
const METROS_CUBICOS_TIERRA = N(get("2550c947-ce9c-431c-91ea-056816c67d2b"));
const CANTIDAD_CABLES = N(get("4d37cfc3-c96f-48df-9fad-38665a20f751"));
const EMPROLIJADO_CABLES_SI = hasLabelExact(get("d81b5359-19e8-4c18-bd66-3afacfd5058f"), "Si");
const RETIRO_TIERRA_SI = hasLabelExact(get("488a348a-1a84-4442-97b3-89a78830a501"), "Si");

// -----------------------------
// Cálculos POR FACHADA (1..4)
// -----------------------------
const por_fachada = {};

for (let f = 1; f <= 4; f++) {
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
  // Como los campos de tratamiento no existen en Typeform, asumimos que:
  // - Si material es metálico → aplicar tratamiento anticorrosivo
  // - Si material es madera → aplicar re-barnizado
  const TRAT_BARANDAS = ES_METAL_BARANDA ? ["Si"] : ["No"];
  const REBARN_PASAMANOS = ES_MADERA_PASAMANOS ? ["Si"] : ["No"];

  // Vidrios
  const REEMPL_VIDRIOS_SI = hasLabelExact(get("hay_que_reemplazar_los_vidrios"), "Si");
  const L_VID = N(get(`fachada_${f}_largo_de_los_vidrios`));
  const A_VID = N(get(`fachada_${f}_alto_de_los_vidrios`));
  const C_VID = N(get(`fachada_${f}_cuantos_vidrios_hay_que_reemplazar`));

  // Marcos y persianas
  const TRAT_MARCOS_VACIO_SI = hasLabelExact(get(`fachada_${f}_hay_que_aplicar_tratamiento_anticorrosivo_y_pintura_en_marcos_exteriores_de_aberturas_que_dan_al_vacio_lo_que_se_ve_del_exterior_con_la_cortina_baja`), "Si");
  const TRAT_MARCOS_BALCON_SI = hasLabelExact(get(`fachada_${f}_hay_que_aplicar_tratamiento_anticorrosivo_y_pintura_en_marcos_exteriores_de_aberturas_que_dan_al_balcon`), "Si");

  const PERSIANA_VACIO_SI = hasLabelExact(get(`fachada_${f}_hay_que_aplicar_re_barnizado_o_pintura_de_persianas_que_dan_al_vacio`), "Si");
  const PERSIANA_BALCON_SI = hasLabelExact(get(`fachada_${f}_hay_que_aplicar_re_barnizado_o_pintura_de_persianas_que_dan_al_balcon`), "Si");

  // Cubiertas por fachada
  const L_CUBIERTA = N(get(`fachada_${f}_largo_de_la_cubierta_o_techo_ingresar_en_metros_en_numeros`));
  const A_CUBIERTA = N(get(`fachada_${f}_ancho_de_la_cubierta_o_techo`));
  const C_CUBIERTAS = N(get(`fachada_${f}_cantidad_de_cubiertas_o_techos`));

  // Cielorrasos por fachada
  const L_CIELORRASO = N(get(`fachada_${f}_largo_de_los_cielorrasos`));
  const A_CIELORRASO = N(get(`fachada_${f}_ancho_de_los_cielorrasos`));
  const C_CIELORRASOS = N(get(`fachada_${f}_cantidad_de_cielorrasos`));

  // ---- Cálculos según las reglas proporcionadas ----
  const fachadaCalc = {
    // 1. Limpieza de los sectores a intervenir (m²)
    limpieza_de_los_sectores_a_intervenir_m2: hasLabelExact(LIMPIEZA_FACHADA, "Si") ? SUP_FACHADA : 0,

    // 2. Reparaciones en hormigón / mampostería (m²) - placeholder según relevamiento
    reparaciones_en_hormigon_mamposteria: N(get(`fachada_${f}_muro_cuantas_reparaciones_de_hormigon_hay_que_realizar`)) + N(get(`fachada_${f}_frentines_cuantas_reparaciones_de_hormigon_hay_que_realizar`)),

    // 3. Sellado de grietas, rajaduras y fisuras (ml) - placeholder según relevamiento
    sellado_de_grietas_rajaduras_y_fisuras_ml: N(get(`fachada_${f}_muros_cuantas_grietas_rajaduras_y_fisuras_hay_que_reparar`)) + N(get(`fachada_${f}_frentines_cuantas_grietas_rajaduras_y_fisuras_hay_que_reparar`)),

    // 4. Reparación en áreas de ladrillo visto / tejuelas (m²)
    reparacion_en_areas_de_ladrillo_visto_m2: hasLabelExact(get(`fachada_${f}_muro_se_necesita_reparacion_en_areas_de_ladrillo_visto_tejuelas`), "Si") ? N(get(`fachada_${f}_muro_cuantos_metros_cuadrados_de_ladrillo_visto_tejuela_hay_que_reparar`)) : 0,

    // 5. Reparaciones de revoques en fachada histórica (u)
    reparaciones_de_revoques_en_fachada_historica_cantidad: hasLabelExact(get("es_un_edificio_con_fachada_historica"), "Si") ? 1 : 0,

    // 6. Impermeabilización y pintura (m²)
    impermeabilizacion_y_pintura_m2: 
      (hasWord(MATERIAL_MURO, "pintura") ? SUP_MURO : 0) + 
      (hasWord(MATERIAL_FRENTINES, "pintura") ? SUP_FRENTINES_F : 0),

    // 7. Aplicación de revestimiento renovador símil pétreo (m²)
    aplicacion_revestimiento_simil_petreo_m2: 
      hasWord(MATERIAL_MURO, "revestimiento") ? (SUP_MURO + SUP_ABERTURAS) : 0,

    // 8. Tratamiento/sellado de ladrillo a la vista (siliconado) (m²)
    tratamiento_sellado_de_ladrillo_a_la_vista_siliconado_m2: 
      (hasWord(MATERIAL_MURO, "ladrillo") ? SUP_MURO : 0) + 
      (hasWord(MATERIAL_FRENTINES, "pintura") ? SUP_ABERTURAS : 0),

    // 9. Recolocación de ladrillos (u)
    recolocacion_de_ladrillos_cantidad: hasLabelExact(get(`fachada_${f}_muro_se_necesita_recolocacion_de_ladrillos`), "Si") ? N(get(`fachada_${f}_muro_cuantos_ladrillos_hay_que_recolocar`)) : 0,

    // 10. Reparaciones de placas (u)
    reparaciones_de_placas_cantidad: hasLabelExact(get(`fachada_${f}_frentines_se_necesita_reparacion_de_placas`), "Si") ? N(get(`fachada_${f}_frentines_cuantas_placas_hay_que_reparar`)) : 0,

    // 11. Reemplazo de placas (u)
    reemplazo_de_placas_cantidad: hasLabelExact(get(`fachada_${f}_frentines_se_necesita_reemplazo_de_placas`), "Si") ? N(get(`fachada_${f}_frentines_cuantas_placas_hay_que_reemplazar`)) : 0,

    // 12. Molduras (cantidad) (u) - CORREGIDO CON REF ID
    cantidad_de_molduras_cantidad: hasLabelExact(get("447b535e-e00c-4529-a284-2900c80848ef"), "Si") ? 1 : 0,

    // 13. Tratamiento anticorrosivo y pintura en barandas de balcón (ml)
    tratamiento_anticorrosivo_y_pintura_en_barandas_ml: 
      (ES_METAL_BARANDA && hasLabelExact(TRAT_BARANDAS, "Si")) ? (L_BARANDAS * C_BARANDAS) : 0,

    // 14. Re-barnizado o pintura de pasamanos de barandas (ml)
    re_barnizado_o_pintura_de_pasamanos_ml: 
      (ES_MADERA_BARANDA && hasLabelExact(REBARN_PASAMANOS, "Si")) ? (L_BARANDAS * C_BARANDAS) : 0,

    // 15. Tratamiento anticorrosivo y pintura en pasamanos (ml)
    tratamiento_anticorrosivo_y_pintura_en_pasamanos_ml: 
      (ES_METAL_PASAMANOS && hasLabelExact(get("tratamiento_anticorrosivo_y_pintura_en_pasamanos_de_barandas_de_balcon"), "Si")) ? (L_BARANDAS * C_BARANDAS) : 0,

    // 16. Re-barnizado o pintura en pasamanos (ml)
    re_barnizado_o_pintura_en_pasamanos_ml: 
      (ES_MADERA_PASAMANOS && hasLabelExact(get("re_barnizado_o_pintura_en_pasamanos_de_barandas_de_balcon"), "Si")) ? (L_BARANDAS * C_BARANDAS) : 0,

    // 17. Tratamiento anticorrosivo y pintura en marcos (dan al vacío) (ml)
    tratamiento_anticorrosivo_y_pintura_en_marcos_vacio_ml: 
      (MARCO_ES_METAL && TRAT_MARCOS_VACIO_SI) ? (2 * (AN_VENT_VACIO + AL_VENT_VACIO) * C_VENT_VACIO) : 0,

    // 18. Tratamiento anticorrosivo y pintura en marcos (dan al balcón) (ml)
    tratamiento_anticorrosivo_y_pintura_en_marcos_balcon_ml: 
      (MARCO_ES_METAL && TRAT_MARCOS_BALCON_SI) ? (2 * (AN_VENT_BALCON + AL_VENT_BALCON) * C_VENT_BALCON) : 0,

    // 19. Re-barnizado o pintura de persianas (dan al vacío) (ml)
    re_barnizado_o_pintura_de_persianas_vacio_ml: 
      PERSIANA_VACIO_SI ? (2 * (AN_VENT_VACIO + AL_VENT_VACIO) * C_VENT_VACIO) : 0,

    // 20. Re-barnizado o pintura de persianas (dan al balcón) (ml)
    re_barnizado_o_pintura_de_persianas_balcon_ml: 
      PERSIANA_BALCON_SI ? (2 * (AN_VENT_BALCON + AL_VENT_BALCON) * C_VENT_BALCON) : 0,

    // 21. Reemplazo de vidrios (m²)
    reemplazo_de_vidrios_m2: 
      REEMPL_VIDRIOS_SI ? (L_VID * A_VID * C_VID) : 0,

    // 22. Sellado marco–muro (ml)
    sellado_marco_muro_ml: M_SELLADO_MARCO_MURO,

    // 23. Sellado de junta entre placas (ml)
    sellado_de_junta_entre_placas_ml: M_JUNTA_ENTRE_PLACAS,

    // 24. Cateo de fachada (m²)
    cateo_de_fachada_m2: hasLabelExact(get("cateo"), "Si") ? SUP_FACHADA : 0,

    // Impermeabilización de cubierta según material
    impermeabilizacion_cubierta_losa_hormigon_m2: 
      hasLabelExact(MATERIAL_CUBIERTA, "Losa de hormigón con membrana asfáltica / líquida") ? (L_CUBIERTA * A_CUBIERTA * C_CUBIERTAS) : 0,

    impermeabilizacion_cubierta_placas_ceramicas_m2: 
      hasLabelExact(MATERIAL_CUBIERTA, "Placas cerámicas / de hormigón / asfálticas") ? (L_CUBIERTA * A_CUBIERTA * C_CUBIERTAS) : 0,

    impermeabilizacion_cubierta_chapa_galvanizada_m2: 
      hasLabelExact(MATERIAL_CUBIERTA, "Chapa galvanizada / pintada / trapezoidal") ? (L_CUBIERTA * A_CUBIERTA * C_CUBIERTAS) : 0,

    impermeabilizacion_cubierta_verde_terraza_m2: 
      hasLabelExact(MATERIAL_CUBIERTA, "Cubiertas verdes / terrazas ajardinadas") ? (L_CUBIERTA * A_CUBIERTA * C_CUBIERTAS) : 0,

    impermeabilizacion_cubierta_aislaciones_m2: 
      hasLabelExact(MATERIAL_CUBIERTA, "Aislaciones (EPS / PU / lana de vidrio)") ? (L_CUBIERTA * A_CUBIERTA * C_CUBIERTAS) : 0,

    // Cielorraso: impermeabilización según material
    cielorraso_impermeabilizacion_yeso_aplicado_m2: 
      hasLabelExact(MATERIAL_CIELORRASO, "Yeso aplicado / suspendido") ? (L_CIELORRASO * A_CIELORRASO * C_CIELORRASOS) : 0,

    cielorraso_impermeabilizacion_placas_yeso_m2: 
      hasLabelExact(MATERIAL_CIELORRASO, "Placas de yeso (durlock)") ? (L_CIELORRASO * A_CIELORRASO * C_CIELORRASOS) : 0,

    cielorraso_impermeabilizacion_madera_m2: 
      hasLabelExact(MATERIAL_CIELORRASO, "Madera") ? (L_CIELORRASO * A_CIELORRASO * C_CIELORRASOS) : 0,

    cielorraso_impermeabilizacion_metalico_m2: 
      hasLabelExact(MATERIAL_CIELORRASO, "Metálico (rejilla / microperforado)") ? (L_CIELORRASO * A_CIELORRASO * C_CIELORRASOS) : 0,
  };

  por_fachada[f] = fachadaCalc;
}

// -----------------------------
// Totales (sumatoria 1..4)
// -----------------------------
const sumKeys = (objs) => {
  const acc = {};
  for (const o of objs) {
    Object.entries(o).forEach(([k, v]) => {
      const nv = N(v);
      acc[k] = (acc[k] || 0) + (isFiniteNum(nv) ? nv : 0);
    });
  }
  return acc;
};

const totales = sumKeys([por_fachada[1], por_fachada[2], por_fachada[3], por_fachada[4]].filter(Boolean));

// Variables globales adicionales
const variables = {
  // Andamiaje y mano de obra - CORREGIDOS CON REF IDs
  andamiaje_tubular: N(get("3b1607e0-4750-47cf-8fdc-9696d409d983")),
  balancines_electromecanicos: N(get("ba326f97-d3c2-467f-aaf4-a19a0c1753dd")),
  
  // Mano de obra
  mano_obra: {
    capataz: N(get("capataz_puntero_por_cantidad_de_jornadas_completar_con_numeros")),
    oficial: N(get("oficial_balancinero_silletero_por_cantidad_de_jornadas_completar_con_numeros")),
    ayudante: N(get("ayudante_por_cantidad_de_jornadas_completar_con_numeros"))
  },
  
  // Otros - CORREGIDOS CON VALORES REALES
  vegetacion_invasiva_a_retirar: INCLUYE_OTROS ? 1 : 0,
  cables_a_emprolijar: EMPROLIJADO_CABLES_SI ? CANTIDAD_CABLES : 0,
  metros_cubicos_tierra_a_retirar: RETIRO_TIERRA_SI ? METROS_CUBICOS_TIERRA : 0
};

// Salida
return [{
  json: {
    cleaned,
    calculadas: { 
      por_fachada, 
      totales 
    },
    variables
  }
}];
