/**
 * n8n Code (JavaScript) — Preparación de datos para Google Sheets
 * INPUT: Datos procesados del nodo anterior
 * OUTPUT: Body para spreadsheets.values:batchUpdate
 */

const S = v => v == null ? "" : String(v);
const N = v => {
  if (v == null || v === "") return 0;
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  const x = parseFloat(S(v).replace(",", "."));
  return Number.isFinite(x) ? x : 0;
};

const toRowValues = (arr4) => {
  const a = Array.isArray(arr4) ? arr4 : [];
  return [0,0,0,0].map((_,i) => N(a[i] ?? 0));
};

// ---- helpers para encontrar campos en cualquier item ----
const all = $input.all().map(i => i.json);
const findField = (name) => {
  if ($json && $json[name] != null) return $json[name];
  for (const it of all) {
    if (it && it[name] != null) return it[name];
    if (Array.isArray(it)) {
      const hit = it.find(x => x && x[name] != null);
      if (hit) return hit[name];
    }
  }
  return null;
};

const findCleaned = () => {
  if ($json && $json.cleaned) return $json.cleaned;
  for (const it of all) {
    if (it && it.cleaned) return it.cleaned;
    if (Array.isArray(it)) {
      const hit = it.find(x => x && x.cleaned);
      if (hit) return hit.cleaned;
    }
  }
  return null;
};

const findCalculadas = () => {
  if ($json && $json.calculadas) return $json.calculadas;
  for (const it of all) {
    if (it && it.calculadas) return it.calculadas;
    if (Array.isArray(it)) {
      const hit = it.find(x => x && x.calculadas);
      if (hit) return hit.calculadas;
    }
  }
  return null;
};

// ---- tomar variables / mano_obra / andamiaje ----
const calculadas = findCalculadas();
if (!calculadas) {
  throw new Error("No encontré 'calculadas' en la entrada del nodo.");
}

const por_fachada = calculadas.por_fachada || {};
const totales = calculadas.totales || {};

let MO = findField("mano_obra");
let ANDA = findField("andamiaje_tubular");

// fallback a cleaned si falta MO o ANDA
if (!MO) {
  const cleaned = findCleaned();
  if (cleaned) {
    MO = {
      capataz:  N(cleaned["capataz_puntero_por_cantidad_de_jornadas_completar_con_numeros"]),
      oficial:  N(cleaned["oficial_balancinero_silletero_por_cantidad_de_jornadas_completar_con_numeros"]),
      ayudante: N(cleaned["ayudante_por_cantidad_de_jornadas_completar_con_numeros"]),
    };
  }
}
if (ANDA == null) {
  const cleaned = findCleaned();
  if (cleaned) ANDA = N(cleaned["cuantos_andamiajes_tubulares_se_necesitan"]);
}

// ---- Config y mapping ----
const SHEET = "Planilla";
const range4 = (r1) => `${SHEET}!D${r1}:G${r1}`;
const data = [];

// Fila de Andamiaje tubular (según tu planilla: ítem 4 → fila 12)
const ANDAMIAJE_ROW = 12;
const BALANCINES_ROW = 13;

// Mapa variable -> fila (col B) en 'Planilla'
const rowMap = {
  // Reparaciones / varios
  limpieza_de_los_sectores_a_intervenir_m2: 14,
  reparaciones_en_hormigon_mamposteria: 15,
  sellado_de_grietas_rajaduras_y_fisuras_ml: 16,
  reparacion_en_areas_de_ladrillo_visto_m2: 17,
  reparaciones_de_revoques_en_fachada_historica_cantidad: 18,
  cantidad_de_molduras_cantidad: 21,

  // Muros / Revestimientos
  impermeabilizacion_y_pintura_m2: 23,
  aplicacion_revestimiento_simil_petreo_m2: 24,
  tratamiento_sellado_de_ladrillo_a_la_vista_siliconado_m2: 25,

  // Cubiertas
  impermeabilizacion_cubierta_losa_hormigon_m2: 26,
  impermeabilizacion_cubierta_placas_ceramicas_m2: 27,
  impermeabilizacion_cubierta_chapa_galvanizada_m2: 28,
  impermeabilizacion_cubierta_verde_terraza_m2: 29,
  impermeabilizacion_cubierta_aislaciones_m2: 30,

  // Cielorrasos
  cielorraso_impermeabilizacion_yeso_aplicado_m2: 31,
  cielorraso_impermeabilizacion_placas_yeso_m2: 32,
  cielorraso_impermeabilizacion_madera_m2: 33,
  cielorraso_impermeabilizacion_metalico_m2: 34,

  // Herrería / Madera / Aberturas
  tratamiento_anticorrosivo_y_pintura_en_barandas_ml: 36,
  tratamiento_anticorrosivo_y_pintura_en_marcos_vacio_ml: 37,
  tratamiento_anticorrosivo_y_pintura_en_marcos_balcon_ml: 38,
  tratamiento_anticorrosivo_y_pintura_en_pasamanos_ml: 39,
  re_barnizado_o_pintura_de_pasamanos_ml: 41,
  re_barnizado_o_pintura_de_persianas_vacio_ml: 42,
  re_barnizado_o_pintura_de_persianas_balcon_ml: 43,
  re_barnizado_o_pintura_en_pasamanos_ml: 44,
  reemplazo_de_vidrios_m2: 56,

  // Sellados / Cateo / Placas / Ladrillos
  sellado_marco_muro_ml: 46,
  sellado_de_junta_entre_placas_ml: 47,
  cateo_de_fachada_m2: 49,
  recolocacion_de_ladrillos_cantidad: 52,
  reparaciones_de_placas_cantidad: 54,
  reemplazo_de_placas_cantidad: 55,
};

