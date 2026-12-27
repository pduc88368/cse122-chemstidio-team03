// S12 · read-only reporting. An attempt, not a student, is the unit of score aggregation.
(() => {
  'use strict';
  window.ChemLayout.mount({ role: 'teacher' });
  const $ = id => document.getElementById(id);
  const group = $('class-filter'), task = $('task-filter'), chapter = $('chapter-filter');
  const format = n => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
  const index = items => new Map(items.map(item => [String(item.id),item]));
  const node = (tag, text, css) => {
    const el = document.createElement(tag);
    if (text != null) el.textContent = text;
    if (css) el.className = css;
    return el;
  };
  let students, tasks, attempts, chapters, questions;

  function options(select, label, values) {
    const previous = select.value;
    select.replaceChildren(new Option(label,''));
    for (const [key, title] of values) select.add(new Option(title,key));
    if ([...select.options].some(o => o.value === previous)) select.value = previous;
  }

  function filterTasks() {
    options(task, 'Tất cả bài và đề', [...tasks].filter(([,item]) =>
      !group.value || String(item.classId) === group.value
    ).map(([key,item]) => [key, item.title + ' · ' + item.classId]));
    render();
  }

  function table(target, headings, rows, empty) {
    const root = $(target);
    root.replaceChildren();
    if (!rows.length) {
      root.append(node('p',empty));
      return;
    }
    const grid = node('table'), header = grid.createTHead().insertRow(), body = grid.createTBody();
    for (const title of headings) {
      const th = node('th',title);
      th.scope = 'col';
      header.append(th);
    }
    for (const row of rows) {
      const tr = body.insertRow();
      row.forEach((value,i) => {
        const td = tr.insertCell();
        td.dataset.label = headings[i];
        td.append(value);
      });
    }
    root.append(grid);
  }

  function histogram(rows) {
    const counts = [0,0,0,0,0];
    for (const { score } of rows) counts[Math.min(4,Math.floor(score / 2))]++;
    $('chart').replaceChildren();
    const max = Math.max(1,...counts);
    counts.forEach((count,i) => {
      const row = node('div',null,'bar'), track = node('div',null,'track');
      const fill = node('div',null,'fill');
      fill.style.width = (100 * count / max) + '%';
      track.append(fill);
      row.setAttribute('role','listitem');
      row.append(node('span',['0 – <2','2 – <4','4 – <6','6 – <8','8 – 10'][i]),track,node('strong',count));
      $('chart').append(row);
    });
  }

  function breakdown(rows) {
    const results = new Map(), support = new Map();
    for (const { attempt, test, student, score } of rows) {
      const chapterId = String(test.chapterId);
      const key = JSON.stringify([chapterId,student.id]);
      if (!support.has(key)) support.set(key,{ student, chapterId, total:0, n:0 });
      const record = support.get(key);
      record.total += score;
      record.n++;
      const answers = new Map((attempt.answers ?? []).map(a=>[String(a.questionId),a.optionIndex]));
      for (const id of new Set(test.questionIds.map(String))) {
        const q = questions.get(id);
        if (!q || !Number.isInteger(q.correctIndex) || q.options?.[q.correctIndex] == null) continue;
        if (!results.has(id)) results.set(id,{ q, wrong:0, n:0 });
        const item = results.get(id);
        item.n++;
        if (answers.get(id) !== q.correctIndex) item.wrong++;
      }
    }
    const chapterName = id => chapters.get(String(id))?.title ?? 'Chương ' + id;
    const limit = Number($('threshold').value);
    const below = [...support.values()].filter(r =>
      (!chapter.value || chapter.value === r.chapterId) && r.total/r.n < limit
    ).sort((a,b)=>a.total/a.n - b.total/b.n);
    table('support',['Sinh viên','Chương','Số bài','Điểm TB'],
      below.map(r=>[r.student.name,chapterName(r.chapterId),String(r.n),format(r.total/r.n)]),
      rows.some(r=>!chapter.value || String(r.test.chapterId) === chapter.value)
        ? 'Không có sinh viên dưới ngưỡng đã chọn.' : 'Chưa có điểm trong chương này.');
    const ranked = [...results.values()].sort((a,b)=>b.wrong/b.n - a.wrong/a.n);
    table('difficulty',['Câu hỏi','Chương','Sai / tổng','Tỷ lệ sai'],
      ranked.map(({q,wrong,n})=>[q.prompt, chapterName(q.chapterId), wrong + ' / ' + n,
        node('span',format(100 * wrong / n) + '%',wrong/n >= 0.5 ? 'high' : '')]),
      'Chưa có câu hỏi đủ dữ liệu để phân tích.');
  }

  function render() {
    const graded = [];
    let pending = 0;
    for (const attempt of attempts) {
      const key = attempt.examId != null ? 'exam:' + attempt.examId : 'assignment:' + attempt.assignmentId;
      const test = tasks.get(key), student = students.get(String(attempt.studentId));
      if (!student || !test || (task.value && task.value !== key)) continue;
      if (group.value && String(test.classId) !== group.value) continue;
      if (attempt.status === 'submitted' && test.status !== 'cancelled') pending++;
      const score = attempt.score;
      if (attempt.status === 'graded' && Number.isFinite(score) && score >= 0 && score <= 10) {
        graded.push({ attempt,test,student,score });
      }
    }
    const n = graded.length, total = graded.reduce((sum,r)=>sum+r.score,0);
    const cards = [['Điểm trung bình', n ? format(total/n) : '—'],
      ['Đã chấm',n],['Chờ chấm',pending],['SV có điểm',new Set(graded.map(r=>r.student.id)).size]];
    $('cards').replaceChildren(...cards.map(([title,value])=>{
      const card = node('article',title);
      card.append(node('strong',value));
      return card;
    }));
    $('empty').hidden = n > 0;
    $('empty').textContent = pending ? 'Các bài đã nộp đang chờ chấm.' : 'Chưa có bài nộp phù hợp.';
    $('reports').hidden = !n;
    histogram(graded);
    breakdown(graded);
  }

  async function load() {
    $('dashboard').hidden = $('retry').hidden = true;
    $('message').hidden = false;
    $('message').textContent = 'Đang tải số liệu…';
    try {
      const [users, exams, assignments, sections, bank, submissions] = await Promise.all(
        ['users','exams','assignments','chapters','questions','attempts'].map(path=>window.api.get(path)));
      students = index(users.filter(u=>u.role === 'student'));
      attempts = submissions;
      chapters = index(sections);
      questions = index(bank);
      tasks = new Map([...exams.map(e=>['exam:'+e.id,e]), ...assignments.map(a=>['assignment:'+a.id,a])]);
      const classes = new Set([...tasks.values(),...students.values()].map(item=>item.classId).filter(Boolean));
      options(group,'Tất cả lớp',[...classes].map(id=>[id,id]));
      options(chapter,'Tất cả chương',sections.map(c=>[c.id,c.title]));
      filterTasks();
      $('dashboard').hidden = false;
      $('message').hidden = true;
    } catch {
      $('message').textContent = 'Không tải được thống kê. Kiểm tra kết nối và chạy npm run api.';
      $('retry').hidden = false;
    }
  }

  group.onchange = filterTasks;
  task.onchange = chapter.onchange = $('threshold').onchange = render;
  $('retry').onclick = $('refresh').onclick = load;
  load();
})();
