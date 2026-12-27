/* ChemStudio – SV3 Mockup Interactive Controls (TASK-06) */
(function () {
  const THEME_KEY = "chemstudio-sv3-theme";
  const VIEW_KEY = "chemstudio-sv3-view";

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", next);
    try { localStorage.setItem(THEME_KEY, next); } catch (_) {}
    document.querySelectorAll("[data-action='toggle-theme']").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(next === "dark"));
      if (btn.dataset.labelLight && btn.dataset.labelDark) {
        btn.textContent = next === "dark" ? btn.dataset.labelDark : btn.dataset.labelLight;
      }
    });
    const darkToggle = document.querySelector("#dark-mode-toggle");
    if (darkToggle) darkToggle.checked = next === "dark";
  }

  function applyView(view) {
    const next = view === "wireframe" ? "wireframe" : "mockup";
    document.body.setAttribute("data-view", next);
    try { localStorage.setItem(VIEW_KEY, next); } catch (_) {}
    document.querySelectorAll("[data-set-view]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setView === next));
    });
  }

  function applyViewport(vp) {
    const next = vp === "mobile" ? "mobile" : "desktop";
    document.body.setAttribute("data-viewport", next);
    document.querySelectorAll("[data-set-viewport]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.setViewport === next));
    });
  }

  function applyState(state) {
    const panels = document.querySelectorAll("[data-state-panel]");
    if (!panels.length) return;
    panels.forEach((panel) => {
      const states = (panel.dataset.statePanel || "").split(/\s+/);
      panel.classList.toggle("is-visible", states.includes(state));
    });
    document.querySelectorAll("[data-set-state]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.setState === state);
      btn.setAttribute("aria-pressed", String(btn.dataset.setState === state));
    });
  }

  let toastTimer = null;
  window.showMockToast = function (message, kind) {
    let toast = document.querySelector("#mock-toast");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "mock-toast";
      toast.className = "toast";
      toast.setAttribute("role", "status");
      toast.setAttribute("aria-live", "polite");
      document.body.appendChild(toast);
    }
    toast.className = "toast is-open" + (kind ? " toast--" + kind : "");
    toast.textContent = message;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-open");
    }, 3200);
  };

  window.openMockModal = function (title, message, confirmLabel, onConfirm) {
    const backdrop = document.querySelector("#mock-modal");
    if (!backdrop) return;
    backdrop.querySelector("[data-modal-title]").textContent = title;
    backdrop.querySelector("[data-modal-message]").textContent = message;
    const confirmBtn = backdrop.querySelector("[data-modal-confirm]");
    confirmBtn.textContent = confirmLabel || "Xác nhận";
    confirmBtn.onclick = function () {
      backdrop.classList.remove("is-open");
      if (typeof onConfirm === "function") onConfirm();
    };
    backdrop.classList.add("is-open");
  };

  function closeMockModal() {
    const backdrop = document.querySelector("#mock-modal");
    if (backdrop) backdrop.classList.remove("is-open");
  }

  document.addEventListener("DOMContentLoaded", function () {
    let savedTheme = "light";
    let savedView = "mockup";
    try {
      savedTheme = localStorage.getItem(THEME_KEY) || "light";
      savedView = localStorage.getItem(VIEW_KEY) || "mockup";
    } catch (_) {}

    applyTheme(savedTheme);
    applyView(savedView);
    applyViewport("desktop");
    applyState("default");

    document.querySelectorAll("[data-action='toggle-theme']").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cur = document.documentElement.getAttribute("data-theme") || "light";
        applyTheme(cur === "dark" ? "light" : "dark");
      });
    });

    const darkToggle = document.querySelector("#dark-mode-toggle");
    if (darkToggle) {
      darkToggle.addEventListener("change", () => {
        applyTheme(darkToggle.checked ? "dark" : "light");
        window.showMockToast(
          darkToggle.checked ? "Đã bật chế độ tối." : "Đã chuyển về chế độ sáng.",
          "success"
        );
      });
    }

    document.querySelectorAll("[data-set-view]").forEach((btn) => {
      btn.addEventListener("click", () => applyView(btn.dataset.setView));
    });

    document.querySelectorAll("[data-set-viewport]").forEach((btn) => {
      btn.addEventListener("click", () => applyViewport(btn.dataset.setViewport));
    });

    document.querySelectorAll("[data-set-state]").forEach((btn) => {
      btn.addEventListener("click", () => applyState(btn.dataset.setState));
    });

    // Mobile drawer
    const drawer = document.querySelector("#mobile-drawer");
    document.querySelectorAll("[data-action='open-drawer']").forEach((btn) => {
      btn.addEventListener("click", () => drawer && drawer.classList.add("is-open"));
    });
    document.querySelectorAll("[data-action='close-drawer']").forEach((btn) => {
      btn.addEventListener("click", () => drawer && drawer.classList.remove("is-open"));
    });

    // Modal close
    document.querySelectorAll("[data-modal-close]").forEach((btn) => {
      btn.addEventListener("click", closeMockModal);
    });
    const modal = document.querySelector("#mock-modal");
    if (modal) {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closeMockModal();
      });
    }

    // Generic demo toast buttons
    document.querySelectorAll("[data-toast]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (el.tagName === "A") e.preventDefault();
        window.showMockToast(el.dataset.toast, el.dataset.toastKind || "success");
      });
    });

    // Generic confirm buttons
    document.querySelectorAll("[data-confirm-title]").forEach((el) => {
      el.addEventListener("click", () => {
        window.openMockModal(
          el.dataset.confirmTitle,
          el.dataset.confirmMessage || "Bạn chắc chắn muốn thực hiện thao tác này?",
          el.dataset.confirmOk || "Xác nhận",
          () => window.showMockToast(el.dataset.confirmToast || "Đã cập nhật dữ liệu (mô phỏng).", el.dataset.confirmKind || "success")
        );
      });
    });

    // Demo form submit prevention
    document.querySelectorAll("form[data-demo-form]").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const targetState = form.dataset.submitState;
        if (targetState) applyState(targetState);
        window.showMockToast(form.dataset.submitMessage || "Đã xử lý biểu mẫu (dữ liệu mô phỏng).", "success");
      });
    });
  });
})();
