(() => {
  const $ = (id) => document.getElementById(id);
  const session = window.ChemSession;
  const local = (host) => ["localhost", "127.0.0.1", "[::1]"].includes(host);
  const demo =
    !session &&
    local(location.hostname) &&
    local(
      new URL(window.CHEM_API_URL || location.origin, location.href).hostname,
    ) &&
    new URLSearchParams(location.search).get("demo") === "student";
  const user =
    session?.user ||
    (demo
      ? { id: 3, classId: "HH01", role: "student", status: "active" }
      : null);
  ChemLayout.mount({
    role: user?.role || "guest",
    onLogout:
      session?.logout ||
      (demo ? () => location.assign("courses.html") : undefined),
  });
  $("theme").onclick = () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    $("theme").textContent = dark ? "Chế độ sáng" : "Chế độ tối";
  };
  if (user?.role !== "student" || user.status !== "active" || user.id == null)
    return;
  $("gate").hidden = true;
  $("tool").hidden = false;
  $("demo").hidden = !demo;
  const drills = [
    {
      prompt:
        "Dung dịch NaCl có thể tích 250 mL và nồng độ 0,4 mol/L. Tính số mol NaCl.",
      unit: "mol",
      value: 0.1,
      explanation: "Đổi 250 mL = 0,25 L.\nn = C × V = 0,4 × 0,25 = 0,10 mol.",
    },
    {
      prompt:
        "Hòa tan 0,15 mol đường để được 500 mL dung dịch. Tính nồng độ mol.",
      unit: "mol/L",
      value: 0.3,
      explanation: "Đổi 500 mL = 0,5 L.\nC = n / V = 0,15 / 0,5 = 0,30 mol/L.",
    },
    {
      prompt: "Tính số mol trong 36 g nước, lấy M = 18 g/mol.",
      unit: "mol",
      value: 2,
      explanation: "n = m / M = 36 / 18 = 2 mol.",
    },
  ];
  const training = { title: "Luyện tập tính mol và nồng độ", items: drills };
  const number = (s) =>
    /^(?:\d+([.,]\d+)?|[.,]\d+)$/.test(s.trim())
      ? Number(s.replace(",", "."))
      : NaN;
  const fmt = (x) => x.toLocaleString("vi-VN", { maximumSignificantDigits: 7 });
  let elements = [],
    groups = [],
    list = [],
    task,
    index,
    answers,
    correct,
    pending;
  const node = (tag, text) => {
    const e = document.createElement(tag);
    e.textContent = text;
    return e;
  };
  const select = (id, items) =>
    $(id).replaceChildren(
      ...items.map((a, i) => new Option(a.title, String(i))),
    );
  function start() {
    task = list[Number($("assignment").value)];
    index = 0;
    answers = [];
    correct = 0;
    pending = null;
    $("saved").textContent = "";
    $("resend").hidden = true;
    render();
  }
  function choose() {
    list = groups[Number($("chapter").value)].items;
    select("assignment", list);
    start();
  }
  $("chapter").onchange = choose;
  $("assignment").onchange = start;
  $("again").onclick = start;
  const expired = (a) => a.dueAt && Date.parse(a.dueAt) < Date.now();
  async function load() {
    $("state").textContent = "Đang tải bài theo chương…";
    $("retry").hidden = true;
    try {
      const [chapters, tasks, questions, data] = await Promise.all(
        ["chapters", "assignments", "questions", "elements"].map((k) =>
          api.get(k),
        ),
      );
      elements = data;
      const bank = new Map(questions.map((q) => [String(q.id), q]));
      const visible = tasks.filter(
        (a) =>
          a.status === "published" &&
          !expired(a) &&
          (!a.classId || a.classId === user.classId),
      );
      const available = visible
        .map((a) => ({
          ...a,
          items: a.questionIds?.map((id) => bank.get(String(id))),
        }))
        .filter(
          (a) =>
            a.items?.length &&
            a.items.every(
              (q) =>
                q?.prompt &&
                Array.isArray(q.options) &&
                Number.isInteger(q.correctIndex) &&
                q.options[q.correctIndex] != null,
            ),
        );
      const byChapter = chapters
        .map((c) => ({
          ...c,
          items: available.filter((a) => String(a.chapterId) === String(c.id)),
        }))
        .filter((c) => c.items.length);
      groups = [groups[0], ...byChapter];
      select("chapter", groups);
      if (answers.length === task.items.length)
        $("next").hidden = groups.length === 1;
      $("state").textContent = !visible.length
        ? "Chưa có bài được giao còn hạn. Bạn có thể tự luyện."
        : byChapter.flatMap((c) => c.items).length !== visible.length
          ? "Một số bài thiếu chương hoặc câu hỏi. Chỉ hiển thị bài đủ dữ liệu."
          : "";
      $("retry").hidden = byChapter.length > 0;
    } catch {
      $("state").textContent =
        "Không tải được bài theo chương. Bạn vẫn có thể tự luyện và dùng máy tính.";
      $("retry").hidden = false;
    }
  }
  groups = [{ title: "Tự luyện · Không ghi điểm", items: [training] }];
  select("chapter", groups);
  choose();
  $("retry").onclick = load;
  load();

  function updateProgress() {
    $("count").textContent = "Câu " + (index + 1) + " / " + task.items.length;
    $("score").textContent = "Đúng " + correct + " / " + task.items.length;
    $("bar").max = task.items.length;
    $("bar").value = answers.length;
  }
  function render() {
    const q = task.items[index];
    updateProgress();
    $("fields").disabled = false;
    $("prompt").textContent = q.prompt;
    $("choices").replaceChildren();
    $("feedback").hidden = $("next").hidden = $("again").hidden = true;
    $("check").hidden = false;
    $("warning").textContent = "";
    if (q.options) {
      q.options.forEach((option, i) => {
        const label = node("label", ""),
          input = document.createElement("input");
        label.className = "option";
        input.type = "radio";
        input.name = "answer";
        input.value = String(i);
        label.append(input, String.fromCharCode(65 + i) + ". " + option);
        $("choices").append(label);
      });
    } else {
      const label = node(
        "label",
        "Đáp án (" + q.unit + ") · Làm tròn đến 0,01",
      );
      const input = document.createElement("input");
      input.id = "numeric";
      input.inputMode = "decimal";
      input.placeholder = "Nhập số";
      input.autocomplete = "off";
      label.append(input);
      $("choices").append(label);
    }
  }
  function lock(active) {
    for (const id of ["assignment", "chapter", "again", "next", "resend"])
      $(id).disabled = active;
  }
  async function save() {
    lock(true);
    $("saved").className = "";
    $("saved").textContent = "Đang lưu kết quả…";
    try {
      await api.post("attempts", pending);
      $("saved").textContent = "Đã lưu kết quả · " + fmt(pending.score) + "/10";
      $("resend").hidden = true;
      pending = null;
    } catch {
      $("saved").textContent =
        "Chưa lưu được điểm. Hãy thử lưu lại trước khi đổi bài.";
      $("saved").className = "invalid";
      $("resend").hidden = false;
    } finally {
      lock(false);
    }
  }
  $("resend").onclick = save;
  $("next").onclick = () => {
    if (answers.length < task.items.length) {
      index++;
      render();
    } else if (Number($("assignment").value) + 1 < list.length) {
      $("assignment").selectedIndex++;
      start();
    } else if (Number($("chapter").value) + 1 < groups.length) {
      $("chapter").selectedIndex++;
      choose();
    } else start();
    $("prompt").focus();
  };
  $("quiz").onsubmit = (e) => {
    e.preventDefault();
    if ($("fields").disabled) return;
    const q = task.items[index],
      choice = $("choices").querySelector(":checked");
    const value = q.options
      ? choice
        ? Number(choice.value)
        : NaN
      : number($("numeric").value);
    if (!Number.isFinite(value)) {
      $("warning").textContent = q.options
        ? "Chọn một đáp án trước khi kiểm tra."
        : "Nhập số không âm, dùng dấu phẩy hoặc dấu chấm cho phần thập phân.";
      $("choices").querySelector("input").focus();
      return;
    }
    $("warning").textContent = "";
    const ok = q.options
      ? value === q.correctIndex
      : Math.round(value * 100) === Math.round(q.value * 100);
    if (ok) correct++;
    answers.push(
      q.options ? { questionId: q.id, optionIndex: value } : { value },
    );
    updateProgress();
    const done = answers.length === task.items.length;
    $("fields").disabled = true;
    $("check").hidden = true;
    $("feedback").hidden = false;
    $("verdict").className = ok ? "" : "invalid";
    $("verdict").textContent =
      (ok ? "Chính xác!" : "Chưa đúng") +
      (done
        ? " · Hoàn thành " + correct + "/" + answers.length + " câu đúng"
        : "");
    $("solution").textContent =
      (q.options ? "Đáp án đúng: " + q.options[q.correctIndex] + "\n" : "") +
      (q.explanation || "");
    const last =
      $("chapter").selectedIndex === groups.length - 1 &&
      $("assignment").selectedIndex === list.length - 1;
    $("next").hidden = done && last;
    $("next").textContent = done ? "Bài tiếp theo →" : "Câu tiếp theo →";
    $("again").hidden = !done;
    if (done && task !== training) {
      if (expired(task)) {
        $("saved").textContent = "Đã hết hạn. Kết quả chỉ dùng để tự luyện.";
        return;
      }
      pending = {
        studentId: user.id,
        assignmentId: task.id,
        answers,
        score: Math.round((1000 * correct) / answers.length) / 100,
        status: "graded",
        submittedAt: new Date().toISOString(),
      };
      save();
    }
  };

  const clear = () => {
    $("result").textContent = "";
    $("result").className = "";
  };
  $("calc").onreset = $("calc").oninput = clear;
  $("calc").onsubmit = (e) => {
    e.preventDefault();
    clear();
    try {
      const f = $("formula")
        .value.trim()
        .replace(/[₀-₉]/g, (c) => "₀₁₂₃₄₅₆₇₈₉".indexOf(c));
      if (!/^[A-Z([][a-zA-Z0-9()[\]]*$/.test(f) || /(^|\D)0|\(\)|\[\]/.test(f))
        throw Error("Nhập công thức trung hòa, ví dụ NaCl hoặc Ca(OH)₂.");
      const stack = [];
      for (const c of f) {
        if ("([".includes(c)) stack.push(c);
        if (")]".includes(c) && stack.pop() !== (c === ")" ? "(" : "["))
          throw Error("Cặp dấu ngoặc không khớp.");
      }
      const { mass: M, parts } = ChemPeriodicTable.molarMass(f, elements);
      if (!parts.every((p) => Number.isSafeInteger(p.count)) || !(M > 0))
        throw Error("Kiểm tra lại chỉ số trong công thức.");
      const m = number($("mass").value),
        raw = $("volume").value.trim(),
        v = number(raw),
        n = m / M;
      if (!Number.isFinite(n) || m <= 0)
        throw Error("Khối lượng phải là số dương.");
      if (
        raw &&
        (!Number.isFinite(v) || v <= 0 || !Number.isFinite(n / (v / 1000)))
      )
        throw Error("Thể tích phải là số dương tính bằng mL.");
      $("result").textContent =
        "M = " +
        parts.map((p) => p.count + " × " + fmt(p.atomicMass)).join(" + ") +
        " ≈ " +
        fmt(M) +
        " g/mol\nn = m / M ≈ " +
        fmt(n) +
        " mol" +
        (raw
          ? "\nV = " +
            fmt(v / 1000) +
            " L\nC = n / V ≈ " +
            fmt(n / (v / 1000)) +
            " mol/L"
          : "");
    } catch (err) {
      $("result").className = "invalid";
      $("result").textContent = err.message;
    }
  };
})();
