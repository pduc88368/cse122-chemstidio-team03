/* ChemStudio – Quản lý tài khoản Admin (TASK-23 – SV3) */
(() => {
  "use strict";

  const THEME_KEY = "chemstudio-theme";
  const ROLE_LABELS = {
    student: "Sinh viên",
    teacher: "Giảng viên",
    admin: "Quản trị viên"
  };
  const STATUS_LABELS = {
    pending: "Chờ duyệt",
    active: "Hoạt động",
    rejected: "Bị từ chối",
    disabled: "Vô hiệu hóa"
  };
  const STATUS_BADGE = {
    pending: "badge-warning",
    active: "badge-success",
    rejected: "badge-danger",
    disabled: "badge-muted"
  };
  const STATUS_PRIORITY = {
    pending: 0,
    active: 1,
    rejected: 2,
    disabled: 3
  };
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const state = {
    users: [],
    loading: false,
    error: null,
    search: "",
    roleFilter: "all",
    statusFilter: "all",
    sort: "pending-first",
    confirmAction: null,
    confirmCancel: null,
    editingId: null,
    saving: false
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

  function initials(name) {
    const parts = String(name || "?").trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return "?";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function activeAdminCount() {
    return state.users.filter((u) => u.role === "admin" && u.status === "active").length;
  }

  function isLastActiveAdmin(user) {
    return user.role === "admin" && user.status === "active" && activeAdminCount() <= 1;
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

  function getFilteredUsers() {
    const q = normalizeText(state.search);
    const list = state.users.filter((u) => {
      if (state.roleFilter !== "all" && u.role !== state.roleFilter) return false;
      if (state.statusFilter !== "all" && u.status !== state.statusFilter) return false;
      if (q) {
        const hay = normalizeText(`${u.name} ${u.email} ${u.classId || ""} ${u.id}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (state.sort) {
        case "id-asc":
          return Number(a.id) - Number(b.id);
        case "id-desc":
          return Number(b.id) - Number(a.id);
        case "name-asc":
          return String(a.name).localeCompare(String(b.name), "vi");
        case "name-desc":
          return String(b.name).localeCompare(String(a.name), "vi");
        case "pending-first":
        default: {
          const pA = STATUS_PRIORITY[a.status] ?? 9;
          const pB = STATUS_PRIORITY[b.status] ?? 9;
          if (pA !== pB) return pA - pB;
          return Number(a.id) - Number(b.id);
        }
      }
    });

    return list;
  }

  function renderKpis() {
    const strip = $("#kpi-strip");
    if (!strip) return;
    const counts = {
      all: state.users.length,
      pending: 0,
      active: 0,
      rejected: 0,
      disabled: 0
    };
    state.users.forEach((u) => {
      if (Object.hasOwn(counts, u.status)) counts[u.status] += 1;
    });

    const items = [
      { key: "all", label: "Tổng tài khoản" },
      { key: "pending", label: "Chờ duyệt" },
      { key: "active", label: "Hoạt động" },
      { key: "rejected", label: "Bị từ chối" },
      { key: "disabled", label: "Vô hiệu hóa" }
    ];

    strip.innerHTML = "";
    items.forEach(({ key, label }) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "au-kpi";
      btn.setAttribute("aria-pressed", String(state.statusFilter === key));
      btn.dataset.kpiStatus = key;

      const lbl = document.createElement("span");
      lbl.className = "au-kpi-label";
      lbl.textContent = label;

      const val = document.createElement("span");
      val.className = "au-kpi-value";
      val.textContent = String(counts[key]);

      btn.append(lbl, val);
      btn.addEventListener("click", () => {
        state.statusFilter = key;
        $("#status-filter").value = key;
        render();
      });
      strip.append(btn);
    });
  }

  function makeActionButton(label, className, onClick, ariaLabel) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-sm " + className;
    btn.textContent = label;
    if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
    btn.addEventListener("click", onClick);
    return btn;
  }

  function renderTable(list) {
    const tbody = $("#users-tbody");
    tbody.innerHTML = "";

    list.forEach((user) => {
      const tr = document.createElement("tr");

      // ID
      const tdId = document.createElement("td");
      tdId.textContent = "#" + user.id;

      // Name + avatar
      const tdName = document.createElement("td");
      const wrap = document.createElement("div");
      wrap.className = "au-user-cell";
      const avatar = document.createElement("span");
      avatar.className = "au-avatar";
      avatar.setAttribute("aria-hidden", "true");
      avatar.textContent = initials(user.name);
      const nameEl = document.createElement("strong");
      nameEl.textContent = user.name || "(Chưa có tên)";
      wrap.append(avatar, nameEl);
      tdName.append(wrap);

      // Email
      const tdEmail = document.createElement("td");
      tdEmail.textContent = user.email || "—";

      // Class
      const tdClass = document.createElement("td");
      tdClass.textContent = user.classId || "—";

      // Role select
      const tdRole = document.createElement("td");
      const roleSelect = document.createElement("select");
      roleSelect.className = "form-control au-role-select";
      roleSelect.setAttribute("aria-label", "Gán vai trò cho " + user.name);
      Object.entries(ROLE_LABELS).forEach(([value, label]) => {
        const opt = document.createElement("option");
        opt.value = value;
        opt.textContent = label;
        if (value === user.role) opt.selected = true;
        roleSelect.append(opt);
      });
      roleSelect.addEventListener("change", () => {
        const nextRole = roleSelect.value;
        const prevRole = user.role;
        if (nextRole === prevRole) return;
        if (isLastActiveAdmin(user) && nextRole !== "admin") {
          roleSelect.value = prevRole;
          notify("Không thể hạ quyền quản trị viên đang hoạt động cuối cùng.", "error");
          return;
        }
        openConfirm({
          title: "Xác nhận đổi vai trò",
          message: `Đổi vai trò của "${user.name}" từ ${ROLE_LABELS[prevRole] || prevRole} sang ${ROLE_LABELS[nextRole] || nextRole}?`,
          note: "Quyền truy cập các màn hình sẽ thay đổi theo vai trò mới.",
          confirmLabel: "Đổi vai trò",
          confirmClass: "btn",
          onCancel: () => {
            roleSelect.value = prevRole;
          },
          onConfirm: () => updateUserField(user.id, { role: nextRole }, `Đã đổi vai trò của ${user.name} sang ${ROLE_LABELS[nextRole]}.`, () => {
            roleSelect.value = prevRole;
          })
        });
      });
      tdRole.append(roleSelect);

      // Status badge
      const tdStatus = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = "badge " + (STATUS_BADGE[user.status] || "badge-muted");
      badge.textContent = STATUS_LABELS[user.status] || user.status;
      tdStatus.append(badge);

      // Actions
      const tdActions = document.createElement("td");
      const actions = document.createElement("div");
      actions.className = "au-actions";

      if (user.status === "pending") {
        actions.append(
          makeActionButton("Duyệt", "btn-success", () => confirmStatusChange(user, "active", "Duyệt tài khoản", `Xác nhận duyệt tài khoản "${user.name}" để có thể đăng nhập?`, "Duyệt", "btn-success"), `Duyệt tài khoản ${user.name}`),
          makeActionButton("Từ chối", "btn-danger", () => confirmStatusChange(user, "rejected", "Từ chối tài khoản", `Xác nhận từ chối yêu cầu đăng ký của "${user.name}"?`, "Từ chối", "btn-danger"), `Từ chối tài khoản ${user.name}`)
        );
      } else if (user.status === "active") {
        actions.append(
          makeActionButton("Vô hiệu hóa", "btn-warning", () => {
            if (isLastActiveAdmin(user)) {
              notify("Không thể vô hiệu hóa quản trị viên đang hoạt động cuối cùng.", "error");
              return;
            }
            confirmStatusChange(
              user,
              "disabled",
              "Vô hiệu hóa tài khoản",
              `Tạm khóa đăng nhập của "${user.name}"?`,
              "Vô hiệu hóa",
              "btn-warning",
              "Lịch sử học tập và dữ liệu liên quan vẫn được giữ nguyên (không xóa cứng)."
            );
          }, `Vô hiệu hóa tài khoản ${user.name}`)
        );
      } else if (user.status === "rejected") {
        actions.append(
          makeActionButton("Chờ duyệt lại", "btn-secondary", () => confirmStatusChange(user, "pending", "Chuyển về chờ duyệt", `Đưa tài khoản "${user.name}" về trạng thái Chờ duyệt?`, "Xác nhận", "btn"), `Đưa ${user.name} về chờ duyệt`),
          makeActionButton("Duyệt", "btn-success", () => confirmStatusChange(user, "active", "Duyệt tài khoản", `Xác nhận kích hoạt tài khoản "${user.name}"?`, "Duyệt", "btn-success"), `Duyệt tài khoản ${user.name}`)
        );
      } else if (user.status === "disabled") {
        actions.append(
          makeActionButton("Kích hoạt lại", "btn-success", () => confirmStatusChange(user, "active", "Kích hoạt lại tài khoản", `Cho phép "${user.name}" đăng nhập lại vào ChemStudio?`, "Kích hoạt lại", "btn-success"), `Kích hoạt lại ${user.name}`)
        );
      }

      actions.append(
        makeActionButton("Sửa", "btn-secondary", () => openUserModal(user), `Sửa thông tin ${user.name}`)
      );

      if ((user.status === "disabled" || user.status === "rejected") && !isLastActiveAdmin(user)) {
        actions.append(
          makeActionButton("Xóa", "btn-danger", () => confirmDeleteUser(user), `Xóa vĩnh viễn tài khoản ${user.name}`)
        );
      }

      tdActions.append(actions);
      tr.append(tdId, tdName, tdEmail, tdClass, tdRole, tdStatus, tdActions);
      tbody.append(tr);
    });
  }

  function render() {
    renderKpis();

    const loadingEl = $("#state-loading");
    const errorEl = $("#state-error");
    const emptyEl = $("#state-empty");
    const tableWrap = $("#table-wrap");
    const summaryEl = $("#result-summary");

    loadingEl.hidden = !state.loading;
    errorEl.hidden = !state.error || state.loading;

    if (state.loading) {
      emptyEl.hidden = true;
      tableWrap.hidden = true;
      summaryEl.textContent = "Đang tải dữ liệu…";
      return;
    }

    if (state.error) {
      emptyEl.hidden = true;
      tableWrap.hidden = true;
      $("#error-detail").textContent = state.error.status
        ? state.error.message
        : "Không kết nối được JSON Server. Hãy chạy npm run api (cổng 3000) rồi thử lại.";
      summaryEl.textContent = "Đã xảy ra lỗi khi tải danh sách tài khoản.";
      return;
    }

    const filtered = getFilteredUsers();
    const hasFilter = Boolean(state.search.trim()) || state.roleFilter !== "all" || state.statusFilter !== "all";
    summaryEl.textContent = `Hiển thị ${filtered.length} / ${state.users.length} tài khoản.`;

    if (!filtered.length) {
      tableWrap.hidden = true;
      emptyEl.hidden = false;
      $("#empty-title").textContent = hasFilter ? "Không có tài khoản khớp bộ lọc." : "Chưa có tài khoản nào trong hệ thống.";
      $("#empty-detail").textContent = hasFilter
        ? "Thử đổi từ khóa tìm kiếm hoặc bấm Xóa bộ lọc."
        : "Bấm Thêm tài khoản để tạo người dùng đầu tiên.";
      $("#btn-empty-clear").hidden = !hasFilter;
      return;
    }

    emptyEl.hidden = true;
    tableWrap.hidden = false;
    renderTable(filtered);
  }

  async function loadUsers() {
    state.loading = true;
    state.error = null;
    render();
    try {
      const data = await window.api.get("users");
      state.users = Array.isArray(data) ? data : [];
    } catch (error) {
      state.error = error;
    } finally {
      state.loading = false;
      render();
    }
  }

  function openConfirm({ title, message, note = "", confirmLabel = "Xác nhận", confirmClass = "btn", onConfirm, onCancel }) {
    const dialog = $("#confirm-modal");
    $("#confirm-title").textContent = title;
    $("#confirm-message").textContent = message;
    const noteEl = $("#confirm-note");
    noteEl.textContent = note;
    noteEl.hidden = !note;

    const okBtn = $("#btn-confirm-ok");
    okBtn.textContent = confirmLabel;
    okBtn.className = "btn " + confirmClass;
    okBtn.disabled = false;

    state.confirmAction = onConfirm;
    state.confirmCancel = onCancel || null;
    dialog.showModal();
  }

  function confirmStatusChange(user, nextStatus, title, message, confirmLabel, confirmClass, note = "") {
    openConfirm({
      title,
      message,
      note,
      confirmLabel,
      confirmClass,
      onConfirm: () => updateUserField(
        user.id,
        { status: nextStatus },
        `Đã chuyển "${user.name}" sang trạng thái ${STATUS_LABELS[nextStatus]}.`
      )
    });
  }

  function confirmDeleteUser(user) {
    openConfirm({
      title: "Xóa vĩnh viễn tài khoản",
      message: `Xóa hẳn tài khoản "${user.name}" (${user.email}) khỏi db.json?`,
      note: "Thao tác này không thể hoàn tác. Chỉ áp dụng cho tài khoản đã vô hiệu hóa hoặc bị từ chối.",
      confirmLabel: "Xóa vĩnh viễn",
      confirmClass: "btn-danger",
      onConfirm: async () => {
        try {
          await window.api.delete("users/" + user.id);
          state.users = state.users.filter((u) => u.id !== user.id);
          render();
          notify(`Đã xóa tài khoản "${user.name}".`, "success");
        } catch (error) {
          notify(error.status ? error.message : "Không xóa được tài khoản. Vui lòng thử lại.", "error");
        }
      }
    });
  }

  async function updateUserField(id, patch, successMsg, onError) {
    try {
      const updated = await window.api.patch("users/" + id, patch);
      const idx = state.users.findIndex((u) => u.id === id);
      if (idx >= 0) state.users[idx] = updated || { ...state.users[idx], ...patch };
      render();
      notify(successMsg, "success");
    } catch (error) {
      if (typeof onError === "function") onError();
      notify(error.status ? error.message : "Không cập nhật được dữ liệu. Hãy kiểm tra mock API.", "error");
    }
  }

  function clearFormErrors() {
    $("#form-error").hidden = true;
    $("#form-error").textContent = "";
    ["name", "email", "password", "role", "status", "class"].forEach((k) => {
      const err = $("#err-" + k);
      if (err) err.textContent = "";
    });
    ["user-name", "user-email", "user-password", "user-role", "user-status", "user-class"].forEach((id) => {
      const el = $("#" + id);
      if (el) el.removeAttribute("aria-invalid");
    });
  }

  function setFieldError(inputId, errorId, message) {
    const input = $("#" + inputId);
    const err = $("#" + errorId);
    if (input) input.setAttribute("aria-invalid", "true");
    if (err) err.textContent = message;
  }

  function openUserModal(user = null) {
    clearFormErrors();
    const dialog = $("#user-modal");
    const isEdit = Boolean(user);
    state.editingId = isEdit ? user.id : null;

    $("#user-modal-title").textContent = isEdit ? `Chỉnh sửa tài khoản #${user.id}` : "Thêm tài khoản mới";
    $("#user-id").value = isEdit ? String(user.id) : "";
    $("#user-name").value = isEdit ? (user.name || "") : "";
    $("#user-email").value = isEdit ? (user.email || "") : "";
    $("#user-password").value = "";
    $("#user-password").type = "password";
    $("#btn-toggle-pwd").textContent = "Hiện";
    $("#btn-toggle-pwd").setAttribute("aria-pressed", "false");
    $("#password-label").innerHTML = isEdit ? "Mật khẩu mới (để trống nếu giữ nguyên)" : 'Mật khẩu <span aria-hidden="true">*</span>';
    $("#password-hint").textContent = isEdit
      ? "Để trống nếu không muốn đổi mật khẩu hiện tại."
      : "Tối thiểu 6 ký tự (chỉ dùng cho dữ liệu giả lập cục bộ).";
    $("#user-role").value = isEdit ? (user.role || "student") : "student";
    $("#user-status").value = isEdit ? (user.status || "pending") : "pending";
    $("#user-class").value = isEdit ? (user.classId || "") : "";
    $("#btn-save-user").textContent = isEdit ? "Cập nhật" : "Tạo tài khoản";

    dialog.showModal();
    $("#user-name").focus();
  }

  function validateForm() {
    clearFormErrors();
    const name = $("#user-name").value.trim();
    const email = $("#user-email").value.trim().toLowerCase();
    const password = $("#user-password").value;
    const role = $("#user-role").value;
    const status = $("#user-status").value;
    const classId = $("#user-class").value.trim();
    const isEdit = state.editingId !== null;

    let firstInvalid = null;
    const fail = (inputId, errId, msg) => {
      setFieldError(inputId, errId, msg);
      if (!firstInvalid) firstInvalid = $("#" + inputId);
    };

    if (name.length < 2) {
      fail("user-name", "err-name", "Vui lòng nhập họ tên tối thiểu 2 ký tự.");
    }

    if (!email) {
      fail("user-email", "err-email", "Vui lòng nhập email.");
    } else if (!EMAIL_REGEX.test(email)) {
      fail("user-email", "err-email", "Email chưa đúng định dạng (vd: ten@example.test).");
    } else {
      const duplicate = state.users.some(
        (u) => String(u.email || "").trim().toLowerCase() === email && u.id !== state.editingId
      );
      if (duplicate) {
        fail("user-email", "err-email", "Email này đã tồn tại trong hệ thống.");
      }
    }

    if (!isEdit && password.length < 6) {
      fail("user-password", "err-password", "Mật khẩu phải có tối thiểu 6 ký tự.");
    } else if (isEdit && password && password.length < 6) {
      fail("user-password", "err-password", "Mật khẩu mới phải có tối thiểu 6 ký tự.");
    }

    if (!Object.hasOwn(ROLE_LABELS, role)) {
      fail("user-role", "err-role", "Vai trò không hợp lệ.");
    }

    if (!Object.hasOwn(STATUS_LABELS, status)) {
      fail("user-status", "err-status", "Trạng thái không hợp lệ.");
    }

    if (isEdit) {
      const current = state.users.find((u) => u.id === state.editingId);
      if (current && isLastActiveAdmin(current) && (role !== "admin" || status !== "active")) {
        fail("user-role", "err-role", "Không thể hạ quyền hoặc khóa quản trị viên cuối cùng.");
      }
    }

    if (classId.length > 20) {
      fail("user-class", "err-class", "Mã lớp tối đa 20 ký tự.");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      return null;
    }

    const payload = {
      name,
      email,
      role,
      status,
      classId: classId || null
    };
    if (!isEdit || password) {
      payload.password = password;
    }
    return payload;
  }

  async function handleFormSubmit(event) {
    event.preventDefault();
    if (state.saving) return;
    const payload = validateForm();
    if (!payload) return;

    const isEdit = state.editingId !== null;
    const saveBtn = $("#btn-save-user");
    const formError = $("#form-error");
    state.saving = true;
    saveBtn.disabled = true;
    saveBtn.textContent = "Đang lưu…";

    try {
      if (isEdit) {
        const updated = await window.api.patch("users/" + state.editingId, payload);
        const idx = state.users.findIndex((u) => u.id === state.editingId);
        if (idx >= 0) state.users[idx] = updated || { ...state.users[idx], ...payload };
        notify(`Đã cập nhật tài khoản "${payload.name}".`, "success");
      } else {
        const created = await window.api.post("users", payload);
        state.users.push(created);
        notify(`Đã thêm tài khoản "${payload.name}".`, "success");
      }
      $("#user-modal").close();
      render();
    } catch (error) {
      formError.textContent = error.status
        ? error.message
        : "Không thể lưu tài khoản. Hãy kiểm tra JSON Server rồi thử lại.";
      formError.hidden = false;
    } finally {
      state.saving = false;
      saveBtn.disabled = false;
      saveBtn.textContent = isEdit ? "Cập nhật" : "Tạo tài khoản";
    }
  }

  function clearFilters() {
    state.search = "";
    state.roleFilter = "all";
    state.statusFilter = "all";
    $("#search-input").value = "";
    $("#role-filter").value = "all";
    $("#status-filter").value = "all";
    render();
  }

  function cancelConfirm() {
    const fn = state.confirmCancel;
    state.confirmAction = null;
    state.confirmCancel = null;
    if (typeof fn === "function") fn();
  }

  function bindDialogClose(dialog) {
    dialog.addEventListener("click", (e) => {
      if (e.target === dialog) {
        if (dialog.id === "confirm-modal") cancelConfirm();
        dialog.close();
      }
    });
    dialog.addEventListener("cancel", () => {
      if (dialog.id === "confirm-modal") cancelConfirm();
    });
  }

  function init() {
    if (window.ChemLayout?.mount) {
      window.ChemLayout.mount({
        role: "admin",
        page: "admin-users",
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
    $("#role-filter").addEventListener("change", (e) => {
      state.roleFilter = e.target.value;
      render();
    });
    $("#status-filter").addEventListener("change", (e) => {
      state.statusFilter = e.target.value;
      render();
    });
    $("#sort-select").addEventListener("change", (e) => {
      state.sort = e.target.value;
      render();
    });

    $("#btn-clear-filters").addEventListener("click", clearFilters);
    $("#btn-empty-clear").addEventListener("click", clearFilters);
    $("#btn-refresh").addEventListener("click", loadUsers);
    $("#btn-retry").addEventListener("click", loadUsers);
    $("#btn-add-user").addEventListener("click", () => openUserModal(null));
    $("#btn-empty-add").addEventListener("click", () => openUserModal(null));

    $("#user-form").addEventListener("submit", handleFormSubmit);
    $("#btn-toggle-pwd").addEventListener("click", (e) => {
      const pwd = $("#user-password");
      const show = pwd.type === "password";
      pwd.type = show ? "text" : "password";
      e.currentTarget.textContent = show ? "Ẩn" : "Hiện";
      e.currentTarget.setAttribute("aria-pressed", String(show));
    });

    document.querySelectorAll("[data-close-dialog]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dialog = document.getElementById(btn.dataset.closeDialog);
        if (btn.dataset.closeDialog === "confirm-modal") cancelConfirm();
        if (dialog) dialog.close();
      });
    });

    $("#btn-confirm-ok").addEventListener("click", async () => {
      const action = state.confirmAction;
      state.confirmAction = null;
      state.confirmCancel = null;
      $("#confirm-modal").close();
      if (typeof action === "function") {
        await action();
      }
    });

    bindDialogClose($("#user-modal"));
    bindDialogClose($("#confirm-modal"));

    loadUsers();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
