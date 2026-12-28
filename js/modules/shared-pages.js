/* ChemStudio – Trang dùng chung: Hồ sơ, Cài đặt, Thông báo, 404 (TASK-27 – SV3) */
(() => {
  "use strict";

  const SESSION_KEY = "chemstudio-session";
  const THEME_KEY = "chemstudio-theme";
  const PREFS_KEY = "chemstudio-prefs";

  const ROLE_LABELS = {
    guest: "Khách",
    student: "Sinh viên",
    teacher: "Giảng viên",
    admin: "Quản trị viên"
  };

  const STATUS_LABELS = {
    active: "Đang hoạt động",
    pending: "Chờ duyệt",
    rejected: "Bị từ chối",
    disabled: "Vô hiệu hóa"
  };

  const ROLE_HOME = {
    student: "lesson-view.html",
    teacher: "lesson-editor.html",
    admin: "admin-dashboard.html",
    guest: "../index.html"
  };

  const DEFAULT_PREFS = {
    examAlerts: true,
    gradeAlerts: true,
    accountAlerts: true,
    emailDigest: false
  };

  const PHONE_REGEX = /^(\+?84|0)\d{8,10}$/;
  const $ = (sel) => document.querySelector(sel);

  function readSession() {
    try {
      const raw = localStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const data = JSON.parse(raw);
      if (!data || !data.id || !data.role) return null;
      if (data.expiresAt && Date.now() > Number(data.expiresAt)) return null;
      return data;
    } catch (_) {
      return null;
    }
  }

  function updateSession(patch) {
    try {
      const cur = readSession();
      if (!cur) return;
      localStorage.setItem(SESSION_KEY, JSON.stringify({ ...cur, ...patch }));
    } catch (_) {}
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function readLocalPrefs() {
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return { ...DEFAULT_PREFS };
      return { ...DEFAULT_PREFS, ...JSON.parse(raw) };
    } catch (_) {
      return { ...DEFAULT_PREFS };
    }
  }

  function writeLocalPrefs(prefs) {
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch (_) {}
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
    const toggle = $("#dark-mode-toggle");
    if (toggle) toggle.checked = next === "dark";
  }

  function notify(message, kind = "info") {
    if (window.ChemLayout?.toast) {
      window.ChemLayout.toast(message, kind);
    }
  }

  function initials(name) {
    const parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function setFieldError(inputId, errId, msg) {
    const input = $("#" + inputId);
    const err = $("#" + errId);
    if (input) input.setAttribute("aria-invalid", "true");
    if (err) err.textContent = msg;
  }

  function clearFieldErrors(pairs) {
    pairs.forEach(([inputId, errId]) => {
      const input = $("#" + inputId);
      const err = $("#" + errId);
      if (input) input.removeAttribute("aria-invalid");
      if (err) err.textContent = "";
    });
  }

  function bindPasswordToggle(btnId, inputId) {
    const btn = $("#" + btnId);
    const input = $("#" + inputId);
    if (!btn || !input) return;
    btn.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.textContent = show ? "Ẩn" : "Hiện";
      btn.setAttribute("aria-pressed", String(show));
    });
  }

  function showBanner(id, message, kind = "info") {
    const el = $("#" + id);
    if (!el) return;
    el.className = "sp-alert sp-alert-" + kind;
    el.textContent = message;
    el.hidden = false;
  }

  function mountLayout(pageKey, session) {
    if (!window.ChemLayout?.mount) return;
    window.ChemLayout.mount({
      role: session?.role || "student",
      page: pageKey,
      onLogout: () => {
        clearSession();
        location.href = "login.html";
      }
    });
  }

  function showDemoNotice(user) {
    const notice = $("#demo-notice");
    if (!notice) return;
    notice.textContent = `Chưa có phiên đăng nhập trong LocalStorage — đang hiển thị tài khoản mẫu "${user.name}" (${ROLE_LABELS[user.role] || user.role}) để xem thử.`;
    notice.hidden = false;
  }

  /* ---------------- Page: profile.html (S20) ---------------- */
  function initProfile() {
    const session = readSession();
    mountLayout("profile", session);
    const targetId = session?.id || 3; // Mặc định demo3 (Sinh viên) khi chưa đăng nhập
    let currentUser = null;
    let saving = false;

    function fill(user) {
      currentUser = user;
      $("#prof-avatar").textContent = initials(user.name);
      $("#prof-display-name").textContent = user.name || "(Chưa đặt tên)";
      $("#prof-display-email").textContent = user.email || "—";
      $("#prof-role-badge").textContent = ROLE_LABELS[user.role] || user.role;
      $("#prof-status-badge").textContent = STATUS_LABELS[user.status] || user.status || "—";
      $("#prof-name").value = user.name || "";
      $("#prof-email").value = user.email || "";
      $("#prof-phone").value = user.phone || "";
      $("#prof-class").value = user.classId || "";
      $("#prof-dept").value = user.department || "";
      $("#prof-bio").value = user.bio || "";
      $("#prof-class-field").hidden = user.role !== "student";
    }

    async function load() {
      $("#state-loading").hidden = false;
      $("#state-error").hidden = true;
      $("#profile-content").hidden = true;
      try {
        const user = await window.api.get("users/" + targetId);
        fill(user);
        if (!session) showDemoNotice(user);
        $("#profile-content").hidden = false;
      } catch (error) {
        $("#error-detail").textContent = error.status
          ? error.message
          : "Không kết nối được JSON Server (npm run api – cổng 3000).";
        $("#state-error").hidden = false;
      } finally {
        $("#state-loading").hidden = true;
      }
    }

    $("#btn-retry").addEventListener("click", load);
    $("#btn-reset-profile").addEventListener("click", () => {
      clearFieldErrors([["prof-name", "err-name"], ["prof-phone", "err-phone"], ["prof-class", "err-class"], ["prof-dept", "err-dept"], ["prof-bio", "err-bio"]]);
      $("#profile-alert").hidden = true;
      if (currentUser) fill(currentUser);
    });

    $("#profile-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (saving || !currentUser) return;
      $("#profile-alert").hidden = true;
      clearFieldErrors([["prof-name", "err-name"], ["prof-phone", "err-phone"], ["prof-class", "err-class"], ["prof-dept", "err-dept"], ["prof-bio", "err-bio"]]);

      const name = $("#prof-name").value.trim();
      const phone = $("#prof-phone").value.trim();
      const classId = currentUser.role === "student" ? $("#prof-class").value.trim() : "";
      const department = $("#prof-dept").value.trim();
      const bio = $("#prof-bio").value.trim();

      let invalid = null;
      const fail = (inputId, errId, msg) => {
        setFieldError(inputId, errId, msg);
        if (!invalid) invalid = $("#" + inputId);
      };

      if (name.length < 2) fail("prof-name", "err-name", "Họ tên tối thiểu 2 ký tự.");
      if (phone && !PHONE_REGEX.test(phone.replace(/[\s.-]/g, ""))) {
        fail("prof-phone", "err-phone", "Số điện thoại chưa hợp lệ (vd: 0901234567).");
      }
      if (classId.length > 20) fail("prof-class", "err-class", "Mã lớp tối đa 20 ký tự.");
      if (department.length > 100) fail("prof-dept", "err-dept", "Khoa / đơn vị tối đa 100 ký tự.");
      if (bio.length > 300) fail("prof-bio", "err-bio", "Giới thiệu tối đa 300 ký tự.");

      if (invalid) {
        invalid.focus();
        return;
      }

      const patch = {
        name,
        phone,
        department,
        bio
      };
      if (currentUser.role === "student") patch.classId = classId || null;

      const btn = $("#btn-save-profile");
      saving = true;
      btn.disabled = true;
      btn.textContent = "Đang lưu…";

      try {
        const updated = await window.api.patch("users/" + currentUser.id, patch);
        fill(updated || { ...currentUser, ...patch });
        if (session && Number(session.id) === Number(currentUser.id)) {
          updateSession({ name: patch.name, classId: patch.classId ?? session.classId });
        }
        showBanner("profile-alert", "Đã lưu cập nhật hồ sơ cá nhân thành công.", "success");
        notify("Đã cập nhật hồ sơ.", "success");
      } catch (error) {
        showBanner(
          "profile-alert",
          error.status ? error.message : "Không lưu được hồ sơ. Kiểm tra JSON Server rồi thử lại.",
          "warning"
        );
      } finally {
        saving = false;
        btn.disabled = false;
        btn.textContent = "Lưu thay đổi";
      }
    });

    load();
  }

  /* ---------------- Page: settings.html (S21) ---------------- */
  function initSettings() {
    const session = readSession();
    mountLayout("settings", session);
    const targetId = session?.id || 3;
    let currentUser = null;
    let savingPwd = false;

    bindPasswordToggle("btn-toggle-old", "old-password");
    bindPasswordToggle("btn-toggle-new", "new-password");
    bindPasswordToggle("btn-toggle-confirm", "confirm-password");

    const darkToggle = $("#dark-mode-toggle");
    darkToggle.addEventListener("change", () => {
      applyTheme(darkToggle.checked ? "dark" : "light");
      notify(darkToggle.checked ? "Đã bật chế độ tối." : "Đã chuyển về chế độ sáng.", "success");
    });

    function fillPrefs(prefs) {
      const merged = { ...DEFAULT_PREFS, ...(prefs || {}) };
      $("#pref-exam").checked = Boolean(merged.examAlerts);
      $("#pref-grade").checked = Boolean(merged.gradeAlerts);
      $("#pref-account").checked = Boolean(merged.accountAlerts);
      $("#pref-digest").checked = Boolean(merged.emailDigest);
    }

    fillPrefs(readLocalPrefs());

    async function loadUser() {
      $("#state-loading").hidden = false;
      $("#state-error").hidden = true;
      try {
        const user = await window.api.get("users/" + targetId);
        currentUser = user;
        if (!session) showDemoNotice(user);
        if (user.preferences && typeof user.preferences === "object") {
          fillPrefs(user.preferences);
        }
      } catch (error) {
        $("#error-detail").textContent = error.status
          ? error.message
          : "Không kết nối được JSON Server. Tùy chọn giao diện tối/sáng vẫn hoạt động cục bộ.";
        $("#state-error").hidden = false;
      } finally {
        $("#state-loading").hidden = true;
      }
    }

    $("#btn-retry").addEventListener("click", loadUser);

    $("#password-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (savingPwd) return;
      $("#pwd-alert").hidden = true;
      clearFieldErrors([["old-password", "err-old-pwd"], ["new-password", "err-new-pwd"], ["confirm-password", "err-confirm-pwd"]]);

      if (!currentUser) {
        showBanner("pwd-alert", "Không tải được thông tin người dùng. Hãy bấm Thử lại khi JSON Server hoạt động.", "warning");
        return;
      }

      const oldPwd = $("#old-password").value;
      const newPwd = $("#new-password").value;
      const confirmPwd = $("#confirm-password").value;

      let invalid = null;
      const fail = (inputId, errId, msg) => {
        setFieldError(inputId, errId, msg);
        if (!invalid) invalid = $("#" + inputId);
      };

      if (!oldPwd) fail("old-password", "err-old-pwd", "Vui lòng nhập mật khẩu hiện tại.");
      else if (oldPwd !== currentUser.password) fail("old-password", "err-old-pwd", "Mật khẩu hiện tại không đúng.");

      if (newPwd.length < 6) fail("new-password", "err-new-pwd", "Mật khẩu mới tối thiểu 6 ký tự.");
      else if (newPwd === oldPwd) fail("new-password", "err-new-pwd", "Mật khẩu mới phải khác mật khẩu hiện tại.");

      if (confirmPwd !== newPwd) fail("confirm-password", "err-confirm-pwd", "Mật khẩu nhập lại chưa khớp.");

      if (invalid) {
        invalid.focus();
        return;
      }

      const btn = $("#btn-save-pwd");
      savingPwd = true;
      btn.disabled = true;
      btn.textContent = "Đang cập nhật…";

      try {
        const updated = await window.api.patch("users/" + currentUser.id, { password: newPwd });
        currentUser = updated || { ...currentUser, password: newPwd };
        $("#password-form").reset();
        showBanner("pwd-alert", "Đã đổi mật khẩu thành công (lưu trên db.json).", "success");
        notify("Đã cập nhật mật khẩu.", "success");
      } catch (error) {
        showBanner("pwd-alert", error.status ? error.message : "Không đổi được mật khẩu. Vui lòng thử lại.", "warning");
      } finally {
        savingPwd = false;
        btn.disabled = false;
        btn.textContent = "Cập nhật mật khẩu";
      }
    });

    $("#btn-save-prefs").addEventListener("click", async () => {
      const preferences = {
        examAlerts: $("#pref-exam").checked,
        gradeAlerts: $("#pref-grade").checked,
        accountAlerts: $("#pref-account").checked,
        emailDigest: $("#pref-digest").checked
      };
      writeLocalPrefs(preferences);
      if (currentUser) {
        try {
          await window.api.patch("users/" + currentUser.id, { preferences });
          showBanner("prefs-alert", "Đã lưu tùy chọn thông báo vào tài khoản và trình duyệt.", "success");
          notify("Đã lưu tùy chọn.", "success");
          return;
        } catch (_) {}
      }
      showBanner("prefs-alert", "Đã lưu tùy chọn thông báo cục bộ trên trình duyệt.", "info");
      notify("Đã lưu tùy chọn cục bộ.", "info");
    });

    loadUser();
  }

  /* ---------------- Page: notifications.html (S22) ---------------- */
  function initNotifications() {
    const session = readSession();
    mountLayout("notifications", session);
    const targetUserId = session?.id || 3;
    let items = [];
    let filter = "all";
    let loading = false;
    let error = null;

    function relatedLink(notif) {
      const msg = String(notif.message || "").toLowerCase();
      if (notif.attemptId || msg.includes("điểm")) return { href: "my-progress.html", label: "Xem tiến độ →" };
      if (msg.includes("đề kiểm tra") || msg.includes("đề mới")) return { href: "exam-taking.html", label: "Xem đề kiểm tra →" };
      if (msg.includes("đăng ký") || msg.includes("duyệt") || msg.includes("mật khẩu")) return { href: "admin-users.html", label: "Mở quản lý tài khoản →" };
      if (msg.includes("bài giảng") || msg.includes("chương")) return { href: "lesson-view.html", label: "Mở bài học →" };
      return null;
    }

    function render() {
      const unreadCount = items.filter((n) => !n.read).length;
      const readCount = items.length - unreadCount;

      $("#tab-all").textContent = `Tất cả (${items.length})`;
      $("#tab-unread").textContent = `Chưa đọc (${unreadCount})`;
      $("#tab-read").textContent = `Đã đọc (${readCount})`;

      [
        ["all", "#tab-all"],
        ["unread", "#tab-unread"],
        ["read", "#tab-read"]
      ].forEach(([key, sel]) => {
        const btn = $(sel);
        btn.classList.toggle("is-active", filter === key);
        btn.setAttribute("aria-selected", String(filter === key));
      });

      $("#btn-mark-all").disabled = loading || unreadCount === 0;
      $("#state-loading").hidden = !loading;
      $("#state-error").hidden = !error || loading;

      const listEl = $("#notif-list");
      const emptyEl = $("#state-empty");

      if (loading) {
        listEl.hidden = true;
        emptyEl.hidden = true;
        return;
      }

      if (error) {
        listEl.hidden = true;
        emptyEl.hidden = true;
        $("#error-detail").textContent = error.status
          ? error.message
          : "Không kết nối được JSON Server (npm run api – cổng 3000).";
        return;
      }

      const filtered = items.filter((n) => {
        if (filter === "unread") return !n.read;
        if (filter === "read") return Boolean(n.read);
        return true;
      });

      if (!filtered.length) {
        listEl.hidden = true;
        emptyEl.hidden = false;
        $("#empty-title").textContent = filter === "all"
          ? "Bạn chưa có thông báo nào."
          : filter === "unread"
            ? "Bạn đã đọc hết tất cả thông báo!"
            : "Chưa có thông báo nào được đánh dấu đã đọc.";
        $("#btn-empty-all").hidden = filter === "all";
        return;
      }

      emptyEl.hidden = true;
      listEl.hidden = false;
      listEl.innerHTML = "";

      filtered.forEach((notif) => {
        const li = document.createElement("li");
        li.className = "sp-notif-item" + (notif.read ? "" : " is-unread");

        const lead = document.createElement("div");
        lead.className = "sp-notif-lead";

        const msg = document.createElement("p");
        msg.className = "sp-notif-message";
        msg.textContent = notif.message || "(Thông báo không có nội dung)";

        const meta = document.createElement("div");
        meta.className = "sp-notif-meta";

        const badge = document.createElement("span");
        badge.className = "badge " + (notif.read ? "badge-muted" : "badge-primary");
        badge.textContent = notif.read ? "Đã đọc" : "Chưa đọc";

        const idSpan = document.createElement("span");
        idSpan.textContent = `#${notif.id}`;
        meta.append(badge, idSpan);

        const link = relatedLink(notif);
        if (link) {
          const a = document.createElement("a");
          a.href = link.href;
          a.textContent = link.label;
          meta.append(a);
        }

        lead.append(msg, meta);

        const toggleBtn = document.createElement("button");
        toggleBtn.type = "button";
        toggleBtn.className = "btn btn-sm " + (notif.read ? "btn-secondary" : "btn");
        toggleBtn.textContent = notif.read ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc";
        toggleBtn.addEventListener("click", () => toggleRead(notif));

        li.append(lead, toggleBtn);
        listEl.append(li);
      });
    }

    async function toggleRead(notif) {
      const next = !notif.read;
      try {
        const updated = await window.api.patch("notifications/" + notif.id, { read: next });
        const idx = items.findIndex((n) => Number(n.id) === Number(notif.id));
        if (idx >= 0) items[idx] = updated || { ...items[idx], read: next };
        render();
        notify(next ? "Đã đánh dấu đã đọc." : "Đã chuyển về chưa đọc.", "success");
      } catch (err) {
        notify(err.status ? err.message : "Không cập nhật được thông báo.", "error");
      }
    }

    async function markAllRead() {
      const unread = items.filter((n) => !n.read);
      if (!unread.length) return;
      const btn = $("#btn-mark-all");
      btn.disabled = true;
      try {
        await Promise.all(unread.map((n) => window.api.patch("notifications/" + n.id, { read: true })));
        items = items.map((n) => ({ ...n, read: true }));
        render();
        notify("Đã đánh dấu tất cả thông báo là đã đọc.", "success");
      } catch (err) {
        notify(err.status ? err.message : "Có lỗi khi cập nhật thông báo.", "error");
      } finally {
        render();
      }
    }

    async function load() {
      loading = true;
      error = null;
      render();
      try {
        const data = await window.api.get("notifications?userId=" + encodeURIComponent(targetUserId));
        items = (Array.isArray(data) ? data : []).sort((a, b) => Number(b.id) - Number(a.id));
        if (!session) {
          const notice = $("#demo-notice");
          if (notice) {
            notice.textContent = "Chưa có phiên đăng nhập trong LocalStorage — đang hiển thị thông báo của tài khoản mẫu #3 (Sinh viên).";
            notice.hidden = false;
          }
        }
      } catch (err) {
        error = err;
      } finally {
        loading = false;
        render();
      }
    }

    $("#tab-all").addEventListener("click", () => { filter = "all"; render(); });
    $("#tab-unread").addEventListener("click", () => { filter = "unread"; render(); });
    $("#tab-read").addEventListener("click", () => { filter = "read"; render(); });
    $("#btn-empty-all").addEventListener("click", () => { filter = "all"; render(); });
    $("#btn-mark-all").addEventListener("click", markAllRead);
    $("#btn-refresh").addEventListener("click", load);
    $("#btn-retry").addEventListener("click", load);

    load();
  }

  /* ---------------- Page: 404.html (S23) ---------------- */
  function init404() {
    const session = readSession();
    const role = session?.role || "guest";
    const homeBtn = $("#btn-404-home");
    if (homeBtn) {
      homeBtn.href = ROLE_HOME[role] || "../index.html";
      homeBtn.textContent = role === "guest" ? "Về trang chủ" : `Về trang chính (${ROLE_LABELS[role]})`;
    }
    const backBtn = $("#btn-404-back");
    if (backBtn) {
      backBtn.addEventListener("click", () => {
        if (history.length > 1) history.back();
        else location.href = "../index.html";
      });
    }
  }

  function init() {
    let savedTheme = "light";
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || "light";
    } catch (_) {}
    applyTheme(savedTheme);

    $("#theme-toggle")?.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || "light";
      applyTheme(cur === "dark" ? "light" : "dark");
    });

    const page = document.body?.dataset?.sharedPage;
    if (page === "profile") initProfile();
    else if (page === "settings") initSettings();
    else if (page === "notifications") initNotifications();
    else if (page === "404") init404();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
