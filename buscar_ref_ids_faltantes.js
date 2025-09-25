/**
 * Buscar ref IDs faltantes para andamiaje y balancines
 */

const $json = require('./ej_respuesta.json')[0];

console.log("=== BUSCAR REF IDs FALTANTES ===\n");

const formResponse = $json?.body?.form_response;
if (formResponse?.definition?.fields) {
  console.log("Campos que contienen 'andamiaje':");
  formResponse.definition.fields
    .filter(f => f.title && f.title.toLowerCase().includes("andamiaje"))
    .forEach(f => console.log(`- ${f.title} -> ${f.ref}`));
  
  console.log("\nCampos que contienen 'balancín':");
  formResponse.definition.fields
    .filter(f => f.title && f.title.toLowerCase().includes("balancín"))
    .forEach(f => console.log(`- ${f.title} -> ${f.ref}`));
}

// Buscar en las respuestas
console.log("\n=== BÚSQUEDA EN RESPUESTAS ===");
if (formResponse?.answers) {
  formResponse.answers.forEach(a => {
    if (a.type === "number" && (a.number === 34 || a.number === 3)) {
      const field = formResponse.definition.fields.find(f => f.ref === a.field.ref);
      if (field) {
        console.log(`- ${field.title}: ${a.number} -> ${field.ref}`);
      }
    }
  });
}
