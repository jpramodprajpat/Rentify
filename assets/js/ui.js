(function () {
  const theme = {
    success: { icon: "fa-check-circle", accent: "#16a34a" },
    error: { icon: "fa-times-circle", accent: "#ef4444" },
    warning: { icon: "fa-exclamation-triangle", accent: "#f59e0b" },
    info: { icon: "fa-info-circle", accent: "#06b6d4" },
  };

  function injectStyles() {
    if (document.getElementById("rentify-ui-styles")) return;
    const style = document.createElement("style");
    style.id = "rentify-ui-styles";
    style.textContent = `
      #rentify-toast-stack {
        position: fixed;
        top: 18px;
        right: 18px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        z-index: 5000;
        pointer-events: none;
      }
      .rentify-toast {
        min-width: 260px;
        max-width: 360px;
        padding: 14px 16px;
        border-radius: 14px;
        background: #0f172a;
        color: #f8fafc;
        box-shadow: 0 15px 40px rgba(0, 0, 0, 0.25);
        display: grid;
        grid-template-columns: 24px 1fr auto;
        gap: 10px;
        align-items: center;
        transform: translateY(-8px);
        opacity: 0;
        transition: transform 0.25s ease, opacity 0.25s ease;
        pointer-events: auto;
      }
      .rentify-toast.show {
        transform: translateY(0);
        opacity: 1;
      }
      .rentify-toast .toast-icon {
        font-size: 18px;
      }
      .rentify-toast .toast-message {
        font-weight: 600;
        line-height: 1.35;
      }
      .rentify-toast .toast-close {
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 16px;
        padding: 4px;
      }
      .rentify-toast.success { border-left: 4px solid #16a34a; }
      .rentify-toast.error { border-left: 4px solid #ef4444; }
      .rentify-toast.warning { border-left: 4px solid #f59e0b; }
      .rentify-toast.info { border-left: 4px solid #06b6d4; }

      .rentify-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.45);
        backdrop-filter: blur(3px);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 4000;
        opacity: 0;
        transition: opacity 0.25s ease;
      }
      .rentify-backdrop.show { opacity: 1; }
      .rentify-confirm {
        background: #fff;
        color: #0f172a;
        padding: 22px;
        border-radius: 16px;
        max-width: 420px;
        width: 92vw;
        box-shadow: 0 25px 60px rgba(0, 0, 0, 0.18);
      }
      .rentify-confirm h3 {
        margin: 0 0 8px 0;
        font-size: 18px;
      }
      .rentify-confirm p {
        margin: 0 0 18px 0;
        color: #475569;
      }
      .rentify-confirm .actions {
        display: flex;
        justify-content: flex-end;
        gap: 10px;
      }
      .rentify-btn {
        border: none;
        padding: 10px 16px;
        border-radius: 10px;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.15s ease, box-shadow 0.15s ease;
      }
      .rentify-btn:hover { transform: translateY(-1px); }
      .rentify-btn.primary {
        background: linear-gradient(135deg, #14b8a6, #06b6d4);
        color: #fff;
        box-shadow: 0 12px 30px rgba(20, 184, 166, 0.35);
      }
      .rentify-btn.ghost {
        background: #e2e8f0;
        color: #0f172a;
      }
      @media (max-width: 640px) {
        #rentify-toast-stack { left: 12px; right: 12px; }
        .rentify-toast { width: 100%; max-width: none; }
      }
    `;
    document.head.appendChild(style);
  }

  function ensureToastStack() {
    let stack = document.getElementById("rentify-toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.id = "rentify-toast-stack";
      document.body.appendChild(stack);
    }
    return stack;
  }

  function showToast(message, type = "info", duration = 3200) {
    injectStyles();
    const stack = ensureToastStack();
    const tone = theme[type] ? type : "info";
    const toast = document.createElement("div");
    toast.className = `rentify-toast ${tone}`;
    toast.innerHTML = `
      <i class="fas ${theme[tone].icon} toast-icon" style="color:${theme[tone].accent}"></i>
      <div class="toast-message">${message}</div>
      <button class="toast-close" aria-label="Close">&times;</button>
    `;
    stack.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add("show"));

    const remove = () => {
      toast.classList.remove("show");
      setTimeout(() => toast.remove(), 220);
    };

    const closeBtn = toast.querySelector(".toast-close");
    closeBtn?.addEventListener("click", remove);
    setTimeout(remove, duration);
  }

  function showConfirm({
    title = "Are you sure?",
    message = "",
    confirmText = "Confirm",
    cancelText = "Cancel",
  } = {}) {
    injectStyles();
    return new Promise((resolve) => {
      const backdrop = document.createElement("div");
      backdrop.className = "rentify-backdrop";
      backdrop.innerHTML = `
        <div class="rentify-confirm" role="dialog" aria-live="polite">
          <h3>${title}</h3>
          <p>${message}</p>
          <div class="actions">
            <button class="rentify-btn ghost" data-action="cancel">${cancelText}</button>
            <button class="rentify-btn primary" data-action="confirm">${confirmText}</button>
          </div>
        </div>
      `;
      document.body.appendChild(backdrop);
      requestAnimationFrame(() => backdrop.classList.add("show"));

      const cleanup = (result) => {
        backdrop.classList.remove("show");
        setTimeout(() => backdrop.remove(), 200);
        resolve(result);
      };

      backdrop.addEventListener("click", (e) => {
        if (e.target === backdrop) cleanup(false);
      });
      backdrop.querySelector("[data-action='cancel']").onclick = () => cleanup(false);
      backdrop.querySelector("[data-action='confirm']").onclick = () => cleanup(true);
      document.addEventListener(
        "keydown",
        function esc(e) {
          if (e.key === "Escape") {
            cleanup(false);
            document.removeEventListener("keydown", esc);
          }
        },
        { once: true }
      );
    });
  }

  // Make helpers global
  window.RentifyUI = { toast: showToast, confirm: showConfirm };
  window.showToast = showToast;
  window.showConfirm = showConfirm;

  // Soft override alert to use toasts (non-blocking)
  const nativeAlert = window.alert;
  window.alert = function (msg) {
    try {
      showToast(msg, "info");
    } catch (e) {
      nativeAlert(msg);
    }
  };
})();

