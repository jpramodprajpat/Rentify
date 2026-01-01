// Shared JS for all pages: toggles, simple UI behaviours, and demo data rendering

// Dark mode toggle (persist) — applies to all public pages
(function () {
  const toggles = document.querySelectorAll(
    "#dark-mode-toggle, #dark-mode-toggle-2, #themeToggle"
  );
  const body = document.body;
  const root = document.documentElement;

  // Inject minimal modal dark styles so all modals respond
  (function ensureModalStyles() {
    const id = "global-dark-modal-styles";
    if (document.getElementById(id)) return;
    const style = document.createElement("style");
    style.id = id;
    style.textContent = `
      html[data-theme="dark"] #property-details-modal > div,
      body.dark-mode #property-details-modal > div { background:#1f2937 !important; color:#f9fafb !important; }
      html[data-theme="dark"] #admin-prop-details > div,
      body.dark-mode #admin-prop-details > div { background:#1f2937 !important; color:#f9fafb !important; }
      html[data-theme="dark"] #owner-profile-modal > div,
      body.dark-mode #owner-profile-modal > div { background:#1f2937 !important; color:#f9fafb !important; }
    `;
    document.head.appendChild(style);
  })();

  function applyDark(on) {
    if (on) {
      body.classList.add("dark");
      body.classList.add("dark-mode"); // for pages using .dark-mode
      root.setAttribute("data-theme", "dark"); // for pages using CSS variables
      // Also add dark mode to html element for better compatibility
      root.classList.add("dark-mode");
    } else {
      body.classList.remove("dark");
      body.classList.remove("dark-mode");
      root.removeAttribute("data-theme");
      root.classList.remove("dark-mode");
    }
    toggles.forEach((t) => {
      const i = t && t.querySelector && t.querySelector("i");
      if (i) {
        i.classList.remove(on ? "fa-moon" : "fa-sun");
        i.classList.add(on ? "fa-sun" : "fa-moon");
      }
    });
  }

  // Initialize from localStorage
  const savedTheme = localStorage.getItem("theme");
  const isDark = savedTheme === "dark";
  applyDark(isDark);

  // Wire up all toggles
  toggles.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      const currentTheme = localStorage.getItem("theme");
      const isCurrentlyDark = currentTheme === "dark";
      const newTheme = isCurrentlyDark ? "light" : "dark";
      localStorage.setItem("theme", newTheme);
      applyDark(!isCurrentlyDark);
    });
  });
})();

// Mobile menus (basic)
(function () {
  const mobileBtns = [
    { btnId: "mobile-menu-btn", menuId: "mobile-menu" },
    { btnId: "mobile-menu-btn-2", menuId: "mobile-menu" },
    { btnId: "mobile-menu-btn-3", menuId: "mobile-menu" },
    { btnId: "mobile-menu-btn-4", menuId: "mobile-menu" },
  ];
  mobileBtns.forEach((pair) => {
    const b = document.getElementById(pair.btnId);
    const m = document.getElementById(pair.menuId);
    if (b && m) b.addEventListener("click", () => m.classList.toggle("hidden"));
  });
})();

// Simple contact form handler
(function () {
  const contactForm = document.getElementById("contact-form");
  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      alert("Thanks! Your message was received (demo).");
      contactForm.reset();
    });
  }
})();

