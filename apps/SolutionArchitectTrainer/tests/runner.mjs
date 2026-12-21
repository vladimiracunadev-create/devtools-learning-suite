import cases from './cases.mjs';

const lines = [];
let failed = 0;
for (const [name, fn] of Object.entries(cases)) {
  try { fn(); lines.push('OK    ' + name); }
  catch (e) { failed++; lines.push('FALLA ' + name + ': ' + e.message); }
}
lines.push(`${Object.keys(cases).length - failed}/${Object.keys(cases).length} pruebas superadas`);
document.getElementById('out').textContent = lines.join('\n');
