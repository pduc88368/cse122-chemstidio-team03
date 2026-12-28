/* ChemStudio – Bảng điều khiển quản trị Admin (TASK-25 – SV3) */
(() => {
  "use strict";

  const THEME_KEY = "chemstudio-theme";
  const DEFAULT_SETTINGS = {
    siteName: "ChemStudio – Nhóm 03",
    defaultSemester: "HK1 2026-2027",
    defaultPassScore: 5,
    defaultExamDuration: 30,
    allowRegistration: true,
    requireApproval: true,
    maintenanceMode: false
  };

  const ATTEMPT_STATUS_LABELS = {
    in_progress: "Đang làm",
    submitted: "Chờ chấm",
    graded: "Đã chấm",
    cancelled: "Đã hủy"
  };

  const ATTEMPT_STATUS_BADGE = {
    in_progress: "badge-primary",
    submitted: "badge-warning",
    graded: "badge-success",
    cancelled: "badge-muted"
  };

  const state = {
    users: [],
    courses: [],
    chapters: [],
    lessons: [],
    molecules: [],
    exams: [],
    attempts: [],
    notifications: [],
    settings: { ...DEFAULT_SETTINGS },
    chartMode: "attempts",
    loading: false,
    error: null,
    savingSettings: false
  };

  const $ = (sel) => document.querySelector(sel);

  function notify(message, kind = "info") {
    if (window.ChemLayout?.toast) {
      window.ChemLayout.toast(message, kind);
    }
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

  function normalizeSettings(raw) {
    const src = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
    return {
      siteName: typeof src.siteName === "string" && src.siteName.trim() ? src.siteName.trim() : DEFAULT_SETTINGS.siteName,
      defaultSemester: typeof src.defaultSemester === "string" ? src.defaultSemester.trim() : DEFAULT_SETTINGS.defaultSemester,
      defaultPassScore: Number.isFinite(Number(src.defaultPassScore)) && src.defaultPassScore !== "" ? Number(src.defaultPassScore) : DEFAULT_SETTINGS.defaultPassScore,
      defaultExamDuration: Number.isFinite(Number(src.defaultExamDuration)) && src.defaultExamDuration !== "" ? Number(src.defaultExamDuration) : DEFAULT_SETTINGS.defaultExamDuration,
      allowRegistration: typeof src.allowRegistration === "boolean" ? src.allowRegistration : DEFAULT_SETTINGS.allowRegistration,
      requireApproval: typeof src.requireApproval === "boolean" ? src.requireApproval : DEFAULT_SETTINGS.requireApproval,
      maintenanceMode: typeof src.maintenanceMode === "boolean" ? src.maintenanceMode : DEFAULT_SETTINGS.maintenanceMode,
      updatedAt: src.updatedAt || null
    };
  }

  function formatDateShort(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit" });
  }

  function formatDateTime(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "—";
    return d.toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  function makeKpi(label, value, sub, linkText, linkHref) {
    const card = document.createElement("article");
    card.className = "ad-kpi";

    const lbl = document.createElement("span");
    lbl.className = "ad-kpi-label";
    lbl.textContent = label;

    const val = document.createElement("span");
    val.className = "ad-kpi-value";
    val.textContent = String(value);

    const subEl = document.createElement("span");
    subEl.className = "ad-kpi-sub";
    subEl.textContent = sub;

    card.append(lbl, val, subEl);

    if (linkText && linkHref) {
      const a = document.createElement("a");
      a.className = "ad-kpi-link";
      a.href = linkHref;
      a.textContent = linkText;
      card.append(a);
    }
    return card;
  }

  function renderKpis() {
    const grid = $("#kpi-grid");
    grid.innerHTML = "";

    const studentCount = state.users.filter((u) => u.role === "student").length;
    const teacherCount = state.users.filter((u) => u.role === "teacher").length;
    const adminCount = state.users.filter((u) => u.role === "admin").length;
    const pendingCount = state.users.filter((u) => u.status === "pending").length;

    const publishedLessons = state.lessons.filter((l) => l.status === "published").length;
    const shapes = new Set(state.molecules.map((m) => m.shape).filter(Boolean));
    const gradedAttempts = state.attempts.filter((a) => a.status === "graded" && Number.isFinite(Number(a.score)));
    const avgScore = gradedAttempts.length
      ? (gradedAttempts.reduce((sum, a) => sum + Number(a.score), 0) / gradedAttempts.length).toFixed(1)
      : "—";

    grid.append(
      makeKpi(
        "Người dùng",
        state.users.length,
        `${studentCount} SV · ${teacherCount} GV · ${adminCount} Admin`,
        pendingCount > 0 ? `${pendingCount} chờ duyệt →` : "Quản lý tài khoản →",
        "admin-users.html"
      ),
      makeKpi(
        "Bài giảng",
        state.lessons.length,
        `${publishedLessons} đã xuất bản · ${state.chapters.length} chương`,
        "Quản lý chương →",
        "admin-topics.html"
      ),
      makeKpi(
        "Mô hình phân tử",
        state.molecules.length,
        `${shapes.size} dạng hình học khác nhau`,
        "Mở thư viện →",
        "molecule-library.html"
      ),
      makeKpi(
        "Đề kiểm tra",
        state.exams.length,
        `${state.attempts.length} lượt làm · TB ${avgScore}/10`,
        `${state.notifications.filter((n) => !n.read).length} thông báo chưa đọc →`,
        "notifications.html"
      )
    );
  }

  function renderRoles() {
    const bars = $("#roles-bars");
    bars.innerHTML = "";
    const total = state.users.length || 1;
    const roles = [
      { key: "student", label: "Sinh viên", cls: "" },
      { key: "teacher", label: "Giảng viên", cls: "is-success" },
      { key: "admin", label: "Quản trị viên", cls: "is-warning" }
    ];

    roles.forEach(({ key, label, cls }) => {
      const count = state.users.filter((u) => u.role === key).length;
      const pct = state.users.length ? Math.round((count / total) * 100) : 0;

      const row = document.createElement("div");
      row.className = "ad-bar-row";

      const meta = document.createElement("div");
      meta.className = "ad-bar-meta";
      const nameSpan = document.createElement("strong");
      nameSpan.textContent = label;
      const valSpan = document.createElement("span");
      valSpan.textContent = `${count} (${pct}%)`;
      meta.append(nameSpan, valSpan);

      const track = document.createElement("div");
      track.className = "ad-bar-track";
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", `${label}: ${count} người dùng (${pct}%)`);
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      track.setAttribute("aria-valuenow", String(pct));

      const fill = document.createElement("div");
      fill.className = "ad-bar-fill" + (cls ? " " + cls : "");
      fill.style.width = `${pct}%`;
      track.append(fill);

      row.append(meta, track);
      bars.append(row);
    });

    const pills = $("#status-pills");
    pills.innerHTML = "";
    const statuses = [
      { key: "active", label: "Hoạt động", cls: "badge-success" },
      { key: "pending", label: "Chờ duyệt", cls: "badge-warning" },
      { key: "rejected", label: "Bị từ chối", cls: "badge-danger" },
      { key: "disabled", label: "Vô hiệu hóa", cls: "badge-muted" }
    ];
    statuses.forEach(({ key, label, cls }) => {
      const count = state.users.filter((u) => u.status === key).length;
      const badge = document.createElement("span");
      badge.className = "badge " + cls;
      badge.textContent = `${label}: ${count}`;
      pills.append(badge);
    });
  }

  function renderBarSvg(series, ariaLabel) {
    const svgNS = "http://www.w3.org/2000/svg";
    const width = 520;
    const height = 240;
    const padL = 40;
    const padR = 20;
    const padT = 24;
    const padB = 46;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;
    const maxVal = Math.max(1, ...series.map((s) => s.value));
    const step = plotW / series.length;
    const barW = Math.min(44, step * 0.58);

    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("class", "ad-chart-svg");
    svg.setAttribute("viewBox", `0 0 ${width} ${height}`);
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", ariaLabel);

    const makeEl = (tag, attrs) => {
      const el = document.createElementNS(svgNS, tag);
      Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, String(v)));
      return el;
    };

    // Gridlines (4 levels)
    const ticks = Math.min(maxVal, 4);
    for (let i = 0; i <= ticks; i += 1) {
      const y = padT + plotH - (plotH * i) / ticks;
      const val = Math.round((maxVal * i) / ticks);
      svg.append(
        makeEl("line", {
          x1: padL,
          y1: y,
          x2: width - padR,
          y2: y,
          stroke: "var(--color-border)",
          "stroke-dasharray": i === 0 ? "none" : "4 4"
        })
      );
      const t = makeEl("text", {
        x: padL - 8,
        y: y + 4,
        "text-anchor": "end",
        "font-size": 11,
        fill: "var(--color-muted)"
      });
      t.textContent = String(val);
      svg.append(t);
    }

    series.forEach((item, idx) => {
      const cx = padL + step * idx + step / 2;
      const h = (item.value / maxVal) * plotH;
      const x = cx - barW / 2;
      const y = padT + plotH - h;

      const rect = makeEl("rect", {
        x,
        y,
        width: barW,
        height: Math.max(2, h),
        rx: 5,
        fill: item.color || "var(--color-primary)"
      });
      const title = makeEl("title", {});
      title.textContent = `${item.label}: ${item.value}`;
      rect.append(title);
      svg.append(rect);

      const valText = makeEl("text", {
        x: cx,
        y: Math.max(14, y - 6),
        "text-anchor": "middle",
        "font-size": 12,
        "font-weight": "700",
        fill: "var(--color-text)"
      });
      valText.textContent = String(item.value);
      svg.append(valText);

      const lbl = makeEl("text", {
        x: cx,
        y: height - 22,
        "text-anchor": "middle",
        "font-size": 11,
        fill: "var(--color-muted)"
      });
      lbl.textContent = item.label;
      svg.append(lbl);
    });

    return svg;
  }

  function renderChart() {
    const emptyEl = $("#chart-empty");
    const container = $("#chart-container");
    const caption = $("#chart-caption");
    const tabAttempts = $("#tab-attempts");
    const tabContent = $("#tab-content");

    tabAttempts.classList.toggle("is-active", state.chartMode === "attempts");
    tabAttempts.setAttribute("aria-pressed", String(state.chartMode === "attempts"));
    tabContent.classList.toggle("is-active", state.chartMode === "content");
    tabContent.setAttribute("aria-pressed", String(state.chartMode === "content"));

    container.innerHTML = "";

    if (state.chartMode === "attempts") {
      caption.textContent = "Số lượt nộp bài theo ngày từ dữ liệu attempts.";
      const byDay = new Map();
      state.attempts.forEach((a) => {
        if (!a.submittedAt) return;
        const key = String(a.submittedAt).slice(0, 10);
        byDay.set(key, (byDay.get(key) || 0) + 1);
      });

      if (!byDay.size) {
        emptyEl.hidden = false;
        return;
      }
      emptyEl.hidden = true;
      const entries = [...byDay.entries()].sort((a, b) => a[0].localeCompare(b[0])).slice(-7);
      const series = entries.map(([isoDay, count]) => ({
        label: formatDateShort(isoDay + "T00:00:00Z"),
        value: count,
        color: "var(--color-primary)"
      }));
      container.append(renderBarSvg(series, "Biểu đồ số lượt nộp bài theo ngày"));
    } else {
      caption.textContent = "So sánh số lượng học liệu và hoạt động toàn hệ thống.";
      emptyEl.hidden = true;
      const series = [
        { label: "Khóa học", value: state.courses.length, color: "var(--color-primary)" },
        { label: "Chương", value: state.chapters.length, color: "var(--color-primary)" },
        { label: "Bài giảng", value: state.lessons.length, color: "var(--color-success)" },
        { label: "Phân tử", value: state.molecules.length, color: "var(--color-warning)" },
        { label: "Đề KT", value: state.exams.length, color: "var(--color-success)" },
        { label: "Bài nộp", value: state.attempts.length, color: "var(--color-primary)" }
      ];
      container.append(renderBarSvg(series, "Biểu đồ phân bổ học liệu ChemStudio"));
    }
  }

  function renderRecentAttempts() {
    const badge = $("#attempts-count-badge");
    const emptyEl = $("#recent-empty");
    const wrap = $("#recent-wrap");
    const tbody = $("#recent-tbody");

    badge.textContent = `${state.attempts.length} lượt`;

    if (!state.attempts.length) {
      emptyEl.hidden = false;
      wrap.hidden = true;
      return;
    }

    emptyEl.hidden = true;
    wrap.hidden = false;
    tbody.innerHTML = "";

    const userMap = new Map(state.users.map((u) => [Number(u.id), u.name]));
    const examMap = new Map(state.exams.map((e) => [Number(e.id), e.title]));

    const latest = [...state.attempts]
      .sort((a, b) => String(b.submittedAt || "").localeCompare(String(a.submittedAt || "")) || Number(b.id) - Number(a.id))
      .slice(0, 5);

    latest.forEach((att) => {
      const tr = document.createElement("tr");

      const tdUser = document.createElement("td");
      tdUser.textContent = userMap.get(Number(att.studentId)) || `SV #${att.studentId}`;

      const tdExam = document.createElement("td");
      tdExam.textContent = examMap.get(Number(att.examId)) || `Đề #${att.examId}`;

      const tdScore = document.createElement("td");
      tdScore.textContent = att.score === null || att.score === undefined ? "—" : `${att.score}/10`;

      const tdStatus = document.createElement("td");
      const stBadge = document.createElement("span");
      stBadge.className = "badge " + (ATTEMPT_STATUS_BADGE[att.status] || "badge-muted");
      stBadge.textContent = ATTEMPT_STATUS_LABELS[att.status] || att.status || "—";
      tdStatus.append(stBadge);

      const tdTime = document.createElement("td");
      tdTime.textContent = formatDateTime(att.submittedAt);

      tr.append(tdUser, tdExam, tdScore, tdStatus, tdTime);
      tbody.append(tr);
    });
  }

  function fillSettingsForm() {
    const s = state.settings;
    $("#cfg-site-name").value = s.siteName;
    $("#cfg-semester").value = s.defaultSemester;
    $("#cfg-pass-score").value = String(s.defaultPassScore);
    $("#cfg-duration").value = String(s.defaultExamDuration);
    $("#cfg-allow-reg").checked = Boolean(s.allowRegistration);
    $("#cfg-require-approval").checked = Boolean(s.requireApproval);
    $("#cfg-maintenance").checked = Boolean(s.maintenanceMode);

    const updated = $("#settings-updated");
    updated.textContent = s.updatedAt
      ? `Cập nhật lần cuối: ${formatDateTime(s.updatedAt)}`
      : "Chưa lưu cấu hình tùy chỉnh (đang hiển thị mặc định).";
    $("#header-subtitle").textContent = `${s.siteName} · ${s.defaultSemester || "Chưa đặt học kỳ"}${s.maintenanceMode ? " · Đang bật chế độ bảo trì" : ""}`;
  }

  function clearSettingsErrors() {
    $("#settings-error").hidden = true;
    $("#settings-error").textContent = "";
    $("#settings-success").hidden = true;
    ["site-name", "semester", "pass-score", "duration"].forEach((k) => {
      $("#err-" + k).textContent = "";
      $("#cfg-" + k).removeAttribute("aria-invalid");
    });
  }

  function validateSettings() {
    clearSettingsErrors();
    const siteName = $("#cfg-site-name").value.trim();
    const defaultSemester = $("#cfg-semester").value.trim();
    const passRaw = $("#cfg-pass-score").value.trim();
    const defaultPassScore = Number(passRaw);
    const durRaw = $("#cfg-duration").value.trim();
    const defaultExamDuration = Number(durRaw);

    let firstInvalid = null;
    const fail = (key, msg) => {
      $("#cfg-" + key).setAttribute("aria-invalid", "true");
      $("#err-" + key).textContent = msg;
      if (!firstInvalid) firstInvalid = $("#cfg-" + key);
    };

    if (siteName.length < 2) {
      fail("site-name", "Tên hệ thống tối thiểu 2 ký tự.");
    }
    if (defaultSemester.length > 30) {
      fail("semester", "Học kỳ tối đa 30 ký tự.");
    }
    if (passRaw === "" || Number.isNaN(defaultPassScore) || defaultPassScore < 0 || defaultPassScore > 10) {
      fail("pass-score", "Điểm đạt phải nằm trong khoảng 0 đến 10.");
    }
    if (durRaw === "" || !Number.isInteger(defaultExamDuration) || defaultExamDuration < 5 || defaultExamDuration > 180) {
      fail("duration", "Thời lượng phải là số nguyên từ 5 đến 180 phút.");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    return {
      siteName,
      defaultSemester,
      defaultPassScore,
      defaultExamDuration,
      allowRegistration: $("#cfg-allow-reg").checked,
      requireApproval: $("#cfg-require-approval").checked,
      maintenanceMode: $("#cfg-maintenance").checked,
      updatedAt: new Date().toISOString()
    };
  }

  async function handleSaveSettings(e) {
    e.preventDefault();
    if (state.savingSettings) return;
    const payload = validateSettings();
    if (!payload) return;

    const btn = $("#btn-save-settings");
    state.savingSettings = true;
    btn.disabled = true;
    btn.textContent = "Đang lưu…";

    try {
      const saved = await window.api.put("settings", payload);
      state.settings = normalizeSettings(saved || payload);
      fillSettingsForm();
      const okEl = $("#settings-success");
      okEl.textContent = "Đã lưu cấu hình hệ thống thành công.";
      okEl.hidden = false;
      notify("Đã lưu cấu hình hệ thống.", "success");
    } catch (error) {
      const errEl = $("#settings-error");
      errEl.textContent = error.status
        ? error.message
        : "Không lưu được cấu hình. Hãy kiểm tra JSON Server rồi thử lại.";
      errEl.hidden = false;
      notify("Lỗi khi lưu cấu hình hệ thống.", "error");
    } finally {
      state.savingSettings = false;
      btn.disabled = false;
      btn.textContent = "Lưu cấu hình";
    }
  }

  function render() {
    $("#state-loading").hidden = !state.loading;
    $("#state-error").hidden = !state.error || state.loading;
    $("#dashboard-content").hidden = state.loading || Boolean(state.error);

    if (state.loading) return;
    if (state.error) {
      $("#error-detail").textContent = state.error.status
        ? state.error.message
        : "Không kết nối được JSON Server. Hãy chạy npm run api (cổng 3000) rồi thử lại.";
      return;
    }

    renderKpis();
    renderRoles();
    renderChart();
    renderRecentAttempts();
    fillSettingsForm();
  }

  async function loadAll() {
    state.loading = true;
    state.error = null;
    render();

    try {
      const [users, courses, chapters, lessons, molecules, exams, attempts, notifications, settings] =
        await Promise.all([
          window.api.get("users"),
          window.api.get("courses"),
          window.api.get("chapters"),
          window.api.get("lessons"),
          window.api.get("molecules"),
          window.api.get("exams"),
          window.api.get("attempts"),
          window.api.get("notifications"),
          window.api.get("settings")
        ]);

      state.users = Array.isArray(users) ? users : [];
      state.courses = Array.isArray(courses) ? courses : [];
      state.chapters = Array.isArray(chapters) ? chapters : [];
      state.lessons = Array.isArray(lessons) ? lessons : [];
      state.molecules = Array.isArray(molecules) ? molecules : [];
      state.exams = Array.isArray(exams) ? exams : [];
      state.attempts = Array.isArray(attempts) ? attempts : [];
      state.notifications = Array.isArray(notifications) ? notifications : [];
      state.settings = normalizeSettings(settings);
    } catch (error) {
      state.error = error;
    } finally {
      state.loading = false;
      render();
    }
  }

  function init() {
    if (window.ChemLayout?.mount) {
      window.ChemLayout.mount({
        role: "admin",
        page: "admin-dashboard",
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

    $("#btn-refresh").addEventListener("click", loadAll);
    $("#btn-retry").addEventListener("click", loadAll);

    $("#tab-attempts").addEventListener("click", () => {
      state.chartMode = "attempts";
      renderChart();
    });
    $("#tab-content").addEventListener("click", () => {
      state.chartMode = "content";
      renderChart();
    });

    $("#settings-form").addEventListener("submit", handleSaveSettings);
    $("#btn-reset-settings").addEventListener("click", () => {
      clearSettingsErrors();
      fillSettingsForm();
      notify("Đã khôi phục cấu hình đã lưu.", "info");
    });

    loadAll();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
