// node tests/periodic-table.cjs
const assert = require('node:assert/strict');
global.window = {};
require('../assets/data/elements.js');
require('../js/modules/periodic-table.js');
const table = window.ChemPeriodicTable;
assert.equal(table.all().length, 118);
assert.equal(table.get('sắt').valency, 'II, III');
assert.equal(table.get('Og').valency, null);
assert.match(table.predictBond('H', 'O'), /Cộng hóa trị/i);
assert.match(table.predictBond('Na', 'Cl'), /liên kết ion/);
assert.match(table.predictBond('Cu', 'Zn'), /liên kết kim loại/);
assert.match(table.predictBond('Ar', 'O'), /Khí hiếm/);
assert.match(table.predictBond('Si', 'C'), /Chưa đủ/);
assert.throws(() => table.predictBond('Xx', 'H'));
assert.equal(table.molarMass('H₂O').mass, 18.015);
assert.equal(table.molarMass('CuSO4·5H2O').mass, 249.677);
assert.equal(table.parseFormula('NH4+').counts.H, 4);
assert.equal(table.parseFormula('SO4^2-').counts.O, 4);
assert.equal(table.parseFormula('[Fe(CN)6]3-').counts.C, 6);
assert.equal(table.parseFormula('Fe3+').counts.Fe, 1);
for (const formula of ['H0O', 'Na.', 'Xx', 'Mg(OH]', 'H()']) {
  assert.throws(() => table.parseFormula(formula));
}
console.log('TASK-10 OK');
