(() => {
  "use strict";

  const copyText = async (text, btn) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      const orig = btn.textContent;
      btn.textContent = "Copied";
      window.setTimeout(() => {
        btn.textContent = orig;
      }, 1500);
    } catch (err) {
      console.error("Copy failed:", err);
      btn.textContent = "Error";
    }
  };

  // Floating capsule scroll elevation
  const header = document.querySelector("[data-header]");
  if (header) {
    const onScroll = () => {
      header.setAttribute("data-scrolled", window.scrollY > 24 ? "true" : "false");
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile navigation drawer
  const mobileToggle = document.querySelector("[data-mobile-toggle]");
  const mobileNav = document.getElementById("mobile-nav");
  if (mobileToggle && mobileNav) {
    const closeNav = () => {
      mobileNav.hidden = true;
      mobileToggle.setAttribute("aria-expanded", "false");
    };
    mobileToggle.addEventListener("click", () => {
      const open = mobileNav.hidden;
      mobileNav.hidden = !open;
      mobileToggle.setAttribute("aria-expanded", String(open));
    });
    mobileNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeNav));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !mobileNav.hidden) closeNav();
    });
  }

  // Switchable hero quick-install bar
  const INSTALL_CMDS = {
    npx: "npx github:AMG555/VoxForge",
    ps: "irm https://raw.githubusercontent.com/AMG555/VoxForge/main/scripts/install.ps1 | iex",
    sh: "curl -fsSL https://raw.githubusercontent.com/AMG555/VoxForge/main/scripts/install.sh | sh",
    docker: "docker run -p 127.0.0.1:8080:8080 -e VOXFORGE_HOST=0.0.0.0 -e VOXFORGE_API_KEY=<your-key> -v voxforge-data:/app/data ghcr.io/amg555/voxforge:latest",
    cargo: "git clone https://github.com/AMG555/VoxForge.git && cd VoxForge && cargo run --bin voxforge",
  };
  const installOut = document.querySelector("[data-install-text]");
  const installCopyBtn = document.querySelector("[data-copy-install]");
  document.querySelectorAll("[data-install]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.getAttribute("data-install");
      if (!key || !INSTALL_CMDS[key]) return;
      document.querySelectorAll("[data-install]").forEach((b) => {
        const active = b === btn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (installOut) installOut.textContent = INSTALL_CMDS[key];
    });
  });
  if (installCopyBtn && installOut) {
    installCopyBtn.addEventListener("click", () => copyText(installOut.textContent.trim(), installCopyBtn));
  }

  // Generic copy command buttons (back-compat for /blog/*)
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.getAttribute("data-copy");
      const el = targetId ? document.getElementById(targetId) : null;
      const text = el ? el.textContent.replace(/^\$\s*/, "").trim() : "";
      copyText(text, btn);
    });
  });

  // Studio interactive screenshot showcase + lightbox
  const SHOTS = [
    {
      title: "Voice Lab — Studio Console & Language Auto-Detect",
      caption: "Searchable voice roster, auto-detect language bar across 130+ BCP-47 locales, and single primary synthesis action captured on Windows 11.",
    },
    {
      title: "Simple Mode — Calm Interface for Everyday Users",
      caption: "Focused layout hiding diagnostics, ports, and mixing jargon. Switch to Pro anytime in the bottom-left sidebar footer for full controls.",
    },
    {
      title: "Story Timeline — DAW Editing, Video Filmstrip & Ducked Music Bed",
      caption: "Adaptive ruler, Fit zoom, magnetic snap, loop region, markers/chapters, per-clip gain & fades, track lock, ripple delete, SRT/VTT captions, WSOLA Fit, stems, and optional FFmpeg MP4 export.",
    },
    {
      title: "Model Catalog — Local Runtimes & SHA-256 Verified Weights",
      caption: "Hardware fit telemetry, quality filters, and digest-backed Verified badges for every downloadable runtime.",
    },
    {
      title: "Hardware Inspector — CPU / GPU Telemetry & Readiness",
      caption: "Automated detection of AVX2/AVX-512, NVIDIA CUDA, Apple MPS, and optional Python sidecar readiness.",
    },
  ];
  const showcase = document.querySelector("[data-showcase]");
  const lightbox = document.getElementById("shot-lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxClose = document.getElementById("lightbox-close");
  let activeShot = 0;

  if (showcase) {
    const tabs = showcase.querySelectorAll("[data-shot]");
    const imgs = showcase.querySelectorAll("[data-shot-panel]");
    const titleEl = showcase.querySelector("[data-shot-title]");
    const captionEl = showcase.querySelector("[data-shot-caption]");

    const setShot = (idx) => {
      activeShot = idx;
      tabs.forEach((t, i) => {
        const active = i === idx;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", String(active));
      });
      imgs.forEach((img, i) => img.classList.toggle("is-active", i === idx));
      if (titleEl && SHOTS[idx]) titleEl.textContent = SHOTS[idx].title;
      if (captionEl && SHOTS[idx]) captionEl.textContent = SHOTS[idx].caption;
    };

    tabs.forEach((tab) => {
      tab.addEventListener("click", () => setShot(Number(tab.getAttribute("data-shot")) || 0));
    });

    const openLightbox = () => {
      if (!lightbox || !lightboxImg) return;
      const current = imgs[activeShot];
      if (!current) return;
      lightboxImg.src = current.currentSrc || current.src;
      lightboxImg.alt = current.alt;
      if (lightboxTitle && SHOTS[activeShot]) lightboxTitle.textContent = SHOTS[activeShot].title;
      if (typeof lightbox.showModal === "function") lightbox.showModal();
    };

    showcase.querySelector("[data-shot-zoom]")?.addEventListener("click", openLightbox);
    imgs.forEach((img) => img.addEventListener("click", openLightbox));
    lightboxClose?.addEventListener("click", () => lightbox?.close());
    lightbox?.addEventListener("click", (e) => {
      if (e.target === lightbox) lightbox.close();
    });
  }

  // Code tabs + working active-tab copy button
  document.querySelectorAll("[data-tabs]").forEach((container) => {
    const buttons = container.querySelectorAll(".tab-btn");
    const panes = container.querySelectorAll(".code-pane");
    const copyActive = container.querySelector("[data-copy-active-tab]");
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
    if (copyActive) {
      copyActive.addEventListener("click", () => {
        const activeCode = container.querySelector(".code-pane.is-active code");
        if (activeCode) copyText(activeCode.textContent.trim(), copyActive);
      });
    }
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

  // OS auto-detect: highlight matching download card & tailor hero CTA label
  const detectOS = () => {
    const ua = (navigator.userAgent || "").toLowerCase();
    const plat = (navigator.platform || "").toLowerCase();
    if (plat.includes("win") || ua.includes("windows")) return "windows";
    if (plat.includes("mac") || ua.includes("mac os")) return "macos";
    if (plat.includes("linux") || ua.includes("linux")) return "linux";
    return null;
  };
  const os = detectOS();
  if (os) {
    const card = document.querySelector(`[data-dl-os="${os}"]`);
    if (card) {
      card.classList.add("is-recommended");
      const badge = card.querySelector(".dl-rec-badge");
      if (badge) badge.hidden = false;
    }
    const osCta = document.querySelector("[data-vf-os-cta] span");
    const labelMap = { windows: "Windows", macos: "macOS", linux: "Linux" };
    if (osCta && labelMap[os]) {
      const verSpan = osCta.querySelector("[data-vf-version]");
      const ver = verSpan ? verSpan.textContent : "v0.14.22";
      osCta.textContent = `Download for ${labelMap[os]} `;
      const badge = document.createElement("span");
      badge.setAttribute("data-vf-version", "");
      badge.textContent = ver;
      osCta.appendChild(badge);
    }
  }

  // Subtle scroll-reveal animation (honors prefers-reduced-motion)
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = document.querySelectorAll(".act-card, .dl-card, .proof-strip, .cta-panel, .panel");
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
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
    targets.forEach((el) => io.observe(el));
  }

  // Realtime GitHub sync: latest release tag, date, download links, asset sizes, stars
  const CACHE_KEY = "vf_live_meta_v2";
  const CACHE_TTL_MS = 15 * 60 * 1000;

  const formatMB = (bytes) => (bytes ? `${(bytes / (1024 * 1024)).toFixed(1)} MB` : "");
  const formatCount = (n) => (typeof n === "number" ? n.toLocaleString("en-US") : "—");
  const formatDate = (iso) => {
    if (!iso) return "Latest GitHub release";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Latest GitHub release";
    return "Released " + d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  function applyLiveMeta(payload) {
    const { release, repo } = payload || {};
    if (repo && typeof repo.stargazers_count === "number") {
      const starsText = formatCount(repo.stargazers_count);
      document.querySelectorAll("[data-vf-stars]").forEach((el) => {
        el.textContent = starsText;
      });
    }
    if (!release || !release.tag_name) return;
    const tag = release.tag_name.startsWith("v") ? release.tag_name : "v" + release.tag_name;
    document.querySelectorAll("[data-vf-version]").forEach((el) => {
      el.textContent = tag;
    });
    document.querySelectorAll("[data-vf-date]").forEach((el) => {
      el.textContent = formatDate(release.published_at);
    });
    if (Array.isArray(release.assets) && release.assets.length) {
      const totalDownloads = release.assets.reduce((sum, a) => sum + (a.download_count || 0), 0);
      document.querySelectorAll("[data-vf-downloads]").forEach((el) => {
        el.textContent = formatCount(totalDownloads);
      });
      document.querySelectorAll("[data-vf-asset]").forEach((link) => {
        const needle = (link.getAttribute("data-vf-asset") || "").toLowerCase();
        const match = release.assets.find((a) => (a.name || "").toLowerCase().includes(needle));
        if (match && match.browser_download_url) {
          link.setAttribute("href", match.browser_download_url);
        }
      });
      document.querySelectorAll("[data-vf-size]").forEach((el) => {
        const needle = (el.getAttribute("data-vf-size") || "").toLowerCase();
        const match = release.assets.find((a) => (a.name || "").toLowerCase().includes(needle));
        if (match && match.size) {
          const dl = typeof match.download_count === "number" ? ` · ${formatCount(match.download_count)} downloads` : "";
          el.textContent = `${formatMB(match.size)}${dl}`;
        }
      });
    }
  }

  async function syncLiveMeta() {
    try {
      const cached = sessionStorage.getItem(CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && Date.now() - parsed.ts < CACHE_TTL_MS) {
          applyLiveMeta(parsed.data);
          return;
        }
      }
    } catch (err) {
      console.warn("Live meta cache read failed:", err);
    }

    try {
      const headers = { Accept: "application/vnd.github+json" };
      const [relRes, repoRes] = await Promise.all([
        fetch("https://api.github.com/repos/AMG555/VoxForge/releases/latest", { headers }),
        fetch("https://api.github.com/repos/AMG555/VoxForge", { headers }),
      ]);
      const data = {
        release: relRes.ok ? await relRes.json() : null,
        repo: repoRes.ok ? await repoRes.json() : null,
      };
      if (data.release || data.repo) {
        applyLiveMeta(data);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data }));
        } catch (err) {
          console.warn("Live meta cache write failed:", err);
        }
      }
    } catch (err) {
      console.warn("Live GitHub sync failed, keeping fallback metadata:", err);
    }
  }

  syncLiveMeta();
})();
