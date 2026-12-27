// S11 · TASK-21
(() => {
  'use strict';
  window.ChemLayout.mount({ role: 'teacher' });
  const api = window.api;
  const $ = id => document.getElementById(id);
  const form = $('editor'), modal = $('modal'), fields = $('fields');
  const sections = {
    questions: ['Thêm câu hỏi', 'Câu hỏi', 'Chương', 'Đáp án đúng'],
    assignments: ['Giao bài tập', 'Bài tập', 'Lớp', 'Hạn nộp', 'Trạng thái'],
    exams: ['Tạo đề kiểm tra', 'Đề kiểm tra', 'Lớp', 'Thời lượng', 'Trạng thái'],
    attempts: ['', 'Sinh viên', 'Bài nộp', 'Điểm', 'Trạng thái']
  };
  const labels = { submitted: 'Đang chờ', graded: 'Đã chấm', cancelled: 'Đã hủy',
    in_progress: 'Đang làm', published: 'Đã giao', open: 'Đang mở', draft: 'Nháp', closed: 'Đã đóng' };
  const db = {};
  const byId = (list, id) => db[list].find(item => String(item.id) === String(id));
  const parent = a => a.examId != null ? byId('exams', a.examId) : byId('assignments', a.assignmentId);
  const state = a => a.status !== 'graded' && parent(a)?.status === 'cancelled' ? 'cancelled' : a.status;
  const date = value => value ? new Date(value).toLocaleString('vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : 'Chưa đặt';
  const localDate = value => {
    if (!value) return '';
    const time = new Date(value);
    return new Date(time.getTime() - time.getTimezoneOffset() * 60000).toISOString().slice(0,16);
  };
  let page = 'questions', busy = false, original, editing;
  const elem = (tag, text, css) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (css) node.className = css;
    return node;
  };
  function action(text, run, css) {
    const button = elem('button', text, css);
    button.type = 'button';
    button.onclick = () => { if (!busy) run(); };
    return button;
  }
  function badge(status) {
    const style = ['published','open','graded'].includes(status) ? 'ok' : status === 'submitted' ? 'wait' : '';
    return elem('span', labels[status] || status, 'pill ' + style);
  }
  function navigate(key) {
    if (busy) return;
    stopGeneration();
    page = key;
    $('generator').hidden = key !== 'questions';
    $('search').value = '';
    $('search').placeholder = key === 'attempts' ? 'Tìm sinh viên hoặc bài nộp' : 'Tìm theo nội dung hoặc tên';
    $('create').hidden = !sections[key][0];
    $('create').textContent = '＋ ' + sections[key][0];
    for (const b of $('sections').children) {
      if (b.dataset.page === key) b.setAttribute('aria-current', 'page');
      else b.removeAttribute('aria-current');
    }
    const options = key === 'questions' ? db.chapters.map(c => [c.id,c.title]) :
      (key === 'attempts' ? ['submitted','graded','cancelled','in_progress'] :
        ['published','open','cancelled','closed','draft']).map(s => [s, labels[s]]);
    $('filter').replaceChildren(new Option(key === 'questions' ? 'Tất cả chương' : 'Tất cả trạng thái',''));
    for (const [value,label] of options) $('filter').add(new Option(label,value));
    render();
  }
  function render() {
    const titles = [...sections[page].slice(1), 'Thao tác'];
    const head = elem('tr');
    for (const title of titles) head.append(elem('th', title));
    $('columns').replaceChildren(head);
    $('rows').replaceChildren();
    const q = $('search').value.trim().toLowerCase(), filter = $('filter').value;
    const grading = page === 'attempts';
    $('pending').textContent = db.attempts.filter(a => state(a) === 'submitted').length;
    const items = db[page].slice();
    if (grading) items.sort((a,b) => Number(state(b) === 'submitted') - Number(state(a) === 'submitted'));
    for (const item of items) {
      const status = grading ? state(item) : item.status;
      if (filter && filter !== String(page === 'questions' ? item.chapterId : status)) continue;
      const actions = elem('div');
      let cells;
      if (page === 'questions') {
        cells = [item.prompt, byId('chapters', item.chapterId)?.title, item.options[item.correctIndex]];
        actions.append(action('Sửa', () => edit(item)));
      } else if (grading) {
        cells = [byId('users',item.studentId)?.name || 'SV ' + item.studentId,
          parent(item)?.title || 'Bài #' + item.id, item.score ?? '—', badge(status)];
        if (['submitted','graded'].includes(status)) {
          actions.append(action(status === 'graded' ? 'Xem / sửa' : 'Chấm bài', () => edit(item)));
        }
      } else {
        cells = [item.title, item.classId, page === 'exams' ? item.durationMinutes + ' phút' : date(item.dueAt), badge(status)];
        if (status !== 'cancelled') {
          actions.append(action('Sửa', () => edit(item)), action('Hủy', () => cancel(item), 'cancel'));
        }
      }
      if (!cells.some(x => String(x?.textContent ?? x).toLowerCase().includes(q))) continue;
      const row = elem('tr');
      [...cells, actions].forEach((value,i) => {
        const td = elem('td');
        td.dataset.title = titles[i];
        td.append(value ?? '—');
        row.append(td);
      });
      $('rows').append(row);
    }
    const n = $('rows').childElementCount;
    $('empty').hidden = !!n;
    $('count').textContent = n + ' kết quả';
  }

  function field(label, name, value, type = 'text', options = []) {
    const wrap = elem('label', label);
    const input = elem(['select','textarea'].includes(type) ? type : 'input');
    if (type === 'select') for (const [key,text] of options) input.add(new Option(text,key));
    if (input.tagName === 'INPUT') input.type = type;
    input.name = name;
    input.required = true;
    input.value = value ?? '';
    wrap.append(input);
    fields.append(wrap);
    return input;
  }
  function questionFields(item) {
    field('Nội dung câu hỏi','prompt',item.prompt,'textarea');
    const options = item.options || ['', '', '', ''];
    const count = Math.max(4, options.length);
    const answers = [];
    for (let i=0; i<count; i++) {
      const letter = String.fromCharCode(65+i);
      field('Phương án ' + letter + (i>1 ? ' (tùy chọn)' : ''), 'option', options[i]).required = i<2;
      answers.push([i,letter]);
    }
    field('Đáp án đúng','correctIndex',item.correctIndex ?? 0,'select', answers);
    field(draft ? 'Giải thích' : 'Giải thích (tùy chọn)','explanation',item.explanation,'textarea').required = !!draft;
    if (item.id != null && [...db.exams,...db.assignments].some(a=>a.questionIds.includes(item.id))) {
      fields.append(elem('p','Câu hỏi đang được sử dụng. Nếu đã có lượt làm, bạn có thể lưu thành bản sao.'));
    }
  }
  function taskFields(item, chapter) {
    field('Tiêu đề','title',item.title);
    const classes = new Set([...db.courses,...db.users,item].map(x=>x.classId).filter(Boolean));
    field('Lớp nhận bài','classId',item.classId ?? [...classes][0],'select',[...classes].map(x=>[x,x]));
    if (page === 'exams') {
      Object.assign(field('Thời gian làm bài (phút)','durationMinutes',item.durationMinutes ?? 15,'number'), { min:1, step:1 });
    }
    field('Hạn nộp (giờ địa phương)','dueAt',localDate(item.dueAt),'datetime-local').required = page === 'assignments';
    const group = elem('fieldset');
    fields.append(group);
    chapter.onchange = () => {
      group.replaceChildren(elem('legend','Chọn câu hỏi'));
      for (const question of db.questions.filter(q => String(q.chapterId) === chapter.value)) {
        const label = elem('label',null,'choice'), input = elem('input');
        input.type = 'checkbox';
        input.name = 'questionIds';
        input.value = question.id;
        input.checked = !!item.questionIds?.includes(question.id);
        label.append(input,question.prompt);
        group.append(label);
      }
      if (group.children.length === 1) group.append(elem('p','Chương này chưa có câu hỏi. Hãy thêm trong ngân hàng câu hỏi.'));
    };
    chapter.onchange();
  }
  function gradeFields(item) {
    const task = parent(item);
    fields.append(elem('strong',byId('users',item.studentId)?.name), elem('p',task?.title),
      elem('p','Nộp lúc ' + date(item.submittedAt)));
    for (const id of task?.questionIds ?? []) {
      const q = byId('questions',id), answer = item.answers?.find(a => a.questionId === id);
      const box = elem('article');
      box.append(elem('strong',q?.prompt || 'Câu hỏi không còn tồn tại'),
        elem('p','Đã chọn · ' + (q?.options[answer?.optionIndex] ?? 'Chưa trả lời')),
        elem('p','Đáp án · ' + (q?.options[q.correctIndex] ?? '—')));
      fields.append(box);
    }
    Object.assign(field('Điểm (0–10)','score',item.score,'number'), { min:0,max:10,step:'0.01' });
    field('Nhận xét cho sinh viên','feedback',item.feedback,'textarea');
  }

  function snapshot() { return JSON.stringify([...new FormData(form)]); }
  let request = null, draft = null;
  const status = (text, error = false) => {
    $('gen-status').textContent = text;
    $('gen-status').toggleAttribute('data-error',error);
  };
  function sourceChanged() {
    const ai = $('gen-source').value === 'ollama';
    $('model-field').hidden = !ai;
    $('gen-model').required = ai;
    status(ai ? 'Cần Ollama trên máy. Chỉ gửi tên chương, dạng bài và độ khó tới 127.0.0.1. Hãy kiểm tra đáp án trước khi lưu.'
      : 'Tạo theo mẫu, không dùng AI. Bạn có thể sửa hoặc từ chối trước khi lưu.');
  }
  function stopGeneration() {
    if (request) request.abort();
  }
  $('gen-source').onchange = sourceChanged;
  $('stop').onclick = stopGeneration;
  $('gen-form').onsubmit = async event => {
    event.preventDefault();
    if (busy || request || page !== 'questions' || modal.open) return;
    const chapter = byId('chapters',$('gen-chapter').value);
    const type = $('gen-type').value, level = $('gen-level').value;
    const model = $('gen-source').value === 'ollama' ? $('gen-model').value.trim() : '';
    if (!chapter) return status('Hãy chọn chương.',true);
    if (!model && $('gen-source').value === 'ollama') return status('Nhập tên mô hình Ollama đã cài.',true);
    request = new AbortController();
    const { signal } = request;
    const timer = setTimeout(()=>request.abort('timeout'),60000);
    for (const control of $('gen-form').elements) control.disabled = control !== $('stop');
    $('stop').hidden = false;
    status('Đang tạo câu hỏi…');
    try {
      const question = await window.ChemQuestionGenerator.generate({chapter,type,level,model,signal});
      if (signal.aborted || page !== 'questions' || modal.open) return;
      const meta = { source:model ? 'ollama' : 'sample', difficulty:level, type };
      status('Bản gợi ý chưa được lưu.');
      edit({ ...question, chapterId:chapter.id },meta);
    } catch (error) {
      if (signal.aborted) status(signal.reason === 'timeout' ? 'Quá thời gian chờ. Hãy thử lại.' : 'Đã hủy tạo câu hỏi.');
      else status(error instanceof TypeError || error instanceof SyntaxError ?
        'Không nhận được câu hỏi hợp lệ từ Ollama. Kiểm tra dịch vụ hoặc chọn Mẫu có sẵn.' : error.message,true);
    } finally {
      clearTimeout(timer);
      request = null;
      for (const control of $('gen-form').elements) control.disabled = false;
      $('stop').hidden = true;
    }
  };
  modal.onclose = () => {
    if (draft) status('Đã bỏ bản gợi ý. Ngân hàng câu hỏi không thay đổi.');
    draft = null;
  };
  function edit(item = {}, suggestion = null) {
    if (!suggestion) stopGeneration();
    draft = suggestion;
    $('back').textContent = draft ? 'Từ chối' : 'Quay lại';
    editing = item;
    fields.replaceChildren();
    $('error').textContent = '';
    $('heading').textContent = page === 'attempts' ? 'Chấm bài' : item.id == null ? sections[page][0] : 'Chỉnh sửa · ' + sections[page][1];
    $('save').textContent = page === 'attempts' ? 'Lưu điểm' : item.id != null ? 'Lưu thay đổi' :
      page === 'questions' ? 'Lưu câu hỏi' : 'Giao cho lớp';
    if (page === 'attempts') gradeFields(item);
    else {
      const chapter = field('Chương','chapterId',item.chapterId ?? db.chapters[0]?.id,'select',db.chapters.map(c=>[c.id,c.title]));
      if (page === 'questions') questionFields(item);
      else taskFields(item,chapter);
    }
    if (draft) {
      $('heading').textContent = 'Duyệt câu hỏi · ' + (draft.source === 'sample' ? 'Mẫu có sẵn' : 'AI cục bộ');
      $('save').textContent = 'Chấp nhận và lưu';
      fields.prepend(elem('p','Sửa trực tiếp các trường bên dưới. Kiểm tra dữ kiện, đáp án và lời giải trước khi chấp nhận.','review-note'));
      form.elements.prompt.rows = 4;
      form.elements.explanation.rows = 3;
    }
    original = snapshot();
    modal.showModal();
    modal.scrollTop = 0;
  }
  const discard = () => !busy && (original === snapshot() || confirm('Bỏ thay đổi chưa lưu?'));
  modal.oncancel = event => { if (!discard()) event.preventDefault(); };
  $('back').onclick = () => { if (discard()) modal.close(); };
  window.addEventListener('beforeunload', event => {
    if (busy || (modal.open && original !== snapshot())) {
      event.preventDefault();
      event.returnValue = true;
    }
  });
  function payload() {
    const values = new FormData(form);
    const read = key => String(values.get(key) ?? '').trim();
    const required = key => {
      const value = read(key);
      if (!value) throw new Error('Không để trống hoặc chỉ nhập khoảng trắng.');
      return value;
    };
    if (page === 'attempts') {
      return { score:Number(required('score')), feedback:required('feedback'), status:'graded' };
    }
    const chapterId = byId('chapters',read('chapterId')).id;
    if (page === 'questions') {
      const raw = values.getAll('option').map(x => x.trim());
      const index = Number(read('correctIndex'));
      const options = raw.filter(Boolean);
      if (!raw[0] || !raw[1] || !raw[index]) throw new Error('Nhập hai phương án đầu và phương án đúng.');
      if (new Set(options.map(s=>s.toLowerCase())).size !== options.length) throw new Error('Các phương án không được trùng nhau.');
      return { chapterId, prompt:required('prompt'), options, correctIndex:options.indexOf(raw[index]), explanation:read('explanation') };
    }
    const questionIds = values.getAll('questionIds').map(id => byId('questions',id).id);
    if (!questionIds.length) throw new Error('Chọn ít nhất một câu hỏi.');
    const dueAt = read('dueAt') ? new Date(read('dueAt')).toISOString() : null;
    if (dueAt && Date.parse(dueAt) <= Date.now() && localDate(editing.dueAt) !== read('dueAt')) {
      throw new Error('Hạn nộp mới phải sau thời điểm hiện tại.');
    }
    const result = { chapterId, title:required('title'), classId:required('classId'), questionIds, dueAt,
      status: editing.status ?? (page === 'exams' ? 'open' : 'published') };
    if (page === 'exams') result.durationMinutes = Number(required('durationMinutes'));
    return result;
  }

  function lock(value) {
    busy = value;
    for (const input of form.elements) input.disabled = value;
    $('create').disabled = value;
  }
  function replace(key, saved) {
    const idx = db[key].findIndex(x=>x.id === saved.id);
    if (idx < 0) db[key].unshift(saved);
    else db[key][idx] = saved;
  }
  function retryJob(message, job) {
    const line = elem('div',message + ' ');
    line.append(action('Thử lại', async () => {
      lock(true);
      try { await job(); line.remove(); }
      catch { window.ChemLayout.toast('Chưa thể hoàn tất. Hãy thử lại.', 'error'); }
      finally { lock(false); }
    }));
    $('notice').append(line);
  }
  async function sendNotifications(key, saved, isNew) {
    const grade = key === 'attempts';
    if (!grade && (!['assignments','exams'].includes(key) || !isNew)) return;
    const recipients = grade ? [saved.studentId] : db.users.filter(u =>
      u.role === 'student' && u.classId === saved.classId && u.status === 'active').map(u=>u.id);
    const info = grade ? { attemptId:saved.id, message:(parent(saved)?.title || 'Bài làm') + ' đã có điểm.' } :
      { [key === 'exams' ? 'examId' : 'assignmentId']:saved.id, message:'Bạn được giao ' + saved.title };
    const pending = new Set(recipients);
    async function send() {
      await Promise.allSettled([...pending].map(async userId => {
        await api.post('notifications',{ userId, ...info, read:false });
        pending.delete(userId);
      }));
      if (pending.size) throw new Error();
    }
    try { await send(); }
    catch { retryJob('Đã lưu “' + (saved.title || parent(saved)?.title || 'Bài làm') + '” nhưng chưa gửi hết thông báo.',send); }
  }
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    $('error').textContent = '';
    let data;
    try { data = payload(); }
    catch (error) { $('error').textContent = error.message; return; }
    if (draft) {
      if (!data.explanation) {
        $('error').textContent = 'Hãy nhập lời giải cho câu hỏi.';
        return;
      }
      if (db.questions.some(q => q.chapterId === data.chapterId && q.prompt.trim().toLowerCase() === data.prompt.toLowerCase())) {
        $('error').textContent = 'Câu hỏi đã tồn tại trong chương. Hãy sửa nội dung hoặc từ chối.';
        return;
      }
      data.generation = { ...draft, edited:original !== snapshot() };
    }
    const key = page;
    let isNew = editing.id == null;
    // Preserve the meaning of option indices on previously submitted answers.
    if (!isNew && key === 'questions' && db.attempts.some(a =>
      parent(a)?.questionIds.includes(editing.id) || a.answers?.some(x=>x.questionId === editing.id))) {
      if (!confirm('Câu hỏi đã có lượt làm. Lưu thành câu hỏi mới để giữ nguyên đáp án cũ?')) return;
      isNew = true;
    }
    if (!isNew && ['assignments','exams'].includes(key) && db.attempts.some(a=>parent(a) === editing) &&
        (data.chapterId !== editing.chapterId || data.classId !== editing.classId ||
         data.questionIds.length !== editing.questionIds.length ||
         editing.questionIds.some(id=>!data.questionIds.includes(id)))) {
      $('error').textContent = 'Đã có lượt làm. Hãy tạo bài mới để đổi lớp, chương hoặc danh sách câu hỏi.';
      return;
    }
    lock(true);
    try {
      const saved = isNew ? await api.post(key,data) : await api.patch(key + '/' + encodeURIComponent(editing.id),data);
      replace(key,saved);
      if (draft) {
        draft = null;
        status('Đã thêm câu hỏi vào ngân hàng.');
      }
      modal.close();
      $('search').value = $('filter').value = '';
      render();
      window.ChemLayout.toast(key === 'attempts' ? 'Đã lưu điểm và nhận xét.' : 'Đã lưu thành công.', 'success');
      await sendNotifications(key,saved,isNew);
    } catch {
      $('error').textContent = 'Chưa lưu được. Dữ liệu nhập vẫn còn, hãy thử lại.';
    } finally { lock(false); }
  };

  async function cancel(item) {
    if (!confirm('Hủy “' + item.title + '” và các lượt làm chưa chấm? Điểm đã lưu được giữ lại.')) return;
    const key = page, ref = key === 'exams' ? 'examId' : 'assignmentId';
    async function sync() {
      const attempts = await api.get('attempts');
      db.attempts = attempts;
      const active = attempts.filter(a => a[ref] === item.id && ['in_progress','submitted'].includes(a.status));
      for (const attempt of active) {
        replace('attempts', await api.patch('attempts/' + encodeURIComponent(attempt.id),{ status:'cancelled' }));
      }
      render();
    }
    lock(true);
    try {
      replace(key,await api.patch(key + '/' + encodeURIComponent(item.id),{ status:'cancelled' }));
      render();
      try { await sync(); }
      catch { retryJob('Đã hủy “' + item.title + '”. Cần đồng bộ các lượt làm còn lại.',sync); }
      window.ChemLayout.toast('Đã hủy ' + item.title, 'success');
    } catch { window.ChemLayout.toast('Hủy không thành công. Hãy thử lại.', 'error'); }
    finally { lock(false); }
  }

  async function load() {
    $('loading').textContent = 'Đang tải dữ liệu…';
    $('retry').hidden = true;
    try {
      await Promise.all([...Object.keys(sections),'users','courses','chapters'].map(async key => {
        db[key] = await api.get(key);
      }));
      $('gen-chapter').replaceChildren(...db.chapters.map(c=>new Option(c.title,c.id)));
      sourceChanged();
      const hash = location.hash.slice(1);
      navigate(Object.hasOwn(sections,hash) ? hash : 'questions');
      $('loading').hidden = true;
      $('panel').hidden = false;
    } catch {
      $('loading').textContent = 'Không tải được dữ liệu. Kiểm tra kết nối và chạy npm run api.';
      $('retry').hidden = false;
    }
  }
  $('search').oninput = $('filter').onchange = render;
  $('create').onclick = () => edit();
  $('retry').onclick = load;
  for (const button of $('sections').children) button.onclick = () => navigate(button.dataset.page);
  load();
})();
