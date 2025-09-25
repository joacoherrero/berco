/**
 * Script para actualizar el código en el flow de n8n
 */

const fs = require('fs');

// Leer el código corregido
const codigoParseo = fs.readFileSync('nodo_parseo_mejorado.js', 'utf8');
const codigoPreparacion = fs.readFileSync('nodo_preparacion_datos.js', 'utf8');

// Leer el flow original
let flow = JSON.parse(fs.readFileSync('Borrador step 2 (13).json', 'utf8'));

// Actualizar el nodo Parseo
const nodoParseo = flow.nodes.find(n => n.name === 'Parseo');
if (nodoParseo) {
  nodoParseo.parameters.jsCode = codigoParseo;
  console.log('✅ Nodo Parseo actualizado');
}

// Actualizar el nodo Code (Preparación de los datos)
const nodoPreparacion = flow.nodes.find(n => n.name === 'Code');
if (nodoPreparacion) {
  nodoPreparacion.parameters.jsCode = codigoPreparacion;
  console.log('✅ Nodo Code (Preparación de los datos) actualizado');
}

// Guardar el flow actualizado
fs.writeFileSync('flow_n8n_actualizado.json', JSON.stringify(flow, null, 2));
console.log('✅ Flow actualizado guardado como flow_n8n_actualizado.json');

// Verificar que los cambios se aplicaron
const flowVerificado = JSON.parse(fs.readFileSync('flow_n8n_actualizado.json', 'utf8'));
const parseoActualizado = flowVerificado.nodes.find(n => n.name === 'Parseo');
const preparacionActualizada = flowVerificado.nodes.find(n => n.name === 'Code');

console.log('\n=== VERIFICACIÓN ===');
console.log('Nodo Parseo encontrado:', !!parseoActualizado);
console.log('Nodo Preparación encontrado:', !!preparacionActualizada);

if (parseoActualizado) {
  const tieneRefIds = parseoActualizado.parameters.jsCode.includes('3b1607e0-4750-47cf-8fdc-9696d409d983');
  console.log('Código Parseo tiene ref IDs corregidos:', tieneRefIds);
}

if (preparacionActualizada) {
  const tieneNombresFachadas = preparacionActualizada.parameters.jsCode.includes('Cantidad en fachada');
  console.log('Código Preparación tiene nombres de fachadas:', tieneNombresFachadas);
}

console.log('\n✅ ¡Flow listo para importar en n8n!');
