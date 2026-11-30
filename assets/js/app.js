(function () {
  const cfg = window.SITE_CONFIG;
  if (!cfg) return;

  function getProgress(branchId) {
    try {
      if (branchId === "nahw") {
        const raw = localStorage.getItem("nahw9");
        if (!raw) return null;
        const data = JSON.parse(raw);
        const done = Object.values(data).filter((v) => Number(v) >= 2).length;
        return `تقدمك المحفوظ على هذا الجهاز: ${done} من 8 دروس`;
      }
      if (branchId === "imla") {
        const raw = localStorage.getItem("imla9_state");
        if (!raw) return null;
        const data = JSON.parse(raw);
        const units = Object.values(data.masteredUnits || {}).filter(Boolean).length;
        const answered = Object.keys(data.mcqAnswers || {}).length;
        return `تقدمك المحفوظ: ${units} / 5 وحدات · ${answered} / 15 سؤال اختيار`;
      }
    } catch (e) {}
    return null;
  }

  function renderHeader(activeId) {
    const el = document.getElementById("site-header");
    if (!el) return;
    const links = [
      `<a class="nav-link ${activeId === "home" ? "is-active" : ""}" href="index.html">الرئيسية</a>`,
      ...cfg.branches.map((b) => {
        const cls = [
          "nav-link",
          activeId === b.id ? "is-active" : "",
          b.status === "upcoming" ? "is-upcoming" : ""
        ].join(" ");
        return `<a class="${cls}" href="viewer.html?branch=${b.id}">${b.shortTitle}</a>`;
      })
    ].join("");

    el.innerHTML = `
      <div class="header-inner">
        <a class="brand" href="index.html">
          <span class="brand-mark">ل</span>
          <span>
            <span class="brand-title">${cfg.siteName}</span>
            <span class="brand-sub">${cfg.siteSubtitle}</span>
          </span>
        </a>
        <nav class="nav" aria-label="التنقل بين الفروع">${links}</nav>
      </div>
    `;
  }

  function renderHome() {
    renderHeader("home");
    const grid = document.getElementById("branches-grid");
    if (!grid) return;

    grid.innerHTML = cfg.branches
      .map((b) => {
        const ready = b.status === "ready";
        const prog = ready ? getProgress(b.id) : null;
        return `
          <article class="card ${ready ? "" : "is-upcoming"}" style="--c:${b.color}; --soft:${b.soft}">
            <div>
              <div class="card-head">
                <h2 class="card-title">${b.title}</h2>
                <span class="badge ${ready ? "ready" : "upcoming"}">${b.statusLabel}</span>
              </div>
              <p class="card-meta">${b.meta}</p>
              <p class="card-desc">${b.summary}</p>
              ${prog ? `<div class="progress-box">${prog}</div>` : ""}
            </div>
            <div class="actions">
              <a class="btn ${ready ? "btn-primary" : "btn-outline"}" href="viewer.html?branch=${b.id}">
                ${ready ? `دخول إلى ${b.shortTitle}` : `معاينة مكان ${b.shortTitle}`}
              </a>
              ${ready ? `<a class="btn btn-outline" href="${b.file}" target="_blank" rel="noopener">فتح مباشر ↗</a>` : ""}
            </div>
          </article>
        `;
      })
      .join("");
  }

  function renderViewer() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("branch") || "nahw";
    const b = cfg.branches.find((x) => x.id === id) || cfg.branches[0];
    renderHeader(b.id);
    document.title = `${b.title} — ${cfg.siteName}`;

    const subbar = document.getElementById("subbar");
    if (subbar) {
      subbar.innerHTML = `
        <div class="subbar-inner">
          <div><a href="index.html" style="color:var(--brand);font-weight:700">الرئيسية</a> / <strong>${b.title}</strong></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-outline" style="min-height:34px;padding:4px 12px;font-size:.82rem" href="index.html">العودة للرئيسية</a>
            ${b.status === "ready" ? `<a class="btn btn-primary" style="--c:${b.color};min-height:34px;padding:4px 12px;font-size:.82rem" href="${b.file}" target="_blank" rel="noopener">فتح في تبويب مستقل ↗</a>` : ""}
          </div>
        </div>
      `;
    }

    const mount = document.getElementById("frame-wrap");
    if (!mount) return;
    if (b.status === "ready" && b.file) {
      mount.innerHTML = `<iframe class="branch-frame" src="${b.file}" title="${b.title}"></iframe>`;
    } else {
      mount.innerHTML = `
        <div class="upcoming-box" style="--c:${b.color}">
          <span class="badge upcoming">${b.statusLabel}</span>
          <h1 style="font-family:var(--font-display);margin:10px 0 8px">فرع ${b.title}</h1>
          <p class="card-desc">${b.summary}</p>
          <p class="card-desc" style="margin-top:12px">عند تجهيز ملف هذا الفرع لاحقًا، ضعه داخل مجلد <code>branches/</code> وغيّر حالته في <code>config/branches.js</code> إلى <code>"ready"</code>.</p>
          <div class="actions" style="margin-top:16px">
            <a class="btn btn-primary" style="--c:#0b6b4f" href="viewer.html?branch=nahw">تصفح النحو</a>
            <a class="btn btn-primary" style="--c:#b84a24" href="viewer.html?branch=imla">تصفح الإملاء</a>
            <a class="btn btn-outline" href="index.html">العودة للرئيسية</a>
          </div>
        </div>
      `;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    const page = document.body.getAttribute("data-page");
    if (page === "home") renderHome();
    if (page === "viewer") renderViewer();
  });
})();
