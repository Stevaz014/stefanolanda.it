(() => {
  // 1. Dynamic copyright year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Theme Toggle (Default: Bright Daylight Light)
  const root = document.documentElement;
  const themeBtn = document.getElementById("theme-toggle");
  const THEME_KEY = "sl-theme-v2";
  const savedTheme = localStorage.getItem(THEME_KEY);

  if (savedTheme === "light" || savedTheme === "dark") {
    root.setAttribute("data-theme", savedTheme);
  } else {
    root.setAttribute("data-theme", "light");
  }

  if (themeBtn) {
    themeBtn.addEventListener("click", () => {
      const current = root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      const next = current === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      localStorage.setItem(THEME_KEY, next);
    });
  }

  // 3. Reveal sections smoothly on scroll
  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1 }
    );
    revealItems.forEach((el) => observer.observe(el));
  } else {
    revealItems.forEach((el) => el.classList.add("visible"));
  }

  // 4. Podcast soundwave teaser toggle
  const waveBtn = document.getElementById("wave-btn");
  const waveform = waveBtn ? waveBtn.querySelector(".waveform") : null;
  if (waveBtn && waveform) {
    waveform.classList.add("active");
    waveBtn.addEventListener("click", () => {
      waveform.classList.toggle("active");
    });
  }

  // 5. Sync public repositories from GitHub (@Stevaz014)
  const githubGrid = document.getElementById("github-grid");
  const langColors = {
    TypeScript: "lang-ts",
    JavaScript: "lang-js",
    HTML: "lang-html",
    CSS: "lang-css",
    Python: "lang-py",
    Shell: "lang-sh",
    YAML: "lang-yaml",
  };

  const fallbackDescriptions = {
    Domus: "Progetto applicativo sviluppato in TypeScript per la gestione domestica e personale.",
    Ansible: "Playbook Ansible e script di automazione per la gestione dell'infrastruttura homelab con Semaphore UI.",
    "stefanolanda.it": "Codice sorgente di questo sito personale: leggero, veloce e privo di dipendenze pesanti.",
  };

  async function hydrateGitHubRepos() {
    if (!githubGrid) return;
    try {
      const res = await fetch("https://api.github.com/users/Stevaz014/repos?sort=updated&per_page=6", {
        headers: { Accept: "application/vnd.github+json" },
      });
      if (!res.ok) return;
      const repos = await res.json();
      if (!Array.isArray(repos) || repos.length === 0) return;

      const publicRepos = repos.filter((r) => !r.fork && !r.archived).slice(0, 6);
      if (publicRepos.length === 0) return;

      githubGrid.innerHTML = "";
      publicRepos.forEach((repo) => {
        const card = document.createElement("a");
        card.href = repo.html_url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.className = "card repo-card";

        const top = document.createElement("div");
        top.className = "repo-top";

        const tag = document.createElement("span");
        tag.className = "mono repo-tag";
        tag.textContent = repo.topics && repo.topics.length > 0 ? repo.topics[0] : "Repository";

        const arrow = document.createElement("span");
        arrow.className = "repo-arrow";
        arrow.innerHTML = "&nearr;";
        top.append(tag, arrow);

        const title = document.createElement("h3");
        title.className = "repo-name";
        title.textContent = repo.name;

        const desc = document.createElement("p");
        desc.className = "repo-desc";
        desc.textContent =
          repo.description ||
          fallbackDescriptions[repo.name] ||
          "Repository pubblico disponibile sul mio profilo GitHub.";

        const meta = document.createElement("div");
        meta.className = "repo-meta mono";

        const langSpan = document.createElement("span");
        langSpan.className = "lang-badge";
        const dot = document.createElement("i");
        const langName = repo.language || (repo.name === "Ansible" ? "YAML" : "Code");
        dot.className = `lang-dot ${langColors[langName] || ""}`.trim();
        langSpan.append(dot, document.createTextNode(langName));

        const updatedDate = new Date(repo.pushed_at || repo.updated_at);
        const dateLabel = document.createElement("span");
        dateLabel.textContent = !Number.isNaN(updatedDate.getTime())
          ? updatedDate.toLocaleDateString("it-IT", { month: "short", year: "numeric" })
          : "GitHub";

        meta.append(langSpan, dateLabel);
        card.append(top, title, desc, meta);
        githubGrid.appendChild(card);
      });
    } catch {
      // Static fallback cards remain visible if offline or rate-limited
    }
  }

  hydrateGitHubRepos();
})();
