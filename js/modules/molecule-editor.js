// S10, mounted either directly or inside the lesson editor.
(() => {
  'use strict';
  const M = window.ChemMolecule;
  const api = window.api;
  const blank = () => ({ name: '', atoms: [], bonds: [], shape: '', formula: '' });

  function mount(root, insert) {
    root.classList.add('me');
    root.innerHTML = `
      <div class="me-row me-top"><h1>Thiết kế phân tử</h1>
        <div class="me-row"><button id="me-new">＋ Mô hình mới</button>
        <button id="me-exit" hidden>Quay lại bài giảng</button></div>
      </div>
      <p id="me-loading" role="status">Đang tải mô hình…</p>
      <button id="me-retry" hidden>Thử lại</button>
      <fieldset id="me-fields" hidden>
        <div class="me-grid">
          <section class="me-panel me-stack">
            <label>Thư viện mô hình<select id="me-library"></select></label>
            <label>Tên mô hình<input id="me-name" maxlength="100" placeholder="Ví dụ: Nước" required></label>
            <h2>Thêm nguyên tử</h2>
            <div class="me-palette" id="me-palette"></div>
            <label>Hình dạng<select id="me-shape"><option value="">Tự động</option></select></label>
            <h2>Liên kết</h2>
            <div class="me-pair">
              <label>Nguyên tử A<select id="me-a"></select></label>
              <label>Nguyên tử B<select id="me-b"></select></label>
            </div>
            <label>Bậc liên kết<select id="me-order">
              <option value="1">Đơn —</option><option value="2">Đôi ═</option>
              <option value="3">Ba ≡</option><option value="0">Gỡ liên kết</option>
            </select></label>
            <div class="me-row"><button id="me-connect" class="me-primary">Áp dụng</button>
              <button id="me-remove">Xóa A</button></div>
          </section>
          <section class="me-panel me-stack">
            <div class="me-row me-top"><h2>Xem trước 3D</h2><strong class="me-formula" id="me-formula"></strong></div>
            <div id="me-view"></div>
            <p class="me-hint">Chọn hai nguyên tử trên hình hoặc trong danh sách A và B, rồi áp dụng bậc liên kết.</p>
            <div class="me-row"><button id="me-undo">↶ Hoàn tác</button><span id="me-summary"></span></div>
            <p id="me-state" class="me-state" role="status"></p>
            <div class="me-row me-actions">
              <button id="me-close" class="me-danger">Đóng mô hình</button>
              <button id="me-save" class="me-primary">Lưu mô hình</button>
            </div>
            <p id="me-error" class="me-alert" role="alert"></p>
          </section>
        </div>
      </fieldset>`;
    const $ = key => root.querySelector('#me-' + key);
    let models = [], data = blank(), history = [], initial, view, saving = false;
    let next = 'a', disposed = false;
    const snapshot = () => JSON.stringify(data);
    const dirty = () => initial !== undefined && initial !== snapshot();
    const leave = () => !saving && (!dirty() || confirm('Bỏ các thay đổi chưa lưu của mô hình?'));
    const warn = event => {
      if (saving || dirty()) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener('beforeunload', warn);
    const atom = key => data.atoms.find(a => String(a.id) === $(key).value);
    const pair = () => data.bonds.find(b =>
      [b.from, b.to].map(String).includes($('a').value) &&
      [b.from, b.to].map(String).includes($('b').value) && $('a').value !== $('b').value);
    function selectPair() {
      view.select(atom('a')?.id ?? null);
      $('order').value = pair()?.order ?? 1;
      $('connect').disabled = !atom('a') || !atom('b') || atom('a') === atom('b');
      $('remove').disabled = !atom('a');
    }

    function refresh(a = $('a').value, b = $('b').value) {
      data.formula = M.displayFormula(data);
      $('formula').innerHTML = M.formulaHTML(data.formula || '—');
      $('shape').value = data.shape || '';
      for (const key of ['a','b']) {
        $(key).replaceChildren(new Option('Chọn', ''));
        for (const item of data.atoms) $(key).add(new Option(item.symbol + ' · ' + item.id, item.id));
      }
      $('a').value = a;
      $('b').value = b;
      next = 'a';
      view.update(data);
      selectPair();
      const check = M.validate(data);
      const shape = data.shape || M.inferShape(data)?.label;
      $('summary').textContent = data.atoms.length + ' nguyên tử · ' + data.bonds.length + ' liên kết' +
        (shape ? ' · ' + shape : '');
      $('state').textContent = [check.message, ...check.warnings].join(' ');
      $('state').classList.toggle('invalid', !check.valid || !!check.warnings.length);
      $('error').textContent = '';
      $('undo').disabled = !history.length;
      $('close').hidden = data.id == null || data.status === 'closed' || !!insert;
      $('save').textContent = insert ? 'Lưu và chèn vào bài' :
        data.status === 'closed' ? 'Lưu và mở lại' : 'Lưu mô hình';
    }

    function open(model) {
      data = structuredClone(model);
      $('library').replaceChildren(new Option('Mô hình mới', ''));
      for (const m of models) {
        if (insert && m.status === 'closed') continue;
        $('library').add(new Option(m.name + ' · ' + m.formula + (m.status === 'closed' ? ' (đã đóng)' : ''), m.id));
      }
      $('library').value = data.id ?? '';
      $('name').value = data.name;
      history = [];
      view.resetView();
      refresh(data.atoms[0]?.id ?? '', data.atoms[1]?.id ?? '');
      initial = snapshot();
    }

    function change(updated, a, b) {
      history.push(data);
      if (history.length > 50) history.shift();
      data = updated;
      refresh(a, b);
    }

    async function load() {
      $('new').disabled = true;
      $('retry').hidden = true;
      $('retry').disabled = true;
      $('loading').textContent = 'Đang tải mô hình…';
      try {
        const [items, elements] = await Promise.all([api.get('molecules'), api.get('elements')]);
        if (disposed) return;
        models = items;
        view = M.render($('view'), blank(), { elements, selectable: true,
          onAtomClick(item) {
            $(next).value = item.id;
            if (next === 'a') $('b').value = '';
            next = next === 'a' ? 'b' : 'a';
            selectPair();
          }
        });
        $('fields').hidden = false;
        $('loading').hidden = $('retry').hidden = true;
        $('new').disabled = false;
        open(insert ? blank() : models.find(m => m.status !== 'closed') ?? blank());
      } catch {
        $('loading').textContent = 'Chưa tải được mô hình. Kiểm tra kết nối và chạy npm run api.';
        $('retry').hidden = $('retry').disabled = false;
      }
    }

    async function persist(closing) {
      if (saving) return;
      const fail = message => { $('error').textContent = message; };
      if (closing) {
        if (dirty()) return fail('Hãy lưu thay đổi trước khi đóng mô hình.');
        if (!confirm('Đóng mô hình này? Các bài đã nhúng vẫn giữ mô hình.')) return;
      } else {
        if (!data.name.trim()) {
          $('name').focus();
          return fail('Nhập tên mô hình.');
        }
        const check = M.validate(data);
        if (!check.valid) return fail(check.errors.join(' '));
        if (check.warnings.length && !confirm(check.warnings.join(' ') + ' Vẫn lưu mô hình?')) return;
      }
      if (insert && data.id != null && !dirty()) {
        insert(data);
        return;
      }
      if (insert && data.id != null && !confirm('Lưu bản sao để giữ nguyên mô hình đang dùng ở các bài khác?')) return;
      if (!insert && !closing && data.id != null && dirty() &&
          !confirm('Cập nhật mô hình ở tất cả bài giảng đang sử dụng?')) return;
      const payload = closing ? { status: 'closed' } : {
        name: data.name.trim(), formula: data.formula, atoms: data.atoms, bonds: data.bonds,
        shape: data.shape || M.inferShape(data)?.label || '', status: 'active'
      };
      saving = $('fields').disabled = $('new').disabled = true;
      $('error').textContent = '';
      try {
        const saved = (data.id == null || insert) ? await api.post('molecules', payload) :
          await api.patch('molecules/' + encodeURIComponent(data.id), payload);
        models = [saved, ...models.filter(m => m.id !== saved.id)];
        open(saved);
        if (insert) insert(saved);
        window.ChemLayout.toast(closing ? 'Đã đóng mô hình.' : 'Đã lưu mô hình.', 'success');
      } catch {
        fail('Lưu không thành công. Bản vẽ vẫn còn, hãy kiểm tra kết nối và thử lại.');
      } finally {
        saving = $('fields').disabled = $('new').disabled = false;
      }
    }

    for (const shape of M.SHAPES) $('shape').add(new Option(shape.label, shape.label));
    const colors = { H: '#94a3b8', O: '#ef4444', N: '#2563eb', C: '#334155', Cl: '#16a34a', S: '#eab308' };
    for (const symbol of new Set(['H','C','N','O', ...Object.keys(M.ELEMENTS)])) {
      const button = document.createElement('button');
      button.textContent = symbol;
      button.title = 'Thêm ' + symbol;
      if (colors[symbol]) button.style.setProperty('--swatch', colors[symbol]);
      button.onclick = () => {
        const updated = M.addAtom(data, symbol);
        const id = updated.atoms.at(-1).id;
        change(updated, atom('a')?.id ?? updated.atoms[0].id, data.atoms.length ? id : '');
      };
      $('palette').append(button);
    }
    $('library').onchange = () => {
      if (!leave()) { $('library').value = data.id ?? ''; return; }
      open(models.find(m => String(m.id) === $('library').value) ?? blank());
    };
    $('new').onclick = () => { if (leave()) { open(blank()); $('name').focus(); } };
    $('name').oninput = () => { data.name = $('name').value; $('error').textContent = ''; };
    $('shape').onchange = () => change({ ...data, shape: $('shape').value,
      atoms: data.atoms.map(({ x, y, z, ...atom }) => atom) });
    $('a').onchange = $('b').onchange = selectPair;
    $('connect').onclick = () => change(M.setBond(data, atom('a').id, atom('b').id, Number($('order').value)));
    $('remove').onclick = () => change(M.removeAtom(data, atom('a').id), '', '');
    $('undo').onclick = () => { data = { ...history.pop(), name: data.name }; refresh(); };
    $('save').onclick = () => persist(false);
    $('close').onclick = () => persist(true);
    $('retry').onclick = load;
    $('exit').hidden = !insert;
    $('exit').onclick = () => { if (leave()) root.close(); };
    load();
    return { leave, destroy() {
      disposed = true;
      window.removeEventListener('beforeunload', warn);
      view?.destroy();
      root.replaceChildren();
    } };
  }
  window.ChemMoleculeEditor = { mount };
  const main = document.querySelector('[data-molecule-editor]');
  if (main) {
    window.ChemLayout.mount({ role: 'teacher' });
    mount(main);
  }
})();
