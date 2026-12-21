(() => {
  "use strict";

  // Copy command buttons
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.getAttribute("data-copy");
      const el = targetId ? document.getElementById(targetId) : null;
      const text = el ? el.textContent.replace(/^\$\s*/, "").trim() : "";
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = "Copied";
        window.setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch (err) {
        console.error("Copy failed:", err);
        btn.textContent = "Error";
      }
    });
  });

  // Code tabs
  document.querySelectorAll("[data-tabs]").forEach((container) => {
    const buttons = container.querySelectorAll(".tab-btn");
    const panes = container.querySelectorAll(".code-pane");
    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-tab");
        buttons.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        panes.forEach((p) => {
          p.classList.toggle("is-active", p.getAttribute("data-pane") === key);
        });
      });
    });
  });

  // FAQ accordion
  document.querySelectorAll(".faq-q").forEach((btn) => {
    btn.addEventListener("click", () => {
      const expanded = btn.getAttribute("aria-expanded") === "true";
      const panelId = btn.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      const icon = btn.querySelector(".faq-icon");
      btn.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
      if (icon) icon.textContent = expanded ? "+" : "−";
    });
  });

  // Subtle scroll-reveal animation (honors prefers-reduced-motion)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll(".workflow-card, .dl-card, .frame, .spec-strip, .cta-panel");
  if (!reduceMotion && "IntersectionObserver" in window && targets.length) {
    targets.forEach((el) => el.classList.add("vf-reveal"));
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  // Auto-sync version badge and download URLs from GitHub Releases API
  const CACHE_KEY = "vf_latest_release_v1";
  const CACHE_TTL_MS = 15 * 60 * 1000;

  function applyRelease(release) {
    if (!release || !release.tag_name) return;
    const tag = release.tag_name.startsWith("v") ? release.tag_name : "v" + release.tag_name;
    document.querySelectorAll("[data-vf-version]").forEach((el) => {
      el.textContent = tag;
    });
    if (Array.isArray(release.assets) && release.assets.length) {
      document.querySelectorAll("[data-vf-asset]").forEach((link) => {
        const needle = (link.getAttribute("data-vf-asset") || "").toLowerCase();
        const match = release.assets.find((a) => (a.name || "").toLowerCase().includes(needle));
        if (match && match.browser_download_url) {
          link.setAttribute("href", match.browser_download_url);
        }
      });
    }
  }

  async function syncLatestRelease() {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS) {
          applyRelease(parsed.data);
          return;
        }
      }
    } catch (err) {
      console.warn("Release cache read failed:", err);
    }

    try {
      const res = await fetch("https://api.github.com/repos/AMG555/VoxForge/releases/latest", {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) throw new Error("GitHub API HTTP " + res.status);
      const data = await res.json();
      applyRelease(data);
      try {
        sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
      } catch (err) {
        console.warn("Release cache write failed:", err);
      }
    } catch (err) {
      console.warn("Live release sync failed, keeping fallback URLs:", err);
    }
  }

  syncLatestRelease();
})();
