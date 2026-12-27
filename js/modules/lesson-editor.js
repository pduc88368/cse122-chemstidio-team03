// S09 · TASK-19. The layout role controls navigation only.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const api = window.api;
  const statuses = { draft: 'Bản nháp', published: 'Đã xuất bản', closed: 'Đã đóng' };
  let lessons, chapters, molecules, elements;
  let current = null, baseline, saving = false;
  window.ChemLayout.mount({ role: 'teacher' });

  const find = (items, id) => items.find(item => String(item.id) === String(id));
  const fieldIds = ['title', 'chapter', 'content', 'model'];
  const snapshot = () => JSON.stringify(fieldIds.map(id => $(id).value));
  const dirty = () => baseline !== undefined && snapshot() !== baseline;
  const canLeave = () => !saving && (!dirty() || confirm('Bỏ các thay đổi chưa lưu?'));
  window.addEventListener('beforeunload', event => {
    if (saving || dirty()) {
      event.preventDefault();
      event.returnValue = true;
    }
  });

  function showBadge(node, status) {
    node.dataset.state = status;
    node.textContent = statuses[status] || 'Chưa rõ trạng thái';
  }

  function list() {
    const query = $('search').value.trim().toLocaleLowerCase('vi');
    const matches = lessons.filter(item =>
      (!$('filter').value || String(item.chapterId) === $('filter').value) &&
      item.title.toLocaleLowerCase('vi').includes(query));
    $('count').textContent = matches.length;
    $('lessons').replaceChildren();
    if (!matches.length) $('lessons').textContent = 'Không có bài giảng phù hợp.';
    for (const item of matches) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = item.title;
      if (current === item) button.setAttribute('aria-current', 'true');
      const badge = document.createElement('span');
      showBadge(badge, item.status);
      button.append(badge);
      button.onclick = () => {
        if (current !== item && canLeave()) openLesson(item);
      };
      $('lessons').append(button);
    }
  }

  function draw(target) {
    const root = $(target);
    root.chemMoleculeView?.destroy();
    root.replaceChildren();
    const model = find(molecules, $('model').value);
    if (!model) return;
    try {
      window.ChemMolecule.render(root, model, { elements });
    } catch {
      root.textContent = 'Không thể hiển thị mô hình. Hãy kiểm tra dữ liệu phân tử.';
    }
  }

  function openLesson(item) {
    current = item;
    $('title').value = item?.title ?? '';
    $('content').value = item?.content ?? '';
    $('chapter').value = item?.chapterId ?? ($('filter').value || chapters[0].id);
    $('model').replaceChildren(new Option('Không nhúng mô hình', ''));
    for (const m of molecules) {
      if (m.status === 'closed' && String(item?.moleculeId) !== String(m.id)) continue;
      $('model').add(new Option(m.name + ' · ' + m.formula + (m.status === 'closed' ? ' (đã đóng)' : ''), m.id));
    }
    if (item?.moleculeId != null && !find(molecules, item.moleculeId)) {
      const missing = new Option('Mô hình không còn tồn tại', item.moleculeId);
      missing.dataset.missing = 'true';
      $('model').add(missing);
    }
    $('model').value = item?.moleculeId ?? '';
    showBadge($('badge'), item?.status ?? 'draft');
    $('archive').hidden = !item || item.status === 'closed';
    $('draft').textContent = item?.status === 'published' ? 'Chuyển về nháp' : 'Lưu nháp';
    $('publish').textContent = item?.status === 'published' ? 'Cập nhật bài' : 'Xuất bản';
    $('progress').textContent = '';
    $('error').textContent = '';
    fieldIds.forEach(id => $(id).removeAttribute('aria-invalid'));
    baseline = snapshot();
    draw('viewer');
    list();
  }

  async function load() {
    $('failure').hidden = true;
    $('loading').hidden = false;
    try {
      const [courses, sections, items, models, atoms] = await Promise.all(
        ['courses', 'chapters', 'lessons', 'molecules', 'elements'].map(path => api.get(path)));
      chapters = sections;
      lessons = items;
      molecules = models;
      elements = atoms;
      if (!chapters.length) {
        $('reason').textContent = 'Chưa có chương. Hãy tạo chương trong khóa học rồi thử lại.';
        $('failure').hidden = false;
        return;
      }
      $('filter').replaceChildren(new Option('Tất cả chương', ''));
      $('chapter').replaceChildren();
      for (const chapter of chapters) {
        const course = find(courses, chapter.courseId);
        const title = course ? course.title + ' · ' + chapter.title : chapter.title;
        for (const id of ['filter', 'chapter']) $(id).add(new Option(title, chapter.id));
      }
      $('workspace').hidden = false;
      $('create').disabled = false;
      openLesson(find(lessons, new URLSearchParams(location.search).get('id')) ?? lessons[0] ?? null);
    } catch {
      $('workspace').hidden = true;
      $('create').disabled = true;
      $('reason').textContent = 'Không tải được học liệu. Kiểm tra kết nối và chạy npm run api trong thư mục dự án.';
      $('failure').hidden = false;
    } finally {
      $('loading').hidden = true;
    }
  }

  function validate() {
    const rules = [
      ['title', !$('title').value.trim(), 'Nhập tiêu đề bài giảng.'],
      ['chapter', !find(chapters, $('chapter').value), 'Chọn một chương hợp lệ.'],
      ['content', !$('content').value.trim(), 'Nhập nội dung bài học.'],
      ['model', $('model').value && !find(molecules, $('model').value), 'Chọn lại mô hình hoặc bỏ nhúng.']
    ];
    for (const [id, invalid, message] of rules) {
      $(id).setAttribute('aria-invalid', String(!!invalid));
      if (invalid) {
        $('error').textContent = message;
        $(id).focus();
        return false;
      }
    }
    $('error').textContent = '';
    return true;
  }

  async function save(status) {
    if (saving) return;
    const closing = status === 'closed';
    if (closing) {
      if (!current || dirty()) {
        $('error').textContent = 'Hãy lưu thay đổi trước khi đóng bài.';
        return;
      }
      if (!confirm('Đóng bài “' + current.title + '”? Bài vẫn được lưu nhưng không còn xuất bản.')) return;
    } else {
      if (!validate()) return;
      if (current?.status === 'published' && status === 'draft' &&
          !confirm('Chuyển bài đã xuất bản về nháp? Sinh viên sẽ không còn thấy bài.')) return;
    }
    const data = closing ? { status } : {
      title: $('title').value.trim(), content: $('content').value.trim(),
      chapterId: find(chapters, $('chapter').value).id,
      moleculeId: find(molecules, $('model').value)?.id ?? null, status
    };
    saving = true;
    $('fields').disabled = $('create').disabled = true;
    $('progress').textContent = 'Đang lưu…';
    $('error').textContent = '';
    try {
      const saved = current
        ? await api.patch('lessons/' + encodeURIComponent(current.id), data)
        : await api.post('lessons', data);
      if (current) lessons[lessons.indexOf(current)] = saved;
      else lessons.unshift(saved);
      if ($('filter').value) $('filter').value = saved.chapterId;
      $('search').value = '';
      openLesson(saved);
      window.ChemLayout.toast(closing ? 'Đã đóng bài giảng.' :
        status === 'draft' ? 'Đã lưu bản nháp.' : 'Đã lưu và xuất bản bài giảng.', 'success');
    } catch {
      $('error').textContent = 'Không lưu được bài. Nội dung vẫn ở đây, hãy kiểm tra kết nối rồi thử lại.';
    } finally {
      $('progress').textContent = '';
      saving = false;
      $('fields').disabled = $('create').disabled = false;
    }
  }

  $('design').onclick = () => {
    const dialog = $('designer');
    dialog.showModal();
    const editor = window.ChemMoleculeEditor.mount(dialog, saved => {
      molecules = [saved, ...molecules.filter(m => m.id !== saved.id)];
      const model = $('model');
      let option = Array.from(model.options).find(o => o.value === String(saved.id));
      if (!option) {
        option = new Option('', saved.id);
        model.add(option);
      }
      option.text = saved.name + ' · ' + saved.formula;
      model.value = saved.id;
      model.dispatchEvent(new Event('input', { bubbles: true }));
      draw('viewer');
      dialog.close();
    });
    dialog.oncancel = event => { if (!editor.leave()) event.preventDefault(); };
    dialog.onclose = () => editor.destroy();
  };
  $('retry').onclick = load;
  $('filter').onchange = list;
  $('search').oninput = list;
  $('create').onclick = () => {
    if (!canLeave()) return;
    openLesson(null);
    $('title').focus();
  };
  $('editor').oninput = event => {
    event.target.removeAttribute('aria-invalid');
    $('error').textContent = '';
    $('progress').textContent = dirty() ? 'Có thay đổi chưa lưu.' : '';
  };
  $('model').onchange = () => draw('viewer');
  $('title').onkeydown = event => {
    if (event.key === 'Enter') {
      event.preventDefault();
      $('chapter').focus();
    }
  };
  $('editor').onsubmit = event => {
    event.preventDefault();
    if (event.submitter) save(event.submitter.value);
  };
  $('archive').onclick = () => save('closed');
  $('preview').onclick = () => {
    if (!validate()) return;
    $('heading').textContent = $('title').value.trim();
    $('section').textContent = $('chapter').selectedOptions[0].text;
    $('bodyText').textContent = $('content').value;
    $('reader').showModal();
    draw('modelPreview');
  };
  $('back').onclick = () => $('reader').close();
  $('reader').onclose = () => $('modelPreview').chemMoleculeView?.destroy();
  load();
})();
