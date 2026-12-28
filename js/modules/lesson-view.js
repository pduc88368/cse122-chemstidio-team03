(() => {
  const $ = (id) => document.getElementById(id),
    enc = encodeURIComponent;
  const params = new URLSearchParams(location.search);
  const session = window.ChemSession;
  const local = (host) => ["localhost", "127.0.0.1", "[::1]"].includes(host);
  const demo =
    !session &&
    local(location.hostname) &&
    local(
      new URL(window.CHEM_API_URL || location.origin, location.href).hostname,
    ) &&
    params.get("demo") === "student";
  const user =
    session?.user ||
    (demo ? { id: 3, role: "student", status: "active" } : null);
  const same = (a, b) => String(a) === String(b);
  const order = (a, b) => (a.order ?? a.id) - (b.order ?? b.id);
  const text = (id, value) => {
    $(id).textContent = value;
  };
  ChemLayout.mount({
    role: user?.role || "guest",
    onLogout:
      session?.logout ||
      (demo ? () => location.assign("courses.html") : undefined),
  });
  if (demo) {
    $("demo").hidden = false;
    $("catalog").href += "?demo=student";
  }
  $("theme").onclick = () => {
    const dark = document.documentElement.dataset.theme !== "dark";
    document.documentElement.dataset.theme = dark ? "dark" : "light";
    text("theme", dark ? "Chế độ sáng" : "Chế độ tối");
  };
  if (
    !user ||
    user.role !== "student" ||
    user.status !== "active" ||
    user.id == null
  ) {
    text(
      "status",
      user
        ? "Cần tài khoản sinh viên đang hoạt động để học bài."
        : "Hãy đăng nhập bằng tài khoản sinh viên để xem bài.",
    );
    $("login").hidden = !!user;
    $("login").href += "?next=" + enc("lesson-view.html" + location.search);
    return;
  }
  const studentQuery = "?studentId=" + enc(user.id);
  let chapters,
    lessons,
    elements,
    molecules,
    courseLessons = [],
    current,
    view,
    table,
    step = 0,
    saving = false;
  const completed = new Set();
  const finished = (l) => completed.has(String(l.id));
  async function load() {
    $("retry").hidden = true;
    text("status", "Đang tải bài giảng…");
    try {
      const [courses, entries] = await Promise.all([
        api.get("courses?status=published"),
        api.get("enrollments" + studentQuery),
      ]);
      const allowed = courses.filter(
        (c) =>
          c.status === "published" &&
          entries.some(
            (e) => same(e.studentId, user.id) && same(e.courseId, c.id),
          ),
      );
      const cid = params.get("courseId");
      if (
        !allowed.length ||
        (cid !== null && !allowed.some((c) => same(c.id, cid)))
      ) {
        text(
          "status",
          "Bạn chưa đăng ký khóa học này hoặc khóa chưa được công bố. Hãy chọn một khóa trong danh sách.",
        );
        return;
      }
      const data = await Promise.all(
        [
          "chapters",
          "lessons?status=published",
          "molecules",
          "elements",
          "lessonProgress" + studentQuery,
        ].map((path) => api.get(path)),
      );
      if (!data.every(Array.isArray)) throw Error();
      [chapters, lessons, molecules, elements] = data;
      completed.clear();
      data[4]
        .filter((r) => same(r.studentId, user.id) && r.completedAt)
        .forEach((r) => completed.add(String(r.lessonId)));
      $("course").replaceChildren(
        ...allowed.map((c) => new Option(c.title, c.id)),
      );
      if (cid !== null) $("course").value = cid;
      $("workspace").hidden = false;
      showCourse(params.get("lessonId"));
    } catch {
      $("workspace").hidden = true;
      text(
        "status",
        "Không tải được bài học. Kiểm tra kết nối với máy chủ rồi thử lại.",
      );
      $("retry").hidden = false;
    }
  }
  function showCourse(requested) {
    const units = chapters
      .filter((c) => same(c.courseId, $("course").value))
      .sort(order);
    $("outline").replaceChildren();
    courseLessons = [];
    for (const chapter of units) {
      const h = document.createElement("h2");
      h.textContent = chapter.title;
      $("outline").append(h);
      const list = lessons
        .filter(
          (l) => l.status === "published" && same(l.chapterId, chapter.id),
        )
        .sort(order);
      if (!list.length) $("outline").append("Chưa có bài giảng");
      for (const l of list) {
        const button = document.createElement("button");
        button.onclick = () => showLesson(l, true);
        $("outline").append(button);
        courseLessons.push(l);
      }
    }
    const next =
      courseLessons.find((l) => same(l.id, requested)) ||
      courseLessons.find((l) => !finished(l)) ||
      courseLessons[0];
    if (next) showLesson(next, false);
    else {
      view?.destroy();
      view = null;
      current = null;
      $("lesson").hidden = true;
      text("status", "Chưa có bài giảng được công bố.");
      update();
      syncUrl();
    }
  }
  function syncUrl() {
    const url = new URL(location.href);
    url.searchParams.set("courseId", $("course").value);
    if (current) url.searchParams.set("lessonId", current.id);
    else url.searchParams.delete("lessonId");
    history.replaceState(null, "", url);
  }
  function update() {
    const done = courseLessons.filter(finished).length;
    text(
      "count",
      courseLessons.length
        ? done + " / " + courseLessons.length + " bài đã học"
        : "Chưa có bài giảng",
    );
    $("progress").max = courseLessons.length || 1;
    $("progress").value = done;
    $("course").disabled = saving;
    $("outline")
      .querySelectorAll("button")
      .forEach((b, i) => {
        const l = courseLessons[i];
        b.textContent = (finished(l) ? "✓ " : "") + l.title;
        b.disabled = saving;
        if (l === current) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
    if (!current) return;
    $("done").setAttribute("aria-busy", String(saving));
    $("done").disabled = saving || finished(current);
    text(
      "done",
      saving ? "Đang lưu…" : finished(current) ? "✓ Đã học" : "Đánh dấu đã học",
    );
    $("more").hidden = !finished(current);
    $("forward").hidden = courseLessons.at(-1) === current;
    $("forward").disabled = saving;
  }
  function showLesson(l, focus) {
    current = l;
    syncUrl();
    text("status", "");
    text("saved", "");
    $("lesson").hidden = false;
    text("chapter", chapters.find((c) => same(c.id, l.chapterId)).title);
    text("title", l.title);
    text("content", l.content || "Nội dung đang được cập nhật.");
    const m = molecules.find((x) => same(x.id, l.moleculeId));
    view?.destroy();
    view = null;
    $("viewer").replaceChildren();
    text(
      "modelName",
      m ? m.name + " · " + m.formula : "Bài này chưa có mô hình.",
    );
    if (m) view = ChemMolecule.render($("viewer"), m, { elements });
    const symbols = [...new Set((m?.atoms || []).map((a) => a.symbol))];
    if (!table) table = ChemPeriodicTable.render("#table", { elements });
    table.highlight(symbols);
    text(
      "highlight",
      symbols.length
        ? "Nguyên tố trong bài được tô viền · " + symbols.join(", ")
        : "Chọn một nguyên tố để xem thông tin.",
    );
    $("example").selectedIndex = 0;
    step = 0;
    drawStep();
    panel("model");
    update();
    if (focus) $("title").focus();
  }
  function panel(id) {
    if (id !== "model")
      $("viewer")
        .querySelector('[data-act="spin"][aria-pressed="true"]')
        ?.click();
    for (const b of $("tools").children) {
      const show = b.dataset.panel === id;
      b.setAttribute("aria-pressed", String(show));
      $(b.dataset.panel).hidden = !show;
    }
  }
  for (const b of $("tools").children) b.onclick = () => panel(b.dataset.panel);
  async function persist(l) {
    const pairs = await api.get(
      "lessonProgress" + studentQuery + "&lessonId=" + enc(l.id),
    );
    const existing = pairs.find(
      (p) => same(p.studentId, user.id) && same(p.lessonId, l.id),
    );
    if (existing?.completedAt) return;
    const completedAt = new Date().toISOString();
    if (existing)
      await api.patch("lessonProgress/" + enc(existing.id), { completedAt });
    else
      await api.post("lessonProgress", {
        studentId: user.id,
        lessonId: l.id,
        completedAt,
      });
  }
  $("done").onclick = async () => {
    if (saving || !current || finished(current)) return;
    const l = current;
    saving = true;
    update();
    text("saved", "");
    try {
      if (navigator.locks)
        await navigator.locks.request("progress-" + user.id + "-" + l.id, () =>
          persist(l),
        );
      else await persist(l);
      completed.add(String(l.id));
      text(
        "saved",
        courseLessons.every(finished)
          ? "Bạn đã học hết các bài hiện có trong khóa."
          : "Đã lưu tiến độ.",
      );
    } catch {
      text(
        "saved",
        "Chưa lưu được tiến độ. Kiểm tra kết nối và nhấn lại nút Đánh dấu đã học.",
      );
    } finally {
      saving = false;
      update();
    }
  };
  const experiments = [
    {
      equation: "H₃O⁺ + OH⁻ → 2H₂O",
      steps: [
        [
          "Hai ion trong nước",
          "Ion hydronium và ion hydroxide mang điện tích trái dấu.",
          [
            ["H₃O⁺", 115, 105],
            ["OH⁻", 245, 105],
          ],
        ],
        [
          "Chuyển proton",
          "H₃O⁺ nhường một proton cho OH⁻. Mũi tên chỉ hướng chuyển proton.",
          [
            ["H₂O", 110, 105],
            ["H⁺ →", 180, 64],
            ["OH⁻", 250, 105],
          ],
        ],
        [
          "Tạo nước",
          "Hai phân tử nước được tạo thành. Tổng số nguyên tử H, O và tổng điện tích đều được bảo toàn.",
          [
            ["H₂O", 125, 105],
            ["H₂O", 235, 105],
          ],
        ],
      ],
    },
    {
      equation: "H₃O⁺ + HCO₃⁻ → CO₂↑ + 2H₂O",
      steps: [
        [
          "Các ion ban đầu",
          "Ion bicarbonate có thể nhận một proton từ ion hydronium.",
          [
            ["H₃O⁺", 110, 105],
            ["HCO₃⁻", 245, 105],
          ],
        ],
        [
          "Tạo acid carbonic",
          "Sau khi nhận proton, HCO₃⁻ trở thành H₂CO₃. Ion H₃O⁺ trở thành nước.",
          [
            ["H₂O", 110, 105],
            ["H₂CO₃", 245, 105],
          ],
        ],
        [
          "Xuất hiện bọt khí",
          "Acid carbonic phân hủy thành nước và CO₂. Khí carbon dioxide thoát khỏi dung dịch.",
          [
            ["H₂O", 120, 105],
            ["H₂O", 240, 105],
            ["CO₂", 182, 32],
          ],
        ],
      ],
    },
  ];
  function drawStep() {
    const ex = experiments[$("example").selectedIndex];
    const [name, explanation, particles] = ex.steps[step];
    text("step", "Bước " + (step + 1) + " / " + ex.steps.length + " · " + name);
    text("equation", ex.equation);
    text("explain", explanation);
    $("particles").replaceChildren();
    for (const [label, x, y] of particles) {
      const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
      group.setAttribute("transform", "translate(" + x + " " + y + ")");
      const circle = document.createElementNS(group.namespaceURI, "circle");
      circle.setAttribute("r", label.length > 4 ? 34 : 28);
      circle.setAttribute(
        "fill",
        label === "H₃O⁺"
          ? "#b42343"
          : label === "CO₂"
            ? "#475569"
            : label === "H₂O"
              ? "#0369a1"
              : "#6741ad",
      );
      const t = document.createElementNS(group.namespaceURI, "text");
      t.textContent = label;
      t.setAttribute("fill", "white");
      t.setAttribute("text-anchor", "middle");
      t.setAttribute("y", "5");
      group.append(circle, t);
      $("particles").append(group);
    }
    $("prev").disabled = step === 0;
    text("next", step === ex.steps.length - 1 ? "Xem lại" : "Bước tiếp");
  }
  $("prev").onclick = () => {
    step = Math.max(0, step - 1);
    drawStep();
  };
  $("next").onclick = () => {
    step = (step + 1) % experiments[$("example").selectedIndex].steps.length;
    drawStep();
  };
  $("example").onchange = () => {
    step = 0;
    drawStep();
  };
  $("forward").onclick = () =>
    showLesson(courseLessons[courseLessons.indexOf(current) + 1], true);
  $("course").onchange = () => showCourse(null);
  $("retry").onclick = load;
  load();
})();
