/**
 * Debug específico para balancines
 */

const $json = require('./ej_respuesta.json')[0];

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

console.log("=== DEBUG BALANCINES ===\n");

// Buscar campo de balancines
const balancines = buscarRespuestaExacta("Cuántos balancines electromecánicos se necesitan");
console.log("Campo encontrado:", !!balancines);
if (balancines) {
  console.log("Título del campo:", balancines.field);
  console.log("Tipo de respuesta:", balancines.answer.type);
  console.log("Respuesta completa:", balancines.answer);
  console.log("Número:", balancines.answer.number);
  console.log("Texto:", balancines.answer.text);
}

// Buscar también con variaciones
const balancines2 = buscarRespuestaExacta("balancines electromecánicos");
console.log("\nBúsqueda alternativa:", !!balancines2);

// Buscar todos los campos que contengan "balancín"
const formResponse = $json?.body?.form_response;
if (formResponse?.definition?.fields) {
  console.log("\nCampos que contienen 'balancín':");
  formResponse.definition.fields
    .filter(f => f.title && f.title.toLowerCase().includes("balancín"))
    .forEach(f => console.log(`- ${f.title}`));
}

// Buscar en las respuestas
console.log("\nRespuestas que contienen 'balancín':");
if (formResponse?.answers) {
  formResponse.answers.forEach(a => {
    if (a.type === "number" && (a.number === 3 || a.number === 1)) {
      const field = formResponse.definition.fields.find(f => f.ref === a.field.ref);
      if (field) {
        console.log(`- ${field.title}: ${a.number}`);
      }
    }
  });
}