// Universal Profile Button System - Works on ALL pages
(function () {
  // Initialize profile button on all pages when DOM is ready
  document.addEventListener("DOMContentLoaded", function () {
    initializeProfileButton();
  });

  // Also initialize when localStorage changes (for immediate login updates)
  window.addEventListener("storage", function (e) {
    if (e.key === "rentify_user") {
      console.log("🔄 User data changed, reinitializing profile button");
      setTimeout(initializeProfileButton, 100);
    }
  });

  // Public function to manually reinitialize (called after login/signup)
  window.reinitializeProfile = function () {
    console.log("🔄 Manually reinitializing profile button");
    setTimeout(initializeProfileButton, 100);
  };

  function initializeProfileButton() {
    try {
      // Check if user is logged in
      const userStr = localStorage.getItem("rentify_user");
      if (!userStr) return; // User not logged in, don't show profile

      const user = JSON.parse(userStr);
      const navActions = document.querySelector(".nav-actions");
      if (!navActions) return; // No nav-actions container found

      // Generate user initials
      const firstName = (user.firstName || "").trim();
      const lastName = (user.lastName || "").trim();
      const initials =
        (firstName.charAt(0) + lastName.charAt(0)).toUpperCase() || "U";

      // Remove existing Login/Signup buttons if they exist
      const loginBtn = navActions.querySelector('a[href="login.html"]');
      const signupBtn = navActions.querySelector('a[href="signup.html"]');
      if (loginBtn) loginBtn.remove();
      if (signupBtn) signupBtn.remove();

      // Create profile button
      const profileBtn = document.createElement("button");
      profileBtn.id = "user-profile-btn";
      profileBtn.setAttribute("aria-label", "User Profile");
      profileBtn.className = "profile-btn";
      profileBtn.textContent = initials;
      profileBtn.title = `${firstName} ${lastName} (${user.email})`;

      // Add profile button styles
      profileBtn.style.cssText = `
        width: 45px;
        height: 45px;
        border-radius: 50%;
        background: linear-gradient(135deg, #14b8a6, #06b6d4);
        color: white;
        font-weight: 700;
        font-size: 16px;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3);
        transition: all 0.3s ease;
        flex-shrink: 0;
      `;

      // Add hover effect
      profileBtn.addEventListener("mouseenter", function () {
        this.style.transform = "scale(1.05)";
        this.style.boxShadow = "0 6px 18px rgba(20, 184, 166, 0.4)";
      });

      profileBtn.addEventListener("mouseleave", function () {
        this.style.transform = "scale(1)";
        this.style.boxShadow = "0 4px 12px rgba(20, 184, 166, 0.3)";
      });

      // Add click handler to show profile modal
      profileBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        showProfileModal(user, initials);
      });

      // Append profile button to nav actions
      navActions.appendChild(profileBtn);
    } catch (error) {
      console.warn("Error initializing profile button:", error);
    }
  }

  function showProfileModal(user, initials) {
    // Remove existing modal if any
    const existingModal = document.getElementById("profile-modal");
    if (existingModal) existingModal.remove();

    // Create modal overlay
    const modal = document.createElement("div");
    modal.id = "profile-modal";
    modal.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(4px);
      opacity: 0;
      transition: opacity 0.3s ease;
    `;

    // Create modal content
    const fullName =
      `${user.firstName || ""} ${user.lastName || ""}`.trim() || "User";
    const userEmail = user.email || "No email";
    const userRole = user.role || "tenant";

    modal.innerHTML = `
      <div style="
        background: white;
        border-radius: 20px;
        padding: 0;
        max-width: 420px;
        width: 90%;
        max-height: 90vh;
        overflow: auto;
        box-shadow: 0 25px 50px rgba(0, 0, 0, 0.25);
        transform: translateY(20px);
        transition: transform 0.3s ease;
      ">
        <!-- Header -->
        <div style="
          padding: 24px 24px 20px 24px;
          border-bottom: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: space-between;
        ">
          <div style="display: flex; align-items: center; gap: 15px;">
            <div style="
              width: 50px;
              height: 50px;
              border-radius: 50%;
              background: linear-gradient(135deg, #14b8a6, #06b6d4);
              color: white;
              font-weight: 700;
              font-size: 18px;
              display: flex;
              align-items: center;
              justify-content: center;
              box-shadow: 0 4px 12px rgba(20, 184, 166, 0.3);
            ">${initials}</div>
            <div>
              <div style="font-size: 18px; font-weight: 700; color: #1f2937; margin-bottom: 4px;">${fullName}</div>
              <div style="font-size: 14px; color: #6b7280;">${userEmail}</div>
              <div style="font-size: 12px; color: #14b8a6; font-weight: 600; text-transform: uppercase; margin-top: 2px;">${userRole}</div>
            </div>
          </div>
          <button id="close-profile-modal" style="
            background: none;
            border: none;
            font-size: 28px;
            color: #9ca3af;
            cursor: pointer;
            padding: 5px;
            line-height: 1;
            transition: color 0.2s ease;
          " title="Close">&times;</button>
        </div>
        
        <!-- Menu Items -->
        <div style="padding: 8px 0;">
          <button class="profile-menu-item" data-action="properties" style="
            width: 100%;
            text-align: left;
            padding: 16px 24px;
            border: none;
            background: white;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: background-color 0.2s ease;
            font-size: 15px;
            color: #374151;
          ">
            <i class="fas fa-building" style="color: #14b8a6; width: 16px;"></i>
            ${userRole === "owner" ? "Manage Properties" : "My Bookings"}
          </button>
          
          <button class="profile-menu-item" data-action="profile" style="
            width: 100%;
            text-align: left;
            padding: 16px 24px;
            border: none;
            background: white;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: background-color 0.2s ease;
            font-size: 15px;
            color: #374151;
          ">
            <i class="fas fa-user-edit" style="color: #14b8a6; width: 16px;"></i>
            Edit Profile
          </button>
          
          <button class="profile-menu-item" data-action="settings" style="
            width: 100%;
            text-align: left;
            padding: 16px 24px;
            border: none;
            background: white;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: background-color 0.2s ease;
            font-size: 15px;
            color: #374151;
          ">
            <i class="fas fa-cog" style="color: #14b8a6; width: 16px;"></i>
            Settings & Notifications
          </button>
          
          <button class="profile-menu-item" data-action="help" style="
            width: 100%;
            text-align: left;
            padding: 16px 24px;
            border: none;
            background: white;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: background-color 0.2s ease;
            font-size: 15px;
            color: #374151;
          ">
            <i class="fas fa-question-circle" style="color: #14b8a6; width: 16px;"></i>
            Help & Support
          </button>

          <!-- Messages removed -->
          
          <div style="border-top: 1px solid #e5e7eb; margin: 8px 0;"></div>
          
          <button class="profile-menu-item" data-action="logout" style="
            width: 100%;
            text-align: left;
            padding: 16px 24px;
            border: none;
            background: white;
            display: flex;
            align-items: center;
            gap: 12px;
            cursor: pointer;
            transition: background-color 0.2s ease;
            font-size: 15px;
            color: #dc2626;
          ">
            <i class="fas fa-sign-out-alt" style="color: #dc2626; width: 16px;"></i>
            Logout
          </button>
        </div>
        
        <!-- Footer -->
        <div style="
          padding: 20px 24px;
          border-top: 1px solid #e5e7eb;
          background: #f9fafb;
          display: flex;
          justify-content: space-between;
          align-items: center;
        ">
          <div style="font-size: 12px; color: #6b7280;">Rentify v2.0</div>
          <button id="logout-btn" style="
            background: linear-gradient(135deg, #14b8a6, #06b6d4);
            color: white;
            border: none;
            padding: 10px 20px;
            border-radius: 8px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.3s ease;
            font-size: 14px;
          ">Logout</button>
        </div>
      </div>
    `;

    // Add modal to page
    document.body.appendChild(modal);

    // Animate modal in
    requestAnimationFrame(() => {
      modal.style.opacity = "1";
      const content = modal.querySelector("div");
      content.style.transform = "translateY(0)";
    });

    // Add hover effects to menu items
    const menuItems = modal.querySelectorAll(".profile-menu-item");
    menuItems.forEach((item) => {
      item.addEventListener("mouseenter", function () {
        this.style.backgroundColor = "#f3f4f6";
      });
      item.addEventListener("mouseleave", function () {
        this.style.backgroundColor = "white";
      });
    });

    // Add logout hover effect
    const logoutBtn = modal.querySelector("#logout-btn");
    logoutBtn.addEventListener("mouseenter", function () {
      this.style.transform = "translateY(-2px)";
      this.style.boxShadow = "0 8px 25px rgba(20, 184, 166, 0.3)";
    });
    logoutBtn.addEventListener("mouseleave", function () {
      this.style.transform = "translateY(0)";
      this.style.boxShadow = "none";
    });

    // Event listeners
    const closeBtn = modal.querySelector("#close-profile-modal");
    closeBtn.addEventListener("click", closeModal);
    closeBtn.addEventListener("mouseenter", function () {
      this.style.color = "#374151";
    });
    closeBtn.addEventListener("mouseleave", function () {
      this.style.color = "#9ca3af";
    });

    // Close on overlay click
    modal.addEventListener("click", function (e) {
      if (e.target === modal) closeModal();
    });

    // Close on Escape key
    const handleEscape = function (e) {
      if (e.key === "Escape") {
        closeModal();
        document.removeEventListener("keydown", handleEscape);
      }
    };
    document.addEventListener("keydown", handleEscape);

    // Menu item actions
    modal
      .querySelector('[data-action="properties"]')
      .addEventListener("click", function () {
        closeModal();
        if (userRole === "owner" || userRole === "admin") {
          window.location.href = "property_admin.html";
        } else {
          // For regular users, go to a bookings page or show message
          window.location.href = "index.html";
          setTimeout(() => alert("Your bookings section coming soon!"), 500);
        }
      });

    modal
      .querySelector('[data-action="profile"]')
      .addEventListener("click", function () {
        closeModal();
        alert("Profile editing feature coming soon!");
      });

    modal
      .querySelector('[data-action="settings"]')
      .addEventListener("click", function () {
        closeModal();
        alert("Settings & notifications feature coming soon!");
      });

    modal
      .querySelector('[data-action="help"]')
      .addEventListener("click", function () {
        closeModal();
        window.location.href = "contact.html";
      });

    // Messages removed

    // Logout menu item (in the menu section)
    // modal.querySelector('[data-action="logout"]').addEventListener('click', function() {
    //   if (confirm('Are you sure you want to logout?')) {
    //     localStorage.removeItem('rentify_token');
    //     localStorage.removeItem('rentify_user');
    //     closeModal();
    //     alert('✅ Successfully logged out!');
    //     setTimeout(() => {
    //       window.location.href = 'index.html';
    //     }, 500);
    //   }
    // });
    modal
      .querySelector('[data-action="logout"]')
      .addEventListener("click", async function () {
        const ok = window.showConfirm
          ? await window.showConfirm({
              title: "Log out?",
              message: "You will be signed out from Rentify.",
              confirmText: "Logout",
            })
          : confirm("Are you sure you want to logout?");
        if (!ok) return;

        localStorage.removeItem("rentify_token");
        localStorage.removeItem("rentify_user");
        closeModal();
        if (window.showToast) window.showToast("Logged out successfully", "success");
        window.location.href = "index.html";
      });

    // Logout button (in the footer)
    logoutBtn.addEventListener("click", async function () {
      const ok = window.showConfirm
        ? await window.showConfirm({
            title: "Log out?",
            message: "You will be signed out from Rentify.",
            confirmText: "Logout",
          })
        : confirm("Are you sure you want to logout?");
      if (!ok) return;

      localStorage.removeItem("rentify_token");
      localStorage.removeItem("rentify_user");
      closeModal();
      if (window.showToast) window.showToast("Logged out successfully", "success");
      setTimeout(() => {
        window.location.href = "index.html";
      }, 300);
    });

    function closeModal() {
      modal.style.opacity = "0";
      const content = modal.querySelector("div");
      content.style.transform = "translateY(20px)";
      setTimeout(() => {
        if (modal.parentNode) modal.remove();
        document.removeEventListener("keydown", handleEscape);
      }, 300);
    }
  }
})();

// Messages modal and chat API removed
// Demo property data and rendering on index (disabled by default; enable by setting data-enable-demo-index on <body>)
(function () {
  if (!document.body || !document.body.hasAttribute("data-enable-demo-index"))
    return;
  const properties = [
    {
      id: 1,
      title: "Cozy PG for Girls near University",
      type: "PG",
      location: "Mansarovar, Jaipur",
      price: 7500,
      bedrooms: "1",
      gender: "girls",
      rating: 4.5,
      image:
        "https://images.unsplash.com/photo-1570129477490-ba58b8923023?q=80&w=800&auto=format&fit=crop",
      amenities: ["wifi", "food", "furnished"],
      description: "Comfortable PG close to campus",
      contact: "+91 98765 11111",
    },
    {
      id: 2,
      title: "Modern 2BHK Apartment in Vaishali Nagar",
      type: "apartment",
      location: "Vaishali Nagar, Jaipur",
      price: 18000,
      bedrooms: "2",
      gender: "any",
      rating: 4.8,
      image:
        "https://images.unsplash.com/photo-1580582932707-52c5ee388f7d?q=80&w=800&auto=format&fit=crop",
      amenities: ["wifi", "ac", "parking", "gym"],
      description: "2BHK for professionals",
      contact: "+91 98765 22222",
    },
    {
      id: 3,
      title: "Budget-Friendly Hostel for Boys, C-Scheme",
      type: "hostel",
      location: "C-Scheme, Jaipur",
      price: 5000,
      bedrooms: "1",
      gender: "boys",
      rating: 3.9,
      image:
        "https://images.unsplash.com/photo-1540518614846-7eded433c640?q=80&w=800&auto=format&fit=crop",
      amenities: ["wifi", "food"],
      description: "Affordable hostel",
      contact: "+91 98765 33333",
    },
    // ... can add more
  ];

  function getListingsGrid() {
    return document.getElementById("listings-grid");
  }
  function renderProperties(filtered) {
    const grid = getListingsGrid();
    if (!grid) return;
    grid.innerHTML = "";
    const countEl = document.querySelector("#results-count strong");
    if (countEl) countEl.textContent = filtered.length;
    if (filtered.length === 0) {
      grid.innerHTML =
        '<p class="col-span-full text-center text-gray-600 text-lg py-8">No properties found.</p>';
      return;
    }
    const fallbackSvg = encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='400'><rect width='100%' height='100%' fill='%23e5e7eb'/><text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' fill='%239ca3af' font-family='Inter, sans-serif' font-size='24'>Image unavailable</text></svg>`
    );
    const fallbackSrc = `data:image/svg+xml;charset=utf-8,${fallbackSvg}`;
    filtered.forEach((p) => {
      const card = document.createElement("div");
      card.className =
        "bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden scale-hover fade-in cursor-pointer";
      card.innerHTML = `
        <img src="${p.image}" alt="${p.title}" class="w-full h-44 object-cover" onerror="this.onerror=null;this.src='${fallbackSrc}';">
        <div class="p-4">
          <div class="flex justify-between items-start">
            <h3 class="font-semibold text-lg">${p.title}</h3>
            <div class="text-teal-600 font-bold">₹${p.price}</div>
          </div>
          <div class="text-sm text-gray-500 mt-1">${p.location} • ${p.bedrooms} BHK</div>
          <p class="text-sm text-gray-600 mt-3">${p.description}</p>
          <div class="flex items-center justify-between mt-4">
            <div class="text-sm text-gray-600">Rating: ${p.rating} ★</div>
            <a href="contact.html" class="text-sm btn-primary px-3 py-2 rounded text-white">Contact</a>
          </div>
        </div>
      `;
      grid.appendChild(card);
      // Double fallback system
      const imgEl = card.querySelector("img");
      if (imgEl) {
        imgEl.addEventListener(
          "error",
          function () {
            if (this.src !== fallbackSrc) {
              this.src = fallbackSrc;
            }
          },
          { once: true }
        );
        // Check if image loads immediately
        if (imgEl.complete && imgEl.naturalWidth === 0) {
          imgEl.src = fallbackSrc;
        }
      }
    });
  }

  // Try to load real properties from API; fallback to demo list
  (async () => {
    try {
      const resp = await fetch("http://localhost:4000/api/properties");
      if (resp.ok) {
        const data = await resp.json();
        const apiItems = Array.isArray(data.items) ? data.items : [];
        const mapped = apiItems.map((it) => ({
          id: it._id,
          title: it.title || "Property",
          type: it.type || "PG",
          location: [it.address, it.city].filter(Boolean).join(", ") || "—",
          price: it.rent || 0,
          bedrooms: it.bedrooms || "1",
          gender: it.gender || "any",
          rating: 4.5,
          image:
            Array.isArray(it.images) && it.images[0]
              ? it.images[0]
              : "https://images.unsplash.com/photo-1570129477490-ba58b8923023?q=80&w=800&auto=format&fit=crop",
          amenities: Array.isArray(it.amenities) ? it.amenities : [],
          description: it.description || "",
          contact: it.contactPhone || "",
        }));
        if (mapped.length) {
          renderProperties(mapped);
        } else {
          renderProperties(properties);
        }
      } else {
        renderProperties(properties);
      }
    } catch (e) {
      renderProperties(properties);
    }
  })();

  // Quick search button (filter by fields)
  const searchBtn = document.getElementById("search-btn");
  if (searchBtn) {
    searchBtn.addEventListener("click", () => {
      const loc =
        document.getElementById("search-location")?.value?.toLowerCase() || "";
      const type = document.getElementById("quick-type")?.value || "";
      const budget = document.getElementById("quick-budget")?.value || "";
      let [minB, maxB] = [0, Infinity];
      if (budget) {
        const parts = budget.split("-");
        minB = Number(parts[0]) || 0;
        maxB = parts[1] ? Number(parts[1]) : Infinity;
      }
      const filtered = properties.filter((p) => {
        if (type && p.type.toLowerCase() !== type.toLowerCase()) return false;
        if (loc && !p.location.toLowerCase().includes(loc)) return false;
        if (!(p.price >= minB && p.price <= maxB)) return false;
        return true;
      });
      renderProperties(filtered);
    });
  }

  // Apply filters button example
  const applyBtn = document.getElementById("apply-btn");
  if (applyBtn) {
    applyBtn.addEventListener("click", () => {
      const priceMin = Number(document.getElementById("price-min")?.value || 0);
      const priceMax = Number(
        document.getElementById("price-max")?.value || Infinity
      );
      const checkedTypes = Array.from(
        document.querySelectorAll(".type-checkbox:checked")
      ).map((i) => i.value.toLowerCase());
      const ratings = Array.from(
        document.querySelectorAll(".rating-checkbox:checked")
      ).map((i) => Number(i.value));
      const minRating = ratings.length ? Math.min(...ratings) : 0;

      const filtered = properties.filter((p) => {
        if (p.price < priceMin) return false;
        if (p.price > priceMax) return false;
        if (checkedTypes.length && !checkedTypes.includes(p.type.toLowerCase()))
          return false;
        if (p.rating < minRating) return false;
        return true;
      });
      renderProperties(filtered);
    });
  }

  // location tags
  document.querySelectorAll(".location-tag").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.getElementById("search-location").value = btn.dataset.location;
      document.getElementById("search-btn").click();
    });
  });

  // reset filters
  document.getElementById("reset-filters")?.addEventListener("click", () => {
    document.getElementById("price-min").value = "";
    document.getElementById("price-max").value = "";
    document
      .querySelectorAll(".type-checkbox")
      .forEach((c) => (c.checked = false));
    document
      .querySelectorAll(".rating-checkbox")
      .forEach((c) => (c.checked = false));
    renderProperties(properties);
  });
});
