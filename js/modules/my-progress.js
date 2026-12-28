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
  const text = (id, value) => {
    $(id).textContent = value;
  };
  const node = (tag, value = "") => {
    const n = document.createElement(tag);
    n.textContent = value;
    return n;
  };
  const byId = (items) => new Map(items.map((x) => [String(x.id), x]));
  const mine = (items) =>
    items.filter((x) => String(x.studentId) === String(user.id));
  const fmt = (n) => n.toLocaleString("vi-VN", { maximumFractionDigits: 2 });
  const ratio = (count, total) =>
    total ? Math.round((count * 100) / total) + "%" : "—";
  const labels = {
    graded: "Đã chấm",
    submitted: "Chờ chấm",
    cancelled: "Đã hủy",
  };
  const validScore = (a) =>
    a.status === "graded" &&
    Number.isFinite(a.score) &&
    a.score >= 0 &&
    a.score <= 10;
  const params = new URLSearchParams(location.search);
  let courses,
    chapters,
    records,
    filtered = [],
    firstLoad = true;
  function prepare([
    catalog,
    units,
    lessons,
    enrollments,
    history,
    attempts,
    exams,
    assignments,
  ]) {
    const enrolled = new Set(mine(enrollments).map((e) => String(e.courseId)));
    const done = new Set(
      mine(history)
        .filter((h) => h.completedAt)
        .map((h) => String(h.lessonId)),
    );
    const published = [
      ...byId(lessons.filter((l) => l.status === "published")).values(),
    ];
    const courseMap = byId(catalog),
      chapterMap = byId(units),
      tests = byId(exams),
      tasks = byId(assignments);
    records = mine(attempts)
      .filter((a) => Object.hasOwn(labels, a.status))
      .map((a) => {
        const test = a.examId != null;
        const item = test
          ? tests.get(String(a.examId))
          : tasks.get(String(a.assignmentId));
        const chapter = chapterMap.get(String(item?.chapterId));
        return {
          ...a,
          title:
            item?.title ||
            (test ? "Đề kiểm tra" : "Bài tập") + " không còn trong danh sách",
          chapter: chapter?.title || "Chưa xác định chương",
          unit: chapter ? String(chapter.id) : "unknown",
          type: test ? "Kiểm tra" : "Bài tập",
        };
      })
      .sort(
        (a, b) =>
          (Date.parse(b.submittedAt) || 0) - (Date.parse(a.submittedAt) || 0),
      );
    const used = new Set(records.map((a) => a.unit));
    chapters = [...chapterMap.values()]
      .filter((c) => enrolled.has(String(c.courseId)) || used.has(String(c.id)))
      .sort((a, b) => a.order - b.order);
    courses = [...enrolled].map((id) => {
      const course = courseMap.get(id);
      const groups = chapters
        .filter((c) => String(c.courseId) === id)
        .map((c) => {
          const items = published.filter(
            (l) => String(l.chapterId) === String(c.id),
          );
          return {
            ...c,
            items,
            completed: items.filter((l) => done.has(String(l.id))).length,
            next: items.find((l) => !done.has(String(l.id))),
          };
        });
      return {
        id,
        title: course?.title || "Khóa học " + id,
        groups,
        available: course?.status === "published",
      };
    });
    const selected = firstLoad ? params.get("chapterId") : $("chapter").value;
    firstLoad = false;
    $("chapter").replaceChildren(
      new Option("Tất cả chương", ""),
      ...chapters.map(
        (c) =>
          new Option(
            [courseMap.get(String(c.courseId))?.title, c.title]
              .filter(Boolean)
              .join(" · "),
            String(c.id),
          ),
      ),
    );
    if (used.has("unknown"))
      $("chapter").add(new Option("Chưa xác định chương", "unknown"));
    if (selected && [...$("chapter").options].some((o) => o.value === selected))
      $("chapter").value = selected;
  }
  function renderProgress(id) {
    let total = 0,
      count = 0,
      target = null;
    const root = $("courses");
    root.replaceChildren();
    for (const course of courses) {
      const units = course.groups.filter((c) => !id || String(c.id) === id);
      if (id && !units.length) continue;
      const box = node("article"),
        head = node("div");
      head.className = "line";
      const size = units.reduce((sum, c) => sum + c.items.length, 0),
        completed = units.reduce((sum, c) => sum + c.completed, 0);
      total += size;
      count += completed;
      head.append(
        node("h3", course.title),
        node(
          "small",
          size
            ? completed + " / " + size + " bài · " + ratio(completed, size)
            : "Chưa có bài giảng",
        ),
      );
      box.append(head);
      for (const c of units) {
        const row = node("div"),
          bar = node("progress"),
          n = c.items.length;
        row.className = "meter";
        bar.max = n || 1;
        bar.value = c.completed;
        bar.setAttribute("aria-label", c.title);
        if (n && c.completed === n) bar.className = "complete";
        row.append(
          node(
            "span",
            c.title +
              (n ? " · " + c.completed + "/" + n : " · Chưa có bài giảng"),
          ),
          bar,
          node("b", ratio(c.completed, n)),
        );
        box.append(row);
        if (!target && course.available && c.next)
          target = { courseId: course.id, lessonId: c.next.id };
      }
      root.append(box);
    }
    if (!root.childElementCount)
      root.append(
        node(
          "p",
          id
            ? "Chưa có tiến độ học tập cho chương này."
            : "Bạn chưa đăng ký khóa học.",
        ),
      );
    text("percent", ratio(count, total));
    text(
      "completed",
      total ? count + " / " + total + " bài đã học" : "Chưa có bài giảng",
    );
    const query = new URLSearchParams(target || {});
    if (demo) query.set("demo", "student");
    $("continue").href =
      (target ? "lesson-view.html" : "courses.html") +
      (query.size ? "?" + query : "");
    text("continue", target ? "Tiếp tục học →" : "Xem khóa học →");
  }
  function renderHistory() {
    const list = filtered.filter(
      (a) => !$("state").value || a.status === $("state").value,
    );
    text(
      "empty",
      list.length
        ? ""
        : filtered.length
          ? "Không có lượt làm bài phù hợp."
          : "Chưa có lượt làm bài.",
    );
    $("table").hidden = !list.length;
    $("rows").replaceChildren(
      ...list.map((a) => {
        const tr = node("tr"),
          heading = node("th"),
          details = node("details");
        heading.scope = "row";
        details.append(
          node("summary", a.title),
          node("p", a.type + " · " + a.chapter),
        );
        if (Array.isArray(a.answers))
          details.append(
            node(
              "p",
              "Đã trả lời " +
                a.answers.filter((x) => x.optionIndex != null).length +
                " câu.",
            ),
          );
        if (a.feedback) details.append(node("p", "Nhận xét: " + a.feedback));
        heading.append(details);
        const status = node("td", labels[a.status]);
        status.className = a.status;
        const date = Date.parse(a.submittedAt);
        tr.append(
          heading,
          node(
            "td",
            Number.isFinite(date)
              ? new Date(date).toLocaleString("vi-VN", {
                  dateStyle: "short",
                  timeStyle: "short",
                })
              : "—",
          ),
          status,
          node("td", validScore(a) ? fmt(a.score) + "/10" : "—"),
        );
        return tr;
      }),
    );
  }
  function render() {
    const id = $("chapter").value;
    filtered = records.filter((a) => !id || a.unit === id);
    const scores = filtered.filter(validScore);
    text(
      "average",
      scores.length
        ? fmt(scores.reduce((s, a) => s + a.score, 0) / scores.length) + " / 10"
        : "—",
    );
    text("graded", scores.length + " lượt có điểm");
    text("attempts", filtered.length);
    text(
      "pending",
      filtered.filter((a) => a.status === "submitted").length +
        " chờ chấm · " +
        filtered.filter((a) => a.status === "cancelled").length +
        " đã hủy",
    );
    renderProgress(id);
    renderHistory();
  }
  async function load() {
    $("data").hidden = true;
    $("chapter").disabled = $("reload").disabled = true;
    text("status", "Đang tải bảng điểm…");
    const query = "?studentId=" + encodeURIComponent(user.id);
    try {
      const data = await Promise.all(
        [
          "courses",
          "chapters",
          "lessons?status=published",
          "enrollments" + query,
          "lessonProgress" + query,
          "attempts" + query,
          "exams",
          "assignments",
        ].map((k) => api.get(k)),
      );
      if (!data.every(Array.isArray)) throw Error();
      prepare(data);
      render();
      $("data").hidden = false;
      $("chapter").disabled = false;
      text("status", "");
      text("reload", "Tải lại");
    } catch {
      text(
        "status",
        "Không tải được bảng điểm. Hãy kiểm tra kết nối rồi thử lại.",
      );
      text("reload", "Thử lại");
    } finally {
      $("reload").disabled = false;
    }
  }
  $("chapter").onchange = render;
  $("state").onchange = renderHistory;
  $("reload").onclick = load;
  load();
})();