// ---- D..G para variables por fachada ----
for (const [key, r1] of Object.entries(rowMap)) {
  if (!r1) continue;
  
  // Crear array de 4 elementos (una por fachada)
  const valores_fachadas = [
    por_fachada[1]?.[key] || 0,
    por_fachada[2]?.[key] || 0,
    por_fachada[3]?.[key] || 0,
    por_fachada[4]?.[key] || 0
  ];
  
  data.push({
    range: range4(r1),
    values: [ valores_fachadas.map(N) ],
  });
}

// ---- Andamiaje tubular: D12 (una celda) ----
if (ANDA != null) {
  data.push({ 
    range: `${SHEET}!D${ANDAMIAJE_ROW}`, 
    values: [[ N(ANDA) ]] 
  });
}

// ---- Balancines electromecánicos: D13 (una celda) ----
const balancines = findField("balancines_electromecanicos");
if (balancines != null) {
  data.push({ 
    range: `${SHEET}!D${BALANCINES_ROW}`, 
    values: [[ N(balancines) ]] 
  });
}

// ---- Variables globales adicionales ----
const variables = findField("variables");
if (variables) {
  // Vegetación invasiva (si existe en el mapeo)
  if (variables.vegetacion_invasiva_a_retirar != null) {
    const vegetacion_row = 22; // Ajustar según tu planilla
    data.push({
      range: `${SHEET}!D${vegetacion_row}`,
      values: [[ N(variables.vegetacion_invasiva_a_retirar) ]]
    });
  }
  
  // Cables a emprolijar (si existe en el mapeo)
  if (variables.cables_a_emprolijar != null) {
    const cables_row = 23; // Ajustar según tu planilla
    data.push({
      range: `${SHEET}!D${cables_row}`,
      values: [[ N(variables.cables_a_emprolijar) ]]
    });
  }
}

// ---- Mano de Obra: D62, D63, D64 (una celda cada una) ----
if (MO) {
  const writeCell = (a1, val) => data.push({ range: `${SHEET}!${a1}`, values: [[ N(val) ]] });
  writeCell("D62", MO.capataz);
  writeCell("D63", MO.oficial);
  writeCell("D64", MO.ayudante);
}

// ---- Escribir información básica del proyecto ----
const cleaned = findCleaned();
if (cleaned) {
  // Dirección de la obra (B2)
  if (cleaned.direccion_de_la_propiedad_relevada) {
    data.push({
      range: `${SHEET}!B2`,
      values: [[ cleaned.direccion_de_la_propiedad_relevada ]]
    });
  }
  
  // Fecha entrega de presupuesto (B3)
  if (cleaned.fecha_del_relevamiento) {
    const fecha = new Date(cleaned.fecha_del_relevamiento);
    const fechaFormateada = fecha.toLocaleDateString('es-AR');
    data.push({
      range: `${SHEET}!B3`,
      values: [[ fechaFormateada ]]
    });
  }
  
  // Nombres de fachadas en fila 6 (D6, E6, F6, G6)
  const nombres_fachadas = [
    cleaned.fachada_1_nombre_de_la_fachada,
    cleaned.fachada_2_nombre_de_la_fachada,
    cleaned.fachada_3_nombre_de_la_fachada,
    cleaned.fachada_4_nombre_de_la_fachada
  ];
  
  nombres_fachadas.forEach((nombre, index) => {
    if (nombre) {
      const columna = String.fromCharCode(68 + index); // D, E, F, G
      data.push({
        range: `${SHEET}!${columna}6`,
        values: [[ `Cantidad en fachada ${nombre}` ]]
      });
    }
  });
}

// ---- Body para Sheets API ----
return [{
  json: {
    valueInputOption: "USER_ENTERED",
    includeValuesInResponse: false,
    data
  }
}];

