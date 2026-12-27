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
  const same = (a, b) => String(a) === String(b);
  const node = (tag, text) => {
    const n = document.createElement(tag);
    n.textContent = text;
    return n;
  };
  const date = (value) => new Date(value).toLocaleString("vi-VN");
  const key = "chemstudio.exam.v1." + user.id;
  const mine = "attempts?studentId=" + encodeURIComponent(user.id);
  const findAttempt = (all, id) =>
    all.find(
      (a) =>
        same(a.studentId, user.id) &&
        same(a.examId, id) &&
        ["graded", "submitted", "cancelled"].includes(a.status),
    );
  const belongs = (e) => !e.classId || e.classId === user.classId;
  const closeTime = (e) =>
    Date.parse(e.dueAt || e.endAt || e.closesAt) || Infinity;
  const openTime = (e) => Date.parse(e.startAt || e.opensAt);
  let exam,
    questions,
    draft,
    position,
    timer,
    sending = false;
  function screen(id, message = "") {
    for (const k of ["catalog", "paper", "receipt"]) $(k).hidden = k !== id;
    $("message").textContent = message;
    $("retry").hidden = true;
  }
  function read() {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  }
  function persist() {
    try {
      localStorage.setItem(key, JSON.stringify(draft));
    } catch {
      $("storage").textContent =
        "Không lưu được bản nháp. Hãy giữ trang này mở.";
    }
  }
  function removeDraft() {
    try {
      if (same(read()?.examId, exam.id)) localStorage.removeItem(key);
    } catch {}
  }
  function receipt(attempt) {
    clearInterval(timer);
    $("confirm").close();
    removeDraft();
    draft = null;
    screen("receipt");
    $("outcome").textContent =
      attempt.status === "graded"
        ? "Đã chấm · " + attempt.score + "/10"
        : attempt.status === "cancelled"
          ? "Đề đã hủy"
          : "Đã nộp · Chờ chấm";
    $("name").textContent = exam.title;
    $("detail").textContent = attempt.submittedAt
      ? "Nộp lúc " +
        date(attempt.submittedAt) +
        " · Đã trả lời " +
        (attempt.answers || []).filter((a) => a.optionIndex != null).length +
        "/" +
        exam.questionIds.length +
        " câu."
      : "";
    $("feedback").textContent = attempt.feedback || "";
    $("receipt").focus();
  }
  function blocked(e) {
    if (e.status === "cancelled") return "Đã hủy";
    if (e.status === "closed" || Date.now() >= closeTime(e)) return "Đã đóng";
    if (!["open", "published"].includes(e.status) || Date.now() < openTime(e))
      return "Chưa mở";
    if (
      !Number.isFinite(e.durationMinutes) ||
      e.durationMinutes <= 0 ||
      !e.questionIds?.length
    )
      return "Đề chưa sẵn sàng";
    return "";
  }
  async function load() {
    clearInterval(timer);
    screen(null, "Đang tải đề kiểm tra…");
    try {
      const [all, bank, attempts] = await Promise.all(
        ["exams", "questions", mine].map((k) => api.get(k)),
      );
      const exams = all.filter((e) => belongs(e) && e.status !== "draft");
      const current = read();
      const active = current && exams.find((e) => same(e.id, current?.examId));
      const previous = active && findAttempt(attempts, active.id);
      if (active && previous) {
        exam = active;
        receipt(previous);
        return;
      }
      if (
        active &&
        Number.isFinite(current.deadline) &&
        current.answers &&
        ["published", "open"].includes(active.status) &&
        !(openTime(active) > Date.now()) &&
        same(current.questionIds, active.questionIds)
      ) {
        begin(active, bank, current);
        return;
      }
      if (current) {
        try {
          localStorage.removeItem(key);
        } catch {}
      }
      screen(
        "catalog",
        exams.length ? "" : "Chưa có đề kiểm tra cho lớp của bạn.",
      );
      $("list").replaceChildren();
      for (const e of exams) {
        const row = node("article", ""),
          info = node("div", ""),
          attempt = findAttempt(attempts, e.id);
        row.className = "row";
        const state = blocked(e);
        const button = node(
          "button",
          e.status === "cancelled"
            ? "Đã hủy"
            : attempt
              ? {
                  graded: "Xem điểm",
                  submitted: "Chờ chấm",
                  cancelled: "Đã hủy",
                }[attempt.status]
              : state || "Bắt đầu",
        );
        button.disabled = e.status === "cancelled" || (!attempt && !!state);
        if (!attempt && !state) button.className = "primary";
        info.append(
          node("h3", e.title),
          node(
            "p",
            (e.questionIds?.length || 0) +
              " câu · " +
              e.durationMinutes +
              " phút" +
              (openTime(e) > Date.now() ? " · Mở " + date(openTime(e)) : "") +
              (Number.isFinite(closeTime(e))
                ? " · Hạn " + date(closeTime(e))
                : ""),
          ),
        );
        button.onclick = () => {
          exam = e;
          if (attempt) return receipt(attempt);
          if (blocked(e) || read()?.examId != null) return load();
          begin(e, bank);
        };
        row.append(info, button);
        $("list").append(row);
      }
    } catch {
      screen(null, "Không tải được đề. Kiểm tra kết nối rồi thử lại.");
      $("retry").hidden = false;
      $("retry").onclick = load;
    }
  }
  $("return").onclick = $("refresh").onclick = load;
  function begin(e, bank, current) {
    exam = e;
    questions = e.questionIds.map((id) => bank.find((q) => same(q.id, id)));
    if (questions.some((q) => !q?.prompt || !q.options?.length)) {
      screen(null, "Đề thiếu dữ liệu câu hỏi. Vui lòng liên hệ giảng viên.");
      $("retry").hidden = false;
      $("retry").onclick = load;
      return;
    }
    draft = current || {
      examId: e.id,
      questionIds: e.questionIds,
      deadline: Date.now() + e.durationMinutes * 60000,
      answers: {},
    };
    draft.deadline = Math.min(draft.deadline, closeTime(e));
    persist();
    screen("paper");
    $("title").textContent = e.title;
    $("fields").disabled = $("submit").disabled = false;
    show(0);
    clearInterval(timer);
    timer = setInterval(tick, 250);
    tick();
  }
  const answered = () =>
    questions.filter((q) => draft.answers[q.id] != null).length;
  function progress() {
    $("progress").textContent =
      "Đã trả lời " + answered() + " / " + questions.length + " câu";
    $("bar").max = questions.length;
    $("bar").value = answered();
    $("numbers").replaceChildren(
      ...questions.map((q, i) => {
        const done = draft.answers[q.id] != null;
        const b = node("button", String(i + 1) + (done ? " ✓" : ""));
        b.setAttribute(
          "aria-label",
          "Câu " + (i + 1) + (done ? ", đã trả lời" : ", chưa trả lời"),
        );
        if (done) b.className = "answered";
        if (i === position) b.setAttribute("aria-current", "step");
        b.onclick = () => show(i);
        return b;
      }),
    );
  }
  function show(i) {
    position = i;
    const q = questions[i];
    $("counter").textContent =
      "Câu " + (i + 1) + " / " + questions.length + " · Chọn một đáp án";
    $("prompt").textContent = q.prompt;
    $("choices").replaceChildren(
      ...q.options.map((value, j) => {
        const label = node("label", ""),
          input = document.createElement("input");
        label.className = "option";
        input.type = "radio";
        input.name = "answer";
        input.checked = draft.answers[q.id] === j;
        input.onchange = () => {
          if (sending || Date.now() >= draft.deadline) {
            tick();
            return;
          }
          draft.answers[q.id] = j;
          persist();
          progress();
        };
        label.append(input, String.fromCharCode(65 + j) + ". " + value);
        return label;
      }),
    );
    $("back").disabled = i === 0;
    $("next").disabled = i === questions.length - 1;
    progress();
    $("prompt").focus();
  }
  $("back").onclick = () => show(position - 1);
  $("next").onclick = () => show(position + 1);
  function tick() {
    if (!draft || sending) return;
    const seconds = Math.max(
      0,
      Math.ceil((draft.deadline - Date.now()) / 1000),
    );
    $("time").textContent = [Math.floor(seconds / 60), seconds % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
    $("clock").classList.toggle("urgent", seconds <= 60);
    if (!seconds || draft.submittedAt) submit();
  }
  $("submit").onclick = () => {
    $("summary").textContent =
      "Bạn còn " +
      (questions.length - answered()) +
      " câu chưa trả lời. Sau khi nộp, bạn không thể sửa bài.";
    $("confirm").showModal();
  };
  $("cancel").onclick = () => $("confirm").close();
  $("send").onclick = submit;

  // Kiểm tra lại trên API ngay trước khi gửi, kể cả khi phản hồi lần trước bị mất.
  async function submit() {
    if (sending || !draft) return;
    sending = true;
    clearInterval(timer);
    $("confirm").close();
    draft.submittedAt ??= new Date(
      Math.min(Date.now(), draft.deadline),
    ).toISOString();
    persist();
    screen(null, "Đang nộp bài…");
    const write = async () => {
      const prior = findAttempt(await api.get(mine), exam.id);
      if (prior) return prior;
      const latest = (await api.get("exams")).find(
        (e) => same(e.id, exam.id) && belongs(e),
      );
      if (
        !latest ||
        !["published", "open"].includes(latest.status) ||
        openTime(latest) > Date.now()
      )
        return { status: "cancelled" };
      if (String(latest.questionIds) !== String(exam.questionIds))
        return {
          status: "cancelled",
          feedback: "Nội dung đề đã thay đổi. Hãy liên hệ giảng viên.",
        };
      const answers = questions.map((q) => ({
        questionId: q.id,
        optionIndex: draft.answers[q.id] ?? null,
      }));
      return api.post("attempts", {
        studentId: user.id,
        examId: exam.id,
        answers,
        score: null,
        status: "submitted",
        submittedAt: draft.submittedAt,
      });
    };
    try {
      const result = navigator.locks
        ? await navigator.locks.request(key, write)
        : await write();
      receipt(result);
    } catch {
      screen(
        null,
        "Chưa xác nhận được việc nộp bài. Câu trả lời đã khóa. Hãy kiểm tra kết nối và thử lại.",
      );
      $("retry").hidden = false;
      $("retry").onclick = submit;
    } finally {
      sending = false;
    }
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && draft && !$("paper").hidden) tick();
  });
  window.addEventListener("storage", (event) => {
    if (event.key !== key || sending || !draft) return;
    if (!event.newValue) {
      $("confirm").close();
      draft = null;
      load();
      return;
    }
    const current = read();
    if (
      same(current?.examId, exam.id) &&
      current.deadline === draft.deadline &&
      !draft.submittedAt
    ) {
      draft = current;
      show(position);
      tick();
    }
  });
  load();
})();
