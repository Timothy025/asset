const field = { title: 'ASSEGNAZIONE', datatype: 'text' };
const value = "Mike Chen, Sarah Johnson";
const isAssegnazione = field.title.toLowerCase() === 'assegnazione';
if (isAssegnazione && typeof value === 'string' && value.includes(',')) {
    // split and render
}
