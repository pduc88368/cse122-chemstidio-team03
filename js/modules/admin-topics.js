/* ChemStudio – Quản lý chương trình học Admin (TASK-24 – SV3) */
(() => {
  "use strict";

  const THEME_KEY = "chemstudio-theme";
  const CHAPTER_STATUS_LABELS = {
    active: "Đang mở",
    archived: "Đã hủy / Lưu trữ"
  };
  const LESSON_STATUS_LABELS = {
    published: "Đã xuất bản",
    draft: "Bản nháp",
    closed: "Đã đóng"
  };
  const LESSON_STATUS_BADGE = {
    published: "badge-success",
    draft: "badge-warning",
    closed: "badge-muted"
  };

  const state = {
    courses: [],
    chapters: [],
    lessons: [],
    loading: false,
    error: null,
    search: "",
    courseFilter: "all",
    statusFilter: "all",
    expanded: new Set(),
    editingId: null,
    saving: false,
    reordering: false,
    dragChapterId: null,
    dragLesson: null,
    confirmAction: null
  };

  const $ = (sel) => document.querySelector(sel);

  function notify(message, kind = "info") {
    if (window.ChemLayout?.toast) {
      window.ChemLayout.toast(message, kind);
    }
  }

  function normalizeText(value) {
    return String(value ?? "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .toLowerCase()
      .trim();
  }

  function chapterStatus(chapter) {
    return chapter.status === "archived" || chapter.status === "cancelled" ? "archived" : "active";
  }

  function courseTitle(courseId) {
    const found = state.courses.find((c) => Number(c.id) === Number(courseId));
    return found ? found.title : `Khóa #${courseId}`;
  }

  function getChaptersForCourse(courseId) {
    return state.chapters
      .filter((ch) => Number(ch.courseId) === Number(courseId))
      .sort((a, b) => (Number(a.order) || 9999) - (Number(b.order) || 9999) || Number(a.id) - Number(b.id));
  }

  function getLessonsForChapter(chapterId) {
    return state.lessons
      .filter((ls) => Number(ls.chapterId) === Number(chapterId))
      .sort((a, b) => (Number(a.order) || 9999) - (Number(b.order) || 9999) || Number(a.id) - Number(b.id));
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (_) {}
    const btn = $("#theme-toggle");
    if (btn) {
      btn.setAttribute("aria-pressed", String(next === "dark"));
      btn.textContent = next === "dark" ? "Chế độ sáng" : "Chế độ tối";
    }
  }

  function populateCourseSelects() {
    const filter = $("#course-filter");
    const prevFilter = filter.value || "all";
    filter.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = "Tất cả khóa học";
    filter.append(allOpt);

    const formSelect = $("#chapter-course");
    const prevForm = formSelect.value;
    formSelect.innerHTML = "";

    state.courses.forEach((course) => {
      const opt1 = document.createElement("option");
      opt1.value = String(course.id);
      opt1.textContent = course.title;
      filter.append(opt1);

      const opt2 = document.createElement("option");
      opt2.value = String(course.id);
      opt2.textContent = course.title;
      formSelect.append(opt2);
    });

    filter.value = [...filter.options].some((o) => o.value === prevFilter) ? prevFilter : "all";
    state.courseFilter = filter.value;
    if ([...formSelect.options].some((o) => o.value === prevForm)) {
      formSelect.value = prevForm;
    }
  }

  function getFilteredChapters() {
    const q = normalizeText(state.search);
    return state.chapters
      .filter((ch) => {
        if (state.courseFilter !== "all" && Number(ch.courseId) !== Number(state.courseFilter)) return false;
        const st = chapterStatus(ch);
        if (state.statusFilter !== "all" && st !== state.statusFilter) return false;
        if (q) {
          const chLessons = getLessonsForChapter(ch.id);
          const hay = normalizeText(
            `${ch.title} ${ch.description || ""} ${courseTitle(ch.courseId)} ${chLessons.map((l) => l.title).join(" ")}`
          );
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (Number(a.courseId) !== Number(b.courseId)) return Number(a.courseId) - Number(b.courseId);
        return (Number(a.order) || 9999) - (Number(b.order) || 9999) || Number(a.id) - Number(b.id);
      });
  }

  function renderKpis() {
    const strip = $("#kpi-strip");
    const activeCount = state.chapters.filter((ch) => chapterStatus(ch) === "active").length;
    const archivedCount = state.chapters.length - activeCount;

    strip.innerHTML = "";
    const items = [
      { type: "static", label: "Khóa học", value: state.courses.length },
      { type: "filter", key: "all", label: "Tổng chương", value: state.chapters.length },
      { type: "filter", key: "active", label: "Chương đang mở", value: activeCount },
      { type: "filter", key: "archived", label: "Đã hủy / Lưu trữ", value: archivedCount },
      { type: "static", label: "Tổng bài giảng", value: state.lessons.length }
    ];

    items.forEach((item) => {
      const el = document.createElement(item.type === "filter" ? "button" : "div");
      el.className = "at-kpi";
      if (item.type === "filter") {
        el.type = "button";
        el.setAttribute("aria-pressed", String(state.statusFilter === item.key));
        el.addEventListener("click", () => {
          state.statusFilter = item.key;
          $("#status-filter").value = item.key;
          render();
        });
      }
      const lbl = document.createElement("span");
      lbl.className = "at-kpi-label";
      lbl.textContent = item.label;
      const val = document.createElement("span");
      val.className = "at-kpi-value";
      val.textContent = String(item.value);
      el.append(lbl, val);
      strip.append(el);
    });
  }

  function makeBtn(label, className, onClick, ariaLabel, disabled = false) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm " + className;
    btn.textContent = label;
    btn.disabled = disabled;
    if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
    btn.addEventListener("click", onClick);
    return btn;
  }

  async function persistOrder(endpoint, items) {
    const updates = [];
    for (let i = 0; i < items.length; i += 1) {
      const desired = i + 1;
      if (Number(items[i].order) !== desired) {
        updates.push({ item: items[i], prevOrder: items[i].order, nextOrder: desired });
      }
    }
    if (!updates.length) return;

    state.reordering = true;
    updates.forEach(({ item, nextOrder }) => {
      item.order = nextOrder;
    });
    render();

    try {
      await Promise.all(
        updates.map(({ item, nextOrder }) => window.api.patch(`${endpoint}/${item.id}`, { order: nextOrder }))
      );
      notify("Đã lưu thứ tự mới.", "success");
    } catch (error) {
      updates.forEach(({ item, prevOrder }) => {
        item.order = prevOrder;
      });
      render();
      notify(error.status ? error.message : "Không lưu được thứ tự mới. Đã hoàn tác.", "error");
    } finally {
      state.reordering = false;
    }
  }

  async function moveChapter(chapterId, direction) {
    if (state.reordering) return;
    const target = state.chapters.find((c) => Number(c.id) === Number(chapterId));
    if (!target) return;
    const siblings = getChaptersForCourse(target.courseId);
    const idx = siblings.findIndex((c) => Number(c.id) === Number(chapterId));
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= siblings.length) return;
    [siblings[idx], siblings[swapIdx]] = [siblings[swapIdx], siblings[idx]];
    await persistOrder("chapters", siblings);
  }

  async function reorderChapterByDrop(sourceId, targetId) {
    if (state.reordering || Number(sourceId) === Number(targetId)) return;
    const source = state.chapters.find((c) => Number(c.id) === Number(sourceId));
    const target = state.chapters.find((c) => Number(c.id) === Number(targetId));
    if (!source || !target || Number(source.courseId) !== Number(target.courseId)) return;

    const siblings = getChaptersForCourse(source.courseId);
    const fromIdx = siblings.findIndex((c) => Number(c.id) === Number(sourceId));
    const toIdx = siblings.findIndex((c) => Number(c.id) === Number(targetId));
    if (fromIdx < 0 || toIdx < 0) return;

    const [moved] = siblings.splice(fromIdx, 1);
    siblings.splice(toIdx, 0, moved);
    await persistOrder("chapters", siblings);
  }

  async function moveLesson(chapterId, lessonId, direction) {
    if (state.reordering) return;
    const lessons = getLessonsForChapter(chapterId);
    const idx = lessons.findIndex((l) => Number(l.id) === Number(lessonId));
    const swapIdx = idx + direction;
    if (idx < 0 || swapIdx < 0 || swapIdx >= lessons.length) return;
    [lessons[idx], lessons[swapIdx]] = [lessons[swapIdx], lessons[idx]];
    await persistOrder("lessons", lessons);
  }

  async function reorderLessonByDrop(chapterId, sourceId, targetId) {
    if (state.reordering || Number(sourceId) === Number(targetId)) return;
    const lessons = getLessonsForChapter(chapterId);
    const fromIdx = lessons.findIndex((l) => Number(l.id) === Number(sourceId));
    const toIdx = lessons.findIndex((l) => Number(l.id) === Number(targetId));
    if (fromIdx < 0 || toIdx < 0) return;

    const [moved] = lessons.splice(fromIdx, 1);
    lessons.splice(toIdx, 0, moved);
    await persistOrder("lessons", lessons);
  }

  function renderChapters(list) {
    const container = $("#topics-list");
    container.innerHTML = "";
    const canReorderChapter = !state.search.trim() && state.statusFilter === "all" && state.courseFilter !== "all";

    list.forEach((chapter) => {
      const st = chapterStatus(chapter);
      const siblings = getChaptersForCourse(chapter.courseId);
      const siblingIdx = siblings.findIndex((c) => Number(c.id) === Number(chapter.id));
      const lessons = getLessonsForChapter(chapter.id);
      const isExpanded = state.expanded.has(chapter.id);

      const card = document.createElement("article");
      card.className = "at-chapter" + (st === "archived" ? " is-archived" : "");
      card.dataset.chapterId = String(chapter.id);

      if (canReorderChapter) {
        card.draggable = true;
        card.addEventListener("dragstart", (e) => {
          if (e.target.closest(".at-lesson")) return;
          state.dragChapterId = chapter.id;
          card.classList.add("is-dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", "chapter:" + chapter.id);
        });
        card.addEventListener("dragend", () => {
          state.dragChapterId = null;
          card.classList.remove("is-dragging");
          container.querySelectorAll(".is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
        });
        card.addEventListener("dragover", (e) => {
          if (state.dragChapterId === null || state.dragChapterId === chapter.id) return;
          e.preventDefault();
          card.classList.add("is-drag-over");
        });
        card.addEventListener("dragleave", () => card.classList.remove("is-drag-over"));
        card.addEventListener("drop", (e) => {
          if (state.dragChapterId === null) return;
          e.preventDefault();
          card.classList.remove("is-drag-over");
          const src = state.dragChapterId;
          state.dragChapterId = null;
          reorderChapterByDrop(src, chapter.id);
        });
      }

      const head = document.createElement("div");
      head.className = "at-chapter-head";

      const lead = document.createElement("div");
      lead.className = "at-chapter-lead";

      if (canReorderChapter) {
        const handle = document.createElement("span");
        handle.className = "at-drag-handle";
        handle.textContent = "⋮⋮";
        handle.title = "Kéo để sắp xếp thứ tự chương";
        handle.setAttribute("aria-hidden", "true");
        lead.append(handle);
      }

      const orderBadge = document.createElement("span");
      orderBadge.className = "at-order-badge";
      orderBadge.textContent = String(Number(chapter.order) || siblingIdx + 1);
      orderBadge.setAttribute("aria-label", `Thứ tự ${Number(chapter.order) || siblingIdx + 1}`);

      const info = document.createElement("div");
      info.className = "at-chapter-info";

      const title = document.createElement("h3");
      title.className = "at-chapter-title";
      title.textContent = chapter.title;

      const meta = document.createElement("div");
      meta.className = "at-chapter-meta";
      const courseSpan = document.createElement("span");
      courseSpan.textContent = courseTitle(chapter.courseId);
      const sep1 = document.createElement("span");
      sep1.textContent = "·";
      const lessonSpan = document.createElement("span");
      lessonSpan.textContent = `${lessons.length} bài giảng`;
      const statusBadge = document.createElement("span");
      statusBadge.className = "badge " + (st === "active" ? "badge-success" : "badge-muted");
      statusBadge.textContent = CHAPTER_STATUS_LABELS[st];
      meta.append(courseSpan, sep1, lessonSpan, statusBadge);
      info.append(title, meta);

      if (chapter.description) {
        const desc = document.createElement("p");
        desc.className = "at-chapter-desc";
        desc.textContent = chapter.description;
        info.append(desc);
      }

      lead.append(orderBadge, info);

      const actions = document.createElement("div");
      actions.className = "at-actions";

      const toggleBtn = makeBtn(
        isExpanded ? `Ẩn bài giảng (${lessons.length})` : `Bài giảng (${lessons.length})`,
        "btn-secondary",
        () => {
          if (state.expanded.has(chapter.id)) state.expanded.delete(chapter.id);
          else state.expanded.add(chapter.id);
          render();
        },
        `${isExpanded ? "Ẩn" : "Hiện"} danh sách bài giảng của chương ${chapter.title}`
      );
      toggleBtn.setAttribute("aria-expanded", String(isExpanded));
      toggleBtn.setAttribute("aria-controls", `lessons-${chapter.id}`);
      actions.append(toggleBtn);

      if (canReorderChapter) {
        actions.append(
          makeBtn("↑", "btn-secondary", () => moveChapter(chapter.id, -1), `Đưa chương ${chapter.title} lên trên`, siblingIdx <= 0),
          makeBtn("↓", "btn-secondary", () => moveChapter(chapter.id, 1), `Đưa chương ${chapter.title} xuống dưới`, siblingIdx >= siblings.length - 1)
        );
      }

      actions.append(
        makeBtn("Sửa", "btn-secondary", () => openChapterModal(chapter), `Sửa chương ${chapter.title}`)
      );

      if (st === "active") {
        actions.append(
          makeBtn(
            "Hủy / Lưu trữ",
            "btn-warning",
            () => confirmChapterStatus(chapter, "archived"),
            `Hủy hoặc lưu trữ chương ${chapter.title}`
          )
        );
      } else {
        actions.append(
          makeBtn(
            "Khôi phục",
            "btn-success",
            () => confirmChapterStatus(chapter, "active"),
            `Khôi phục chương ${chapter.title}`
          )
        );
        if (lessons.length === 0) {
          actions.append(
            makeBtn(
              "Xóa",
              "btn-danger",
              () => confirmDeleteChapter(chapter),
              `Xóa vĩnh viễn chương ${chapter.title}`
            )
          );
        }
      }

      head.append(lead, actions);
      card.append(head);

      // Lessons panel
      const panel = document.createElement("div");
      panel.className = "at-lessons-panel";
      panel.id = `lessons-${chapter.id}`;
      panel.hidden = !isExpanded;

      const lHead = document.createElement("p");
      lHead.className = "at-lessons-heading";
      lHead.textContent = "Thứ tự bài giảng trong chương (kéo thả hoặc bấm ↑/↓)";
      panel.append(lHead);

      if (!lessons.length) {
        const emptyL = document.createElement("p");
        emptyL.className = "at-no-lessons";
        emptyL.textContent = "Chương này chưa có bài giảng nào. Giảng viên có thể tạo bài mới tại S09.";
        panel.append(emptyL);
      } else {
        const ul = document.createElement("ul");
        ul.className = "at-lesson-list";

        lessons.forEach((lesson, idx) => {
          const li = document.createElement("li");
          li.className = "at-lesson";
          li.draggable = true;
          li.dataset.lessonId = String(lesson.id);

          li.addEventListener("dragstart", (e) => {
            e.stopPropagation();
            state.dragLesson = { chapterId: chapter.id, lessonId: lesson.id };
            li.classList.add("is-dragging");
            e.dataTransfer.effectAllowed = "move";
            e.dataTransfer.setData("text/plain", `lesson:${chapter.id}:${lesson.id}`);
          });
          li.addEventListener("dragend", () => {
            state.dragLesson = null;
            li.classList.remove("is-dragging");
            ul.querySelectorAll(".is-drag-over").forEach((el) => el.classList.remove("is-drag-over"));
          });
          li.addEventListener("dragover", (e) => {
            if (!state.dragLesson || Number(state.dragLesson.chapterId) !== Number(chapter.id) || Number(state.dragLesson.lessonId) === Number(lesson.id)) return;
            e.preventDefault();
            e.stopPropagation();
            li.classList.add("is-drag-over");
          });
          li.addEventListener("dragleave", () => li.classList.remove("is-drag-over"));
          li.addEventListener("drop", (e) => {
            if (!state.dragLesson || Number(state.dragLesson.chapterId) !== Number(chapter.id)) return;
            e.preventDefault();
            e.stopPropagation();
            li.classList.remove("is-drag-over");
            const src = state.dragLesson.lessonId;
            state.dragLesson = null;
            reorderLessonByDrop(chapter.id, src, lesson.id);
          });

          const lLead = document.createElement("div");
          lLead.className = "at-lesson-lead";
          const lHandle = document.createElement("span");
          lHandle.className = "at-drag-handle";
          lHandle.textContent = "⋮⋮";
          lHandle.setAttribute("aria-hidden", "true");
          const lNum = document.createElement("span");
          lNum.className = "at-order-badge";
          lNum.textContent = String(idx + 1);
          const lTitle = document.createElement("span");
          lTitle.className = "at-lesson-title";
          lTitle.textContent = lesson.title;
          const lBadge = document.createElement("span");
          lBadge.className = "badge " + (LESSON_STATUS_BADGE[lesson.status] || "badge-muted");
          lBadge.textContent = LESSON_STATUS_LABELS[lesson.status] || lesson.status || "Bản nháp";
          lLead.append(lHandle, lNum, lTitle, lBadge);

          const lActions = document.createElement("div");
          lActions.className = "at-actions";
          lActions.append(
            makeBtn("↑", "btn-secondary", () => moveLesson(chapter.id, lesson.id, -1), `Đưa bài ${lesson.title} lên trên`, idx <= 0),
            makeBtn("↓", "btn-secondary", () => moveLesson(chapter.id, lesson.id, 1), `Đưa bài ${lesson.title} xuống dưới`, idx >= lessons.length - 1)
          );

          li.append(lLead, lActions);
          ul.append(li);
        });

        panel.append(ul);
      }

      card.append(panel);
      container.append(card);
    });
  }

  function render() {
    renderKpis();

    const loadingEl = $("#state-loading");
    const errorEl = $("#state-error");
    const emptyEl = $("#state-empty");
    const listEl = $("#topics-list");
    const summaryEl = $("#result-summary");

    loadingEl.hidden = !state.loading;
    errorEl.hidden = !state.error || state.loading;

    if (state.loading) {
      emptyEl.hidden = true;
      listEl.hidden = true;
      summaryEl.textContent = "Đang tải dữ liệu…";
      return;
    }

    if (state.error) {
      emptyEl.hidden = true;
      listEl.hidden = true;
      $("#error-detail").textContent = state.error.status
        ? state.error.message
        : "Không kết nối được JSON Server. Hãy chạy npm run api (cổng 3000) rồi thử lại.";
      summaryEl.textContent = "Đã xảy ra lỗi khi tải chương trình học.";
      return;
    }

    const filtered = getFilteredChapters();
    const hasFilter = Boolean(state.search.trim()) || state.courseFilter !== "all" || state.statusFilter !== "all";
    summaryEl.textContent = `Hiển thị ${filtered.length} / ${state.chapters.length} chương (${state.lessons.length} bài giảng).`;

    if (!filtered.length) {
      listEl.hidden = true;
      emptyEl.hidden = false;
      $("#empty-title").textContent = hasFilter ? "Không có chương nào khớp bộ lọc." : "Chưa có chương nào trong hệ thống.";
      $("#empty-detail").textContent = hasFilter
        ? "Thử đổi từ khóa tìm kiếm hoặc bấm Xóa bộ lọc."
        : "Bấm Thêm chương để tạo chương học đầu tiên.";
      $("#btn-empty-clear").hidden = !hasFilter;
      return;
    }

    emptyEl.hidden = true;
    listEl.hidden = false;
    renderChapters(filtered);
  }

  async function loadAll() {
    state.loading = true;
    state.error = null;
    render();
    try {
      const [courses, chapters, lessons] = await Promise.all([
        window.api.get("courses"),
        window.api.get("chapters"),
        window.api.get("lessons")
      ]);
      state.courses = Array.isArray(courses) ? courses : [];
      state.chapters = Array.isArray(chapters) ? chapters : [];
      state.lessons = Array.isArray(lessons) ? lessons : [];
      populateCourseSelects();
      if (!state.expanded.size && state.chapters.length) {
        state.expanded.add(state.chapters[0].id);
      }
    } catch (error) {
      state.error = error;
    } finally {
      state.loading = false;
      render();
    }
  }

  function openConfirm({ title, message, note = "", confirmLabel = "Xác nhận", confirmClass = "btn", onConfirm }) {
    $("#confirm-title").textContent = title;
    $("#confirm-message").textContent = message;
    const noteEl = $("#confirm-note");
    noteEl.textContent = note;
    noteEl.hidden = !note;
    const okBtn = $("#btn-confirm-ok");
    okBtn.textContent = confirmLabel;
    okBtn.className = "btn " + confirmClass;
    state.confirmAction = onConfirm;
    $("#confirm-modal").showModal();
  }

  function confirmChapterStatus(chapter, nextStatus) {
    const isArchive = nextStatus === "archived";
    openConfirm({
      title: isArchive ? "Hủy / Lưu trữ chương học" : "Khôi phục chương học",
      message: isArchive
        ? `Chuyển chương "${chapter.title}" sang trạng thái Đã hủy / Lưu trữ?`
        : `Mở lại chương "${chapter.title}"?`,
      note: isArchive ? "Toàn bộ bài giảng bên trong vẫn được giữ nguyên (không xóa cứng)." : "",
      confirmLabel: isArchive ? "Lưu trữ" : "Khôi phục",
      confirmClass: isArchive ? "btn-warning" : "btn-success",
      onConfirm: async () => {
        try {
          const updated = await window.api.patch("chapters/" + chapter.id, { status: nextStatus });
          const idx = state.chapters.findIndex((c) => Number(c.id) === Number(chapter.id));
          if (idx >= 0) state.chapters[idx] = updated || { ...state.chapters[idx], status: nextStatus };
          render();
          notify(
            isArchive ? `Đã lưu trữ chương "${chapter.title}".` : `Đã khôi phục chương "${chapter.title}".`,
            "success"
          );
        } catch (error) {
          notify(error.status ? error.message : "Không cập nhật được trạng thái chương.", "error");
        }
      }
    });
  }

  function confirmDeleteChapter(chapter) {
    openConfirm({
      title: "Xóa vĩnh viễn chương học",
      message: `Xóa hẳn chương "${chapter.title}" khỏi db.json?`,
      note: "Thao tác không thể hoàn tác. Chỉ áp dụng cho chương đã lưu trữ và không có bài giảng.",
      confirmLabel: "Xóa vĩnh viễn",
      confirmClass: "btn-danger",
      onConfirm: async () => {
        try {
          await window.api.delete("chapters/" + chapter.id);
          state.chapters = state.chapters.filter((c) => Number(c.id) !== Number(chapter.id));
          state.expanded.delete(chapter.id);
          render();
          notify(`Đã xóa chương "${chapter.title}".`, "success");
        } catch (error) {
          notify(error.status ? error.message : "Không xóa được chương.", "error");
        }
      }
    });
  }

  function clearFormErrors() {
    $("#form-error").hidden = true;
    $("#form-error").textContent = "";
    ["course", "title", "order", "status", "desc"].forEach((k) => {
      const err = $("#err-" + k);
      if (err) err.textContent = "";
    });
    ["chapter-course", "chapter-title", "chapter-order", "chapter-status", "chapter-desc"].forEach((id) => {
      const el = $("#" + id);
      if (el) el.removeAttribute("aria-invalid");
    });
  }

  function setFieldError(inputId, errId, msg) {
    $("#" + inputId).setAttribute("aria-invalid", "true");
    $("#" + errId).textContent = msg;
  }

  function openChapterModal(chapter = null) {
    clearFormErrors();
    if (!state.courses.length) {
      notify("Chưa có khóa học nào trong db.json để gán chương.", "error");
      return;
    }
    const isEdit = Boolean(chapter);
    state.editingId = isEdit ? chapter.id : null;

    $("#chapter-modal-title").textContent = isEdit ? `Chỉnh sửa chương #${chapter.id}` : "Thêm chương mới";
    const defaultCourseId = isEdit
      ? String(chapter.courseId)
      : (state.courseFilter !== "all" ? state.courseFilter : String(state.courses[0].id));
    $("#chapter-course").value = defaultCourseId;
    $("#chapter-title").value = isEdit ? (chapter.title || "") : "";
    const nextOrder = getChaptersForCourse(defaultCourseId).length + 1;
    $("#chapter-order").value = String(isEdit ? (Number(chapter.order) || 1) : nextOrder);
    $("#chapter-status").value = isEdit ? chapterStatus(chapter) : "active";
    $("#chapter-desc").value = isEdit ? (chapter.description || "") : "";
    $("#btn-save-chapter").textContent = isEdit ? "Cập nhật chương" : "Tạo chương";

    $("#chapter-modal").showModal();
    $("#chapter-title").focus();
  }

  function validateForm() {
    clearFormErrors();
    const courseId = Number($("#chapter-course").value);
    const title = $("#chapter-title").value.trim();
    const orderRaw = $("#chapter-order").value.trim();
    const order = Number(orderRaw);
    const status = $("#chapter-status").value;
    const description = $("#chapter-desc").value.trim();

    let firstInvalid = null;
    const fail = (inputId, errId, msg) => {
      setFieldError(inputId, errId, msg);
      if (!firstInvalid) firstInvalid = $("#" + inputId);
    };

    if (!courseId || !state.courses.some((c) => Number(c.id) === courseId)) {
      fail("chapter-course", "err-course", "Vui lòng chọn khóa học hợp lệ.");
    }
    if (title.length < 2) {
      fail("chapter-title", "err-title", "Tên chương tối thiểu 2 ký tự.");
    } else {
      const normalized = normalizeText(title);
      const duplicate = state.chapters.some(
        (ch) => Number(ch.courseId) === courseId && normalizeText(ch.title) === normalized && ch.id !== state.editingId
      );
      if (duplicate) {
        fail("chapter-title", "err-title", "Tên chương này đã tồn tại trong khóa học đã chọn.");
      }
    }
    if (!orderRaw || !Number.isInteger(order) || order < 1) {
      fail("chapter-order", "err-order", "Thứ tự phải là số nguyên từ 1 trở lên.");
    }
    if (!Object.hasOwn(CHAPTER_STATUS_LABELS, status)) {
      fail("chapter-status", "err-status", "Trạng thái không hợp lệ.");
    }
    if (description.length > 300) {
      fail("chapter-desc", "err-desc", "Mô tả tối đa 300 ký tự.");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    const payload = { courseId, title, order, status };
    if (description) payload.description = description;
    else if (state.editingId !== null) payload.description = "";
    return payload;
  }

  async function handleFormSubmit(e) {
    e.preventDefault();
    if (state.saving) return;
    const payload = validateForm();
    if (!payload) return;

    const isEdit = state.editingId !== null;
    const saveBtn = $("#btn-save-chapter");
    const formError = $("#form-error");
    state.saving = true;
    saveBtn.disabled = true;
    saveBtn.textContent = "Đang lưu…";

    try {
      if (isEdit) {
        const updated = await window.api.patch("chapters/" + state.editingId, payload);
        const idx = state.chapters.findIndex((c) => Number(c.id) === Number(state.editingId));
        if (idx >= 0) state.chapters[idx] = updated || { ...state.chapters[idx], ...payload };
        notify(`Đã cập nhật chương "${payload.title}".`, "success");
      } else {
        const created = await window.api.post("chapters", payload);
        state.chapters.push(created);
        state.expanded.add(created.id);
        notify(`Đã tạo chương "${payload.title}".`, "success");
      }
      $("#chapter-modal").close();
      render();
    } catch (error) {
      formError.textContent = error.status
        ? error.message
        : "Không thể lưu chương. Hãy kiểm tra JSON Server rồi thử lại.";
      formError.hidden = false;
    } finally {
      state.saving = false;
      saveBtn.disabled = false;
      saveBtn.textContent = isEdit ? "Cập nhật chương" : "Tạo chương";
    }
  }

  function clearFilters() {
    state.search = "";
    state.courseFilter = "all";
    state.statusFilter = "all";
    $("#search-input").value = "";
    $("#course-filter").value = "all";
    $("#status-filter").value = "all";
    render();
  }

  function bindDialogClose(dialog) {
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) {
        if (dialog.id === "confirm-modal") state.confirmAction = null;
        dialog.close();
      }
    });
    dialog.addEventListener("cancel", () => {
      if (dialog.id === "confirm-modal") state.confirmAction = null;
    });
  }

  function init() {
    if (window.ChemLayout?.mount) {
      window.ChemLayout.mount({
        role: "admin",
        page: "admin-topics",
        onLogout: () => {
          location.href = "login.html";
        }
      });
    }

    let savedTheme = "light";
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || "light";
    } catch (_) {}
    applyTheme(savedTheme);

    $("#theme-toggle").addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    $("#search-input").addEventListener("input", (e) => {
      state.search = e.target.value;
      render();
    });
    $("#course-filter").addEventListener("change", (e) => {
      state.courseFilter = e.target.value;
      render();
    });
    $("#status-filter").addEventListener("change", (e) => {
      state.statusFilter = e.target.value;
      render();
    });

    $("#btn-clear-filters").addEventListener("click", clearFilters);
    $("#btn-empty-clear").addEventListener("click", clearFilters);
    $("#btn-refresh").addEventListener("click", loadAll);
    $("#btn-retry").addEventListener("click", loadAll);
    $("#btn-add-chapter").addEventListener("click", () => openChapterModal(null));
    $("#btn-empty-add").addEventListener("click", () => openChapterModal(null));
    $("#chapter-form").addEventListener("submit", handleFormSubmit);

    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.dataset.closeDialog === "confirm-modal") state.confirmAction = null;
        const dialog = document.getElementById(btn.dataset.closeDialog);
        if (dialog) dialog.close();
      });
    });

    $("#btn-confirm-ok").addEventListener("click", async () => {
      const fn = state.confirmAction;
      state.confirmAction = null;
      $("#confirm-modal").close();
      if (typeof fn === "function") await fn();
    });

    bindDialogClose($("#chapter-modal"));
    bindDialogClose($("#confirm-modal"));

    loadAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
