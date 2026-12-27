(() => {
  'use strict';
  const table = window.ChemPeriodicTable;
  window.ChemLayout.mount({ role: 'student' });
  table.render('#elements', { selected: 'O', highlight: ['O', 'H'] });
  const mass = document.querySelector('#mass-tool');
  const result = mass.querySelector('output');
  const format = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 3 });
  mass.addEventListener('submit', event => {
    event.preventDefault();
    try {
      const data = table.molarMass(mass.elements.formula.value);
      if (!Number.isFinite(data.mass) || data.mass <= 0) throw new Error('Kiểm tra lại công thức.');
      result.textContent = 'M(' + data.formula + ') = ' + format(data.mass) + ' g/mol';
      const grams = mass.elements.grams.value.trim().replace(',', '.');
      if (grams) {
        if (!/^\d+(\.\d+)?$/.test(grams) || !Number.isFinite(Number(grams))) {
          throw new Error('Khối lượng phải là số không âm.');
        }
        const moles = Number(grams) / data.mass;
        result.textContent += ' · n = ' + moles.toLocaleString('vi-VN', { maximumSignificantDigits: 6 }) + ' mol';
      }
      document.querySelector('#elements').chemPeriodicTable.highlight(data.parts.map(p => p.symbol));
    } catch (error) {
      result.textContent = error.message;
    }
  });
  mass.addEventListener('input', () => { result.textContent = ''; });
  mass.requestSubmit();

  const exercise = document.querySelector('#exercise');
  if (!exercise) return;
  const feedback = document.querySelector('#feedback');
  exercise.addEventListener('input', () => { feedback.textContent = ''; });
  exercise.addEventListener('submit', event => {
    event.preventDefault();
    const value = exercise.elements.answer.value.trim().replace(',', '.');
    const M = table.molarMass('H2O').mass;
    const answer = Number((36.03 / M).toFixed(2));
    if (!/^\d+(\.\d+)?$/.test(value)) {
      feedback.textContent = 'Hãy nhập một số không âm.';
    } else if (Number(value) === answer) {
      feedback.textContent = 'Chính xác! n = 36,03 / ' + format(M) + ' = ' + format(answer) + ' mol.';
    } else {
      feedback.textContent = 'Thử lại nhé. M(H₂O) = 2 × M(H) + M(O) = ' + format(M) + ' g/mol.';
    }
  });
})();
