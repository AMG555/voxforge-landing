/* VoxForge Docs Portal — Search filter & copy buttons */
(function () {
  // Sidebar live search
  const search = document.getElementById("docs-search");
  if (search) {
    search.addEventListener("input", () => {
      const q = search.value.trim().toLowerCase();
      document.querySelectorAll(".docs-nav-link").forEach((link) => {
        const match = !q || link.textContent.toLowerCase().includes(q);
        link.style.display = match ? "block" : "none";
      });
      document.querySelectorAll(".docs-nav-group").forEach((group) => {
        const anyVisible = Array.from(group.querySelectorAll(".docs-nav-link")).some(
          (l) => l.style.display !== "none"
        );
        group.style.display = anyVisible ? "block" : "none";
      });
    });
  }

  // Copy buttons for code blocks
  document.querySelectorAll("[data-docs-copy]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.closest(".docs-code-wrap")?.querySelector("pre code");
      if (!target) return;
      navigator.clipboard.writeText(target.innerText).then(() => {
        const orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = orig; }, 1400);
      });
    });
  });
})();
