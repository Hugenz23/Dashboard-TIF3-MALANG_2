(function () {
  const container = document.getElementById("app-content");

  function setActiveNav(menuKey) {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      const isActive = btn.dataset.menu === menuKey;
      btn.classList.toggle("bg-blue-600", isActive);
      btn.classList.toggle("text-white", isActive);
      btn.classList.toggle("text-slate-300", !isActive);
    });
  }

  function executeInlineScripts(targetEl) {
    const scripts = Array.from(targetEl.querySelectorAll("script"));
    scripts.forEach((oldScript) => {
      const newScript = document.createElement("script");
      Array.from(oldScript.attributes).forEach((attr) => {
        newScript.setAttribute(attr.name, attr.value);
      });
      newScript.textContent = oldScript.textContent;
      oldScript.parentNode.replaceChild(newScript, oldScript);
    });
  }

  async function loadMenu(menuKey, pushHash = true) {
    const menus = window.APP_CONFIG?.menus || {};
    const key = menus[menuKey] ? menuKey : window.APP_CONFIG?.defaultMenu;
    const cfg = menus[key];

    if (!cfg) {
      container.innerHTML = `<div class="bg-slate-900 border border-red-800 rounded-xl p-5 text-red-400">Konfigurasi menu tidak ditemukan.</div>`;
      return;
    }

    setActiveNav(key);
    document.title = `${cfg.title} | Dashboard Operasional`;
    if (pushHash) window.location.hash = "#" + key;

    container.innerHTML = `
      <div class="bg-slate-900 border border-slate-800 rounded-xl p-5 text-slate-400 flex items-center gap-3">
        <i class="fa-solid fa-circle-notch fa-spin text-blue-400"></i>
        <span>Memuat ${cfg.title}...</span>
      </div>`;

    try {
      const res = await fetch(`${cfg.file}?v=${Date.now()}`);
      if (!res.ok) throw new Error(`Gagal memuat ${cfg.file} (${res.status})`);

      container.innerHTML = await res.text();
      executeInlineScripts(container);

      if (typeof window[cfg.initFn] === "function") {
        await window[cfg.initFn]();
      }
    } catch (err) {
      container.innerHTML = `
        <div class="bg-slate-900 border border-red-800 rounded-xl p-5 space-y-3">
          <div class="text-red-400 font-semibold">Error: ${err.message}</div>
          <button type="button" id="router-retry-btn"
            class="px-3.5 py-1.5 rounded-lg bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-200 text-xs font-semibold inline-flex items-center gap-1.5">
            <i class="fa-solid fa-rotate-right"></i> Coba Lagi
          </button>
        </div>`;
      document.getElementById("router-retry-btn")?.addEventListener("click", () => loadMenu(key, false));
    }
  }

  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".nav-btn");
    if (!btn) return;
    loadMenu(btn.dataset.menu);
  });

  window.addEventListener("hashchange", () => {
    const hashKey = window.location.hash.replace(/^#/, "");
    if (hashKey) loadMenu(hashKey, false);
  });

  window.addEventListener("DOMContentLoaded", () => {
    const startKey = window.location.hash.replace(/^#/, "") || window.APP_CONFIG?.defaultMenu;
    loadMenu(startKey, false);
  });
})();
