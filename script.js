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
      { threshold: 0.08 }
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

  // 5. Sync public repositories from GitHub (@Stevaz014) on Home page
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

  // 6. Credly Certifications Grid on "Chi Sono" page
  const credlyGrid = document.getElementById("credly-grid");
  const credlyFilters = document.getElementById("credly-filters");
  const credlySearch = document.getElementById("credly-search");
  const credlyMoreWrap = document.getElementById("credly-more-wrap");
  const credlyMoreBtn = document.getElementById("credly-more-btn");
  const credlyTotalCount = document.getElementById("credly-total-count");

  if (credlyGrid) {
    let allBadges = [];
    let activeVendor = "all";
    let searchQuery = "";
    let showAll = false;
    const INITIAL_LIMIT = 12;

    function matchesVendor(badge, filter) {
      if (filter === "all") return true;
      const issuer = (badge.issuer || "").toLowerCase();
      if (filter === "Cohesity") {
        return issuer.includes("cohesity") || issuer.includes("veritas");
      }
      return issuer.includes(filter.toLowerCase());
    }

    function formatDateIt(isoStr) {
      if (!isoStr) return "";
      const d = new Date(isoStr);
      if (Number.isNaN(d.getTime())) return isoStr;
      return d.toLocaleDateString("it-IT", { month: "short", year: "numeric" });
    }

    function renderBadges() {
      const q = searchQuery.trim().toLowerCase();
      const filtered = allBadges.filter((b) => {
        if (!matchesVendor(b, activeVendor)) return false;
        if (!q) return true;
        return (
          (b.name || "").toLowerCase().includes(q) ||
          (b.issuer || "").toLowerCase().includes(q)
        );
      });

      credlyGrid.innerHTML = "";

      if (filtered.length === 0) {
        const empty = document.createElement("div");
        empty.className = "card credly-empty";
        empty.textContent = "Nessuna certificazione trovata per questo filtro.";
        credlyGrid.appendChild(empty);
        if (credlyMoreWrap) credlyMoreWrap.hidden = true;
        return;
      }

      const visible = showAll ? filtered : filtered.slice(0, INITIAL_LIMIT);

      visible.forEach((b) => {
        const card = document.createElement("a");
        card.href = b.url;
        card.target = "_blank";
        card.rel = "noopener noreferrer";
        card.className = "card badge-card";
        card.title = `Verifica "${b.name}" su Credly`;

        const imgWrap = document.createElement("div");
        imgWrap.className = "badge-img-wrap";
        const img = document.createElement("img");
        img.src = b.image_url;
        img.alt = b.name;
        img.loading = "lazy";
        imgWrap.appendChild(img);

        const info = document.createElement("div");
        info.className = "badge-info";

        const issuer = document.createElement("span");
        issuer.className = "mono badge-issuer";
        issuer.textContent = b.issuer.replace("Veritas now part of Cohesity", "Veritas / Cohesity");

        const title = document.createElement("h3");
        title.className = "badge-title";
        title.textContent = b.name;

        const date = document.createElement("span");
        date.className = "mono badge-date";
        date.textContent = `Rilasciata: ${formatDateIt(b.issued_at)}`;

        info.append(issuer, title, date);
        card.append(imgWrap, info);
        credlyGrid.appendChild(card);
      });

      if (credlyMoreWrap && credlyMoreBtn) {
        if (filtered.length > INITIAL_LIMIT) {
          credlyMoreWrap.hidden = false;
          credlyMoreBtn.textContent = showAll
            ? "Mostra meno certificazioni"
            : `Mostra tutte (${filtered.length})`;
        } else {
          credlyMoreWrap.hidden = true;
        }
      }
    }

    fetch("./credly-badges.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("Failed"))))
      .then((data) => {
        const rawBadges = Array.isArray(data.badges) ? data.badges : [];
        const seenKeys = new Set();
        allBadges = rawBadges.filter((b) => {
          const key = `${b.name}|${b.issued_at}`;
          if (seenKeys.has(key)) return false;
          seenKeys.add(key);
          return true;
        });
        if (credlyTotalCount && allBadges.length > 0) {
          credlyTotalCount.textContent = String(allBadges.length);
        }
        renderBadges();
      })
      .catch(() => {
        credlyGrid.innerHTML =
          '<div class="card credly-empty">Consulta tutte le certificazioni direttamente sul mio <a href="https://www.credly.com/users/stefano-landa.0802911f" target="_blank" rel="noopener noreferrer">profilo ufficiale Credly &nearr;</a>.</div>';
      });

    if (credlyFilters) {
      credlyFilters.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-pill");
        if (!btn) return;
        credlyFilters.querySelectorAll(".filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeVendor = btn.getAttribute("data-filter") || "all";
        showAll = false;
        renderBadges();
      });
    }

    if (credlySearch) {
      credlySearch.addEventListener("input", () => {
        searchQuery = credlySearch.value || "";
        showAll = false;
        renderBadges();
      });
    }

    if (credlyMoreBtn) {
      credlyMoreBtn.addEventListener("click", () => {
        showAll = !showAll;
        renderBadges();
      });
    }
  }

  // 7. Contact Form Submission (Hostinger PHP handler with mailto fallback)
  const contactForm = document.getElementById("contact-form");
  const statusBox = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");

  if (contactForm && statusBox && submitBtn) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      statusBox.hidden = true;
      statusBox.className = "form-status";

      const formData = new FormData(contactForm);
      const payload = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        subject: String(formData.get("subject") || "Contatto dal sito").trim(),
        message: String(formData.get("message") || "").trim(),
        website: String(formData.get("website") || "").trim(),
      };

      if (!payload.name || !payload.email || !payload.message) {
        statusBox.textContent = "Compila tutti i campi obbligatori contrassegnati con *.";
        statusBox.classList.add("error");
        statusBox.hidden = false;
        return;
      }

      submitBtn.disabled = true;
      const btnText = submitBtn.querySelector("span");
      const prevLabel = btnText ? btnText.textContent : "Invia messaggio";
      if (btnText) btnText.textContent = "Invio in corso...";

      try {
        const res = await fetch("./send-mail.php", {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(payload),
        });

        if (res.status === 404 || res.status === 405 || window.location.protocol === "file:") {
          // Local preview fallback without PHP server
          const mailto = `mailto:info@stefanolanda.it?subject=${encodeURIComponent(
            "[stefanolanda.it] " + payload.subject
          )}&body=${encodeURIComponent(
            `Nome: ${payload.name}\nEmail: ${payload.email}\n\n${payload.message}`
          )}`;
          window.location.href = mailto;
          statusBox.textContent = "Apertura del tuo programma di posta per completare l'invio a info@stefanolanda.it.";
          statusBox.classList.add("success");
          statusBox.hidden = false;
          return;
        }

        const result = await res.json();
        if (res.ok && result.ok) {
          statusBox.textContent = result.message || "Messaggio inviato correttamente!";
          statusBox.classList.add("success");
          statusBox.hidden = false;
          contactForm.reset();
        } else {
          statusBox.textContent =
            (result && result.error) ||
            "Non è stato possibile inviare il messaggio. Scrivimi pure a info@stefanolanda.it.";
          statusBox.classList.add("error");
          statusBox.hidden = false;
        }
      } catch {
        statusBox.textContent =
          "Errore di connessione durante l'invio. Puoi scrivermi direttamente a info@stefanolanda.it.";
        statusBox.classList.add("error");
        statusBox.hidden = false;
      } finally {
        submitBtn.disabled = false;
        if (btnText) btnText.textContent = prevLabel;
      }
    });
  }
})();
