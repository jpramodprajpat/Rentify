// Real login/signup handlers (uses API; no demo fallback)
(function () {
  //const API_BASE = window.__API_URL__ || ""; // leave empty for same-origin (e.g. served from http://localhost:4000)
  const API_BASE = "http://localhost:4000";

  // Safe JSON parse helper
  function safeParse(str) {
    try {
      return JSON.parse(str);
    } catch (e) {
      return null;
    }
  }

  // Reusable alert helper (uses shared UI toasts)
  function showAlert(type, message) {
    if (typeof window.showToast === "function") {
      window.showToast(message, type);
      return;
    }
    const container = document.getElementById("toast-container");
    if (!container) return;
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  }

  // LOGIN
  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    console.log("✅ Login form found and handler attached");

    loginForm.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = document.getElementById("login-email")?.value?.trim();
      const password = document.getElementById("login-password")?.value;

      if (!email || !password) {
        showAlert("warning", "Please enter both email and password.");
        return;
      }

      try {
        const resp = await fetch(`${API_BASE}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email, password }),
        });

        const data = await resp.json().catch(() => ({}));

        if (!resp.ok) {
          const errMsg =
            data && data.error
              ? data.error
              : `Login failed (status ${resp.status})`;
          showAlert("error", errMsg);
          return;
        }

        if (!data.token || !data.user) {
          showAlert("error", "Invalid response from server.");
          return;
        }

        // Save token and user (you can move to cookies later)
        localStorage.setItem("rentify_token", data.token);
        localStorage.setItem("rentify_user", JSON.stringify(data.user));

        showAlert("success", "Login successful — redirecting...");
        // reinitialize profile if available
        if (typeof window.reinitializeProfile === "function")
          window.reinitializeProfile();

        // Redirect logic (same as before)
        const role = data.user.role;
        const redirectAfter = localStorage.getItem("redirect_after_login");

        setTimeout(() => {
          if (redirectAfter) {
            localStorage.removeItem("redirect_after_login");
            window.location.href = redirectAfter;
            return;
          }
          if (role === "owner") window.location.href = "property_admin.html";
          else if (role === "admin") window.location.href = "admin.html";
          else window.location.href = "index.html";
        }, 800);
      } catch (err) {
        console.error("Login error", err);
        showAlert(
          "error",
          "Network error. Please check your connection and try again."
        );
      }
    });
  } else {
    console.log("⚠️ No login form found");
  }
  function smoothRedirect(url) {
    document.body.classList.add("page-fade-out");

    setTimeout(() => {
      window.location.href = url;
    }, 350);
  }

  // SIGNUP
  // const signupForm =
  //   document.getElementById("signup-form") ||
  //   document.getElementById("signupForm");
  // if (signupForm) {
  //   signupForm.addEventListener("submit", async (e) => {
  //     e.preventDefault();

  //     // Collect fields (adjust if your signup form field names differ)
  //     const firstName =
  //       document.getElementById("signup-firstName")?.value?.trim() ||
  //       document.getElementById("firstName")?.value?.trim();
  //     const lastName =
  //       document.getElementById("signup-lastName")?.value?.trim() ||
  //       document.getElementById("lastName")?.value?.trim();
  //     const email =
  //       document.getElementById("signup-email")?.value?.trim() ||
  //       document.getElementById("email")?.value?.trim();
  //     const phone =
  //       document.getElementById("signup-phone")?.value?.trim() || "";
  //     const password =
  //       document.getElementById("signup-password")?.value ||
  //       document.getElementById("password")?.value ||
  //       "";
  //     const role =
  //       document.querySelector('input[name="role"]')?.value ||
  //       document.getElementById("signup-role")?.value ||
  //       "tenant";

  //     // Basic client validation
  //     if (!firstName || !lastName || !email || !password) {
  //       showAlert(
  //         "warning",
  //         "Please fill all required fields (first name, last name, email, password)."
  //       );
  //       return;
  //     }
  //     if (password.length < 6) {
  //       showAlert("warning", "Password must be at least 6 characters.");
  //       return;
  //     }

  //     try {
  //       const resp = await fetch(`${API_BASE}/api/auth/signup`, {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({
  //           firstName,
  //           lastName,
  //           email,
  //           phone,
  //           password,
  //           role,
  //         }),
  //       });

  //       const data = await resp.json().catch(() => ({}));

  //       if (!resp.ok) {
  //         const errMsg =
  //           data && data.error
  //             ? data.error
  //             : `Signup failed (status ${resp.status})`;
  //         showAlert("error", errMsg);
  //         return;
  //       }

  //       if (!data.token || !data.user) {
  //         showAlert("error", "Invalid response from server.");
  //         return;
  //       }

  //       // Save token and user
  //       localStorage.setItem("rentify_token", data.token);
  //       localStorage.setItem("rentify_user", JSON.stringify(data.user));

  //       showAlert("success", "Account created — redirecting...");
  //       if (typeof window.reinitializeProfile === "function")
  //         window.reinitializeProfile();

  //       setTimeout(() => {
  //         window.location.href = "index.html";
  //       }, 800);
  //     } catch (err) {
  //       console.error("Signup error", err);
  //       showAlert("error", "Network error. Please try again.");
  //     }
  //   });
  // }

  // LIST PROPERTY FORM (kept as demo behaviour for now — server-side listing needs form fields & API)
  const listForm = document.getElementById("list-property-form");
  if (listForm) {
    listForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showAlert("success", "Property listed (demo).");
      listForm.reset();
      window.location.href = "index.html";
    });
  }
})();
