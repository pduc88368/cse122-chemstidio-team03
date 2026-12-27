/* ChemStudio – Xác thực, lưu phiên LocalStorage & phân quyền (TASK-26 – SV3)
 * Cung cấp window.ChemAuth dùng chung cho toàn bộ trang.
 * Lưu ý bảo mật: Chỉ phục vụ dữ liệu giả lập cục bộ trên JSON Server.
 */
(() => {
  "use strict";

  const SESSION_KEY = "chemstudio-session";
  const THEME_KEY = "chemstudio-theme";
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const ROLE_LABELS = {
    guest: "Khách",
    student: "Sinh viên",
    teacher: "Giảng viên",
    admin: "Quản trị viên"
  };

  const ROLE_HOME = {
    student: "lesson-view.html",
    teacher: "lesson-editor.html",
    admin: "admin-dashboard.html",
    guest: "../index.html"
  };

  // Ma trận phân quyền theo docs/sitemap.md
  const ACCESS_MATRIX = {
    "lesson-view": ["student"],
    "equation-balancer": ["student"],
    practice: ["student"],
    "exam-taking": ["student"],
    "my-progress": ["student"],
    "lesson-editor": ["teacher"],
    "molecule-editor": ["teacher"],
    "assignment-manager": ["teacher"],
    "class-stats": ["teacher"],
    "admin-dashboard": ["admin"],
    "admin-users": ["admin"],
    "admin-topics": ["admin"],
    profile: ["student", "teacher", "admin"],
    settings: ["student", "teacher", "admin"],
    notifications: ["student", "teacher", "admin"]
  };

  function safeParse(raw) {
    if (!raw) return null;
    try {
      const data = JSON.parse(raw);
      return data && typeof data === "object" ? data : null;
    } catch (_) {
      return null;
    }
  }

  function getSession() {
    try {
      const session = safeParse(localStorage.getItem(SESSION_KEY));
      if (!session || !session.id || !session.role) return null;
      if (session.expiresAt && Date.now() > Number(session.expiresAt)) {
        localStorage.removeItem(SESSION_KEY);
        return null;
      }
      return session;
    } catch (_) {
      return null;
    }
  }

  function setSession(user, remember = true) {
    const days = remember ? 7 : 0.5; // 7 ngày nếu ghi nhớ, 12 giờ nếu không
    const payload = {
      id: user.id,
      name: user.name || "",
      email: user.email || "",
      role: user.role,
      status: user.status || "active",
      classId: user.classId || null,
      remember: Boolean(remember),
      loggedInAt: new Date().toISOString(),
      expiresAt: Date.now() + days * 24 * 60 * 60 * 1000
    };
    try {
      localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch (_) {}
    return payload;
  }

  function clearSession() {
    try {
      localStorage.removeItem(SESSION_KEY);
    } catch (_) {}
  }

  function homeForRole(role) {
    return Object.hasOwn(ROLE_HOME, role) ? ROLE_HOME[role] : "../index.html";
  }

  function currentPageKey() {
    const file = location.pathname.split("/").pop() || "index.html";
    return file.replace(/\.html$/i, "").toLowerCase();
  }

  function isSafeNextTarget(next) {
    if (!next || typeof next !== "string") return false;
    return /^[a-z0-9-]+\.html$/i.test(next);
  }

  function requireRole(allowedRoles = [], { redirectToLogin = "login.html", redirectToForbidden = "403.html" } = {}) {
    const page = currentPageKey();
    const session = getSession();
    if (!session) {
      const next = encodeURIComponent(page + ".html");
      location.replace(`${redirectToLogin}?next=${next}`);
      return null;
    }
    if (allowedRoles.length && !allowedRoles.includes(session.role)) {
      const params = new URLSearchParams({
        page: page + ".html",
        required: allowedRoles.join(","),
        role: session.role
      });
      location.replace(`${redirectToForbidden}?${params.toString()}`);
      return null;
    }
    return session;
  }

  function guardCurrentPage() {
    const page = currentPageKey();
    if (!Object.hasOwn(ACCESS_MATRIX, page)) return getSession();
    return requireRole(ACCESS_MATRIX[page]);
  }

  window.ChemAuth = {
    SESSION_KEY,
    ROLE_LABELS,
    ROLE_HOME,
    ACCESS_MATRIX,
    getSession,
    setSession,
    clearSession,
    homeForRole,
    requireRole,
    guardCurrentPage
  };

  /* ---------------- UI Helpers for Auth Pages ---------------- */
  const $ = (sel) => document.querySelector(sel);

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

  function showAlert(id, htmlText, kind = "error") {
    const el = $("#" + id);
    if (!el) return;
    el.className = "auth-alert auth-alert-" + kind;
    el.textContent = htmlText;
    el.hidden = false;
  }

  function hideEl(id) {
    const el = $("#" + id);
    if (el) el.hidden = true;
  }

  function showEl(id) {
    const el = $("#" + id);
    if (el) el.hidden = false;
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

  /* ---------------- Page: login.html (S16) ---------------- */
  function initLogin() {
    bindPasswordToggle("btn-toggle-pwd", "login-password");

    // Existing session notice
    const existing = getSession();
    if (existing) {
      const box = $("#session-box");
      if (box) {
        $("#session-info").textContent = `Bạn đang đăng nhập với tài khoản ${existing.name || existing.email} (${ROLE_LABELS[existing.role] || existing.role}).`;
        $("#btn-go-home").href = homeForRole(existing.role);
        box.hidden = false;
      }
      $("#btn-logout-now")?.addEventListener("click", () => {
        clearSession();
        box.hidden = true;
        showAlert("login-alert", "Đã đăng xuất phiên hiện tại.", "info");
      });
    }

    // Demo chips
    document.querySelectorAll("[data-demo-email]").forEach((chip) => {
      chip.addEventListener("click", () => {
        $("#login-email").value = chip.dataset.demoEmail;
        $("#login-password").value = chip.dataset.demoPassword || "Demo123!";
        hideEl("login-alert");
        clearFieldErrors([["login-email", "err-email"], ["login-password", "err-password"]]);
      });
    });

    const params = new URLSearchParams(location.search);
    const nextParam = params.get("next");

    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      hideEl("login-alert");
      clearFieldErrors([["login-email", "err-email"], ["login-password", "err-password"]]);

      const email = $("#login-email").value.trim().toLowerCase();
      const password = $("#login-password").value;
      const remember = $("#login-remember").checked;

      let invalid = null;
      if (!email || !EMAIL_REGEX.test(email)) {
        setFieldError("login-email", "err-email", "Vui lòng nhập email hợp lệ.");
        invalid = $("#login-email");
      }
      if (!password) {
        setFieldError("login-password", "err-password", "Vui lòng nhập mật khẩu.");
        invalid = invalid || $("#login-password");
      }
      if (invalid) {
        invalid.focus();
        return;
      }

      const btn = $("#btn-login-submit");
      btn.disabled = true;
      showEl("login-loading");

      try {
        const matches = await window.api.get("users?email=" + encodeURIComponent(email));
        const user = Array.isArray(matches)
          ? matches.find((u) => String(u.email || "").trim().toLowerCase() === email)
          : null;

        if (!user || user.password !== password) {
          showAlert("login-alert", "Email hoặc mật khẩu không đúng. Vui lòng kiểm tra lại.", "error");
          return;
        }
        if (user.status === "pending") {
          showAlert("login-alert", "Tài khoản đang chờ Quản trị viên duyệt (S13). Vui lòng quay lại sau.", "warning");
          return;
        }
        if (user.status === "rejected") {
          showAlert("login-alert", "Yêu cầu đăng ký của tài khoản này đã bị từ chối.", "error");
          return;
        }
        if (user.status === "disabled") {
          showAlert("login-alert", "Tài khoản đã bị vô hiệu hóa. Vui lòng liên hệ Quản trị viên.", "error");
          return;
        }

        setSession(user, remember);
        showAlert("login-alert", `Đăng nhập thành công! Đang chuyển tới trang chính của ${ROLE_LABELS[user.role] || user.role}…`, "success");

        let target = homeForRole(user.role);
        if (isSafeNextTarget(nextParam)) {
          const nextKey = nextParam.replace(/\.html$/i, "").toLowerCase();
          const allowed = ACCESS_MATRIX[nextKey];
          if (!allowed || allowed.includes(user.role)) {
            target = nextParam;
          }
        }
        setTimeout(() => {
          location.href = target;
        }, 450);
      } catch (error) {
        showAlert(
          "login-alert",
          error.status ? error.message : "Không kết nối được JSON Server (npm run api – cổng 3000). Vui lòng thử lại.",
          "error"
        );
      } finally {
        hideEl("login-loading");
        btn.disabled = false;
      }
    });
  }

  /* ---------------- Page: register.html (S17) ---------------- */
  function initRegister() {
    bindPasswordToggle("btn-toggle-reg-pwd", "reg-password");
    bindPasswordToggle("btn-toggle-reg-pwd2", "reg-password2");

    const roleSelect = $("#reg-role");
    const classField = $("#reg-class-field");
    function syncClassVisibility() {
      classField.hidden = roleSelect.value !== "student";
    }
    roleSelect.addEventListener("change", syncClassVisibility);
    syncClassVisibility();

    $("#register-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      hideEl("register-alert");
      const pairs = [
        ["reg-name", "err-reg-name"],
        ["reg-email", "err-reg-email"],
        ["reg-role", "err-reg-role"],
        ["reg-class", "err-reg-class"],
        ["reg-password", "err-reg-password"],
        ["reg-password2", "err-reg-password2"]
      ];
      clearFieldErrors(pairs);

      const name = $("#reg-name").value.trim();
      const email = $("#reg-email").value.trim().toLowerCase();
      const role = $("#reg-role").value;
      const classId = role === "student" ? $("#reg-class").value.trim() : "";
      const password = $("#reg-password").value;
      const password2 = $("#reg-password2").value;

      let invalid = null;
      const fail = (inputId, errId, msg) => {
        setFieldError(inputId, errId, msg);
        if (!invalid) invalid = $("#" + inputId);
      };

      if (name.length < 2) fail("reg-name", "err-reg-name", "Họ và tên tối thiểu 2 ký tự.");
      if (!email || !EMAIL_REGEX.test(email)) fail("reg-email", "err-reg-email", "Vui lòng nhập email hợp lệ.");
      if (role !== "student" && role !== "teacher") fail("reg-role", "err-reg-role", "Chỉ được đăng ký vai trò Sinh viên hoặc Giảng viên.");
      if (classId.length > 20) fail("reg-class", "err-reg-class", "Mã lớp tối đa 20 ký tự.");
      if (password.length < 6) fail("reg-password", "err-reg-password", "Mật khẩu phải có tối thiểu 6 ký tự.");
      if (password2 !== password) fail("reg-password2", "err-reg-password2", "Mật khẩu nhập lại chưa khớp.");

      if (invalid) {
        invalid.focus();
        return;
      }

      const btn = $("#btn-register-submit");
      btn.disabled = true;
      showEl("register-loading");

      try {
        // Kiểm tra cấu hình cho phép đăng ký (tùy chọn từ settings TASK-25)
        let allowRegistration = true;
        let requireApproval = true;
        try {
          const settings = await window.api.get("settings");
          if (settings && typeof settings === "object") {
            if (settings.allowRegistration === false) allowRegistration = false;
            if (settings.requireApproval === false) requireApproval = false;
          }
        } catch (_) {}

        if (!allowRegistration) {
          showAlert("register-alert", "Hệ thống hiện đang tạm khóa đăng ký tài khoản mới.", "warning");
          return;
        }

        const existing = await window.api.get("users?email=" + encodeURIComponent(email));
        const isDuplicate = Array.isArray(existing) && existing.some(
          (u) => String(u.email || "").trim().toLowerCase() === email
        );
        if (isDuplicate) {
          setFieldError("reg-email", "err-reg-email", "Email này đã tồn tại trong hệ thống.");
          $("#reg-email").focus();
          return;
        }

        const created = await window.api.post("users", {
          name,
          email,
          password,
          role,
          status: requireApproval ? "pending" : "active",
          classId: classId || null
        });

        // Gửi thông báo cho Admin (không làm hỏng luồng nếu lỗi)
        try {
          await window.api.post("notifications", {
            userId: 1,
            message: `Tài khoản mới đăng ký: ${name} (${ROLE_LABELS[role]}) – ${requireApproval ? "chờ duyệt" : "đã kích hoạt"}.`,
            read: false
          });
        } catch (_) {}

        $("#register-form").hidden = true;
        $("#register-result").hidden = false;
        $("#register-result-title").textContent = requireApproval
          ? "Đã gửi yêu cầu đăng ký (Chờ duyệt)"
          : "Đăng ký tài khoản thành công";
        $("#register-result-text").textContent = requireApproval
          ? `Tài khoản "${created.name}" (${created.email}) đang chờ Quản trị viên duyệt tại trang S13 trước khi đăng nhập.`
          : `Tài khoản "${created.name}" đã được kích hoạt. Bạn có thể đăng nhập ngay.`;
      } catch (error) {
        showAlert(
          "register-alert",
          error.status ? error.message : "Không kết nối được JSON Server (npm run api – cổng 3000). Vui lòng thử lại.",
          "error"
        );
      } finally {
        hideEl("register-loading");
        btn.disabled = false;
      }
    });
  }

  /* ---------------- Page: forgot-password.html (S18) ---------------- */
  function initForgot() {
    $("#forgot-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      hideEl("forgot-alert");
      clearFieldErrors([["forgot-email", "err-forgot-email"]]);

      const email = $("#forgot-email").value.trim().toLowerCase();
      if (!email || !EMAIL_REGEX.test(email)) {
        setFieldError("forgot-email", "err-forgot-email", "Vui lòng nhập email hợp lệ.");
        $("#forgot-email").focus();
        return;
      }

      const btn = $("#btn-forgot-submit");
      btn.disabled = true;
      showEl("forgot-loading");

      try {
        const matches = await window.api.get("users?email=" + encodeURIComponent(email));
        const user = Array.isArray(matches)
          ? matches.find((u) => String(u.email || "").trim().toLowerCase() === email)
          : null;

        if (!user) {
          showAlert("forgot-alert", "Không tìm thấy tài khoản với email này. Vui lòng kiểm tra lại hoặc đăng ký mới.", "error");
          return;
        }

        try {
          await window.api.post("notifications", {
            userId: 1,
            message: `Yêu cầu đặt lại mật khẩu từ ${user.name} (${user.email}).`,
            read: false
          });
        } catch (_) {}

        $("#forgot-form").hidden = true;
        $("#forgot-result").hidden = false;
        $("#forgot-result-text").textContent =
          `Yêu cầu đặt lại mật khẩu cho "${user.email}" đã được ghi nhận vào mock API (thông báo cho Quản trị viên). Trong môi trường cục bộ, không gửi email thật.`;
      } catch (error) {
        showAlert(
          "forgot-alert",
          error.status ? error.message : "Không kết nối được JSON Server (npm run api – cổng 3000). Vui lòng thử lại.",
          "error"
        );
      } finally {
        hideEl("forgot-loading");
        btn.disabled = false;
      }
    });
  }

  /* ---------------- Page: 403.html (S19) ---------------- */
  function initForbidden() {
    const params = new URLSearchParams(location.search);
    const session = getSession();
    const role = session?.role || params.get("role") || "guest";
    const requiredRaw = params.get("required") || "";
    const page = params.get("page") || "";

    const requiredLabels = requiredRaw
      ? requiredRaw.split(",").map((r) => ROLE_LABELS[r.trim()] || r.trim()).join(", ")
      : "";

    const detailParts = [`Vai trò hiện tại: ${ROLE_LABELS[role] || role}`];
    if (requiredLabels) detailParts.push(`Yêu cầu quyền: ${requiredLabels}`);
    if (page) detailParts.push(`Trang bị chặn: ${page}`);
    $("#forbidden-detail").textContent = detailParts.join(" · ");

    const homeBtn = $("#btn-403-home");
    homeBtn.href = homeForRole(role);
    homeBtn.textContent = role === "guest" ? "Về trang chủ" : `Về trang chính (${ROLE_LABELS[role]})`;

    $("#btn-403-switch").addEventListener("click", () => {
      clearSession();
      location.href = "login.html";
    });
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

    const authPage = document.body?.dataset?.authPage;
    if (authPage === "login") initLogin();
    else if (authPage === "register") initRegister();
    else if (authPage === "forgot") initForgot();
    else if (authPage === "403") initForbidden();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
