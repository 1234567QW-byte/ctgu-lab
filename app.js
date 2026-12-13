// ============================================================================
// AISID Lab Website Interactive Application
// ============================================================================

(function () {
  const state = {
    lang: "zh", // "zh" | "en"
    page: "members", // Default to "members" or "home" — let's start on "home" for full showcase, or hash-driven!
    memberTab: "pi",
    pubFilter: "all",
    memoryFilter: "all",
    antiIcingMode: "super", // "hydrophilic" | "hydrophobic" | "super"
    tiltAngle: 10,
    faultMode: "outer", // "normal" | "outer" | "gear" | "icing"
    rpm: 1800
  };

  // Check URL hash on load
  const initialHash = window.location.hash.replace("#", "");
  if (initialHash && window.LAB_DATA.nav.some((n) => n.id === initialHash)) {
    state.page = initialHash;
  } else {
    state.page = "home";
  }

  // Load custom items from localStorage so users can add directly in browser
  const STORAGE_KEY = "ctgu_tribology_lab_custom_v1";
  function loadCustomData() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
      if (!saved) return;
      if (Array.isArray(saved.publications)) {
        window.LAB_DATA.publications = [...saved.publications, ...window.LAB_DATA.publications];
      }
      if (Array.isArray(saved.news)) {
        window.LAB_DATA.news = [...saved.news, ...window.LAB_DATA.news];
      }
      if (Array.isArray(saved.activities)) {
        window.LAB_DATA.activities = [...saved.activities, ...window.LAB_DATA.activities];
      }
      if (Array.isArray(saved.recruitment)) {
        window.LAB_DATA.recruitment = [...saved.recruitment, ...window.LAB_DATA.recruitment];
      }
      if (saved.members) {
        ["master", "undergrad", "alumni"].forEach((k) => {
          if (Array.isArray(saved.members[k]) && window.LAB_DATA.members[k]) {
            window.LAB_DATA.members[k] = [...saved.members[k], ...window.LAB_DATA.members[k]];
          }
        });
      }
    } catch (_) {}
  }

  function saveCustomEntry(type, entry, memberGroup) {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{"publications":[],"news":[],"members":{}}');
      if (type === "pub") {
        saved.publications = [entry, ...(saved.publications || [])];
        window.LAB_DATA.publications.unshift(entry);
      } else if (type === "news") {
        saved.news = [entry, ...(saved.news || [])];
        window.LAB_DATA.news.unshift(entry);
      } else if (type === "activity") {
        saved.activities = [entry, ...(saved.activities || [])];
        window.LAB_DATA.activities.unshift(entry);
      } else if (type === "recruitment") {
        saved.recruitment = [entry, ...(saved.recruitment || [])];
        window.LAB_DATA.recruitment.unshift(entry);
      } else if (type === "member" && memberGroup) {
        saved.members = saved.members || {};
        saved.members[memberGroup] = [entry, ...(saved.members[memberGroup] || [])];
        window.LAB_DATA.members[memberGroup].unshift(entry);
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
    } catch (_) {}
  }

  loadCustomData();

  // IndexedDB persistence for uploaded photos & videos in Memories
  const MEM_DB_NAME = "ctgu_memories_db_v1";
  function openMemoriesDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject(new Error("No IndexedDB"));
      const req = indexedDB.open(MEM_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains("items")) {
          db.createObjectStore("items", { keyPath: "id" });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadMemoriesFromDB() {
    try {
      const db = await openMemoriesDB();
      const tx = db.transaction("items", "readonly");
      const req = tx.objectStore("items").getAll();
      req.onsuccess = () => {
        const rows = (req.result || []).sort((a, b) => b.createdAt - a.createdAt);
        rows.forEach((row) => {
          if (row.blob) row.url = URL.createObjectURL(row.blob);
        });
        window.LAB_DATA.memories = [...rows, ...(window.LAB_DATA.memories || [])];
        if (state.page === "memories") renderMain();
      };
    } catch (_) {}
  }

  async function saveMemoryToDB(item) {
    try {
      const db = await openMemoriesDB();
      const tx = db.transaction("items", "readwrite");
      tx.objectStore("items").put(item);
    } catch (_) {}
  }

  async function deleteMemoryFromDB(id) {
    try {
      const db = await openMemoriesDB();
      const tx = db.transaction("items", "readwrite");
      tx.objectStore("items").delete(id);
    } catch (_) {}
  }

  loadMemoriesFromDB();

  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

  function t(zh, en) {
    return state.lang === "zh" ? zh : en;
  }

  function showToast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // ==================== HEADER & NAV ====================
  function renderHeader() {
    const lab = window.LAB_DATA.lab[state.lang];
    $("#brandName").textContent = lab.name;
    $("#brandSub").textContent = lab.sub;
    $("#langLabel").textContent = state.lang === "zh" ? "EN" : "中";
    $("#footerTitle").textContent = lab.name + " · CTGU";
    $("#footerDesc").textContent = lab.footerDesc;
    $("#footerAddr").textContent = lab.addr;

    const navHtml = window.LAB_DATA.nav
      .map(
        (item) => `
      <a href="#${item.id}" class="nav-link ${state.page === item.id ? "active" : ""}" data-nav="${item.id}">
        ${t(item.zh, item.en)}
      </a>`
      )
      .join("");
    $("#mainNav").innerHTML = navHtml;

    const mobileHtml = window.LAB_DATA.nav
      .map(
        (item) => `
      <a href="#${item.id}" class="mobile-nav-link ${state.page === item.id ? "active" : ""}" data-nav="${item.id}">
        ${t(item.zh, item.en)}
      </a>`
      )
      .join("");
    $("#mobileNavLinks").innerHTML = mobileHtml;

    // Footer links
    $("#fLinkResearch").textContent = t("研究方向", "Research");
    $("#fLinkPubs").textContent = t("科研成果", "Publications");
    $("#fLinkMembers").textContent = t("课题组成员", "Members");
    $("#fLinkJoin").textContent = t("招生招聘", "Join Us");
    $("#fLinkContact").textContent = t("联系我们", "Contact");
  }

  // ==================== BANNER / HERO ====================
  function renderBanner() {
    const bannerEl = $("#bannerRegion");
    if (state.page === "home") {
      const h = window.LAB_DATA.hero[state.lang];
      const metricsHtml = window.LAB_DATA.hero.metrics
        .map(
          (m) => `
        <div class="metric-box">
          <div class="metric-val">${m.val}</div>
          <div class="metric-label">${t(m.zh, m.en)}</div>
        </div>`
        )
        .join("");

      bannerEl.innerHTML = `
        <div class="home-hero" id="homeHero">
          <img src="assets/hero-banner.svg" alt="" class="home-hero-bg" />
          <canvas class="home-hero-canvas" id="heroCanvas" aria-hidden="true"></canvas>
          <div class="container home-hero-inner">
            <div>
              <div class="hero-badge"><span class="hero-badge-dot"></span>${h.badge}</div>
              <h1 class="hero-title">${h.title}</h1>
              <p class="hero-lead">${h.lead}</p>
              <div class="hero-cta-group">
                <a href="#research" class="btn btn-primary" data-nav="research">${h.cta1} →</a>
                <a href="#members" class="btn btn-glass" data-nav="members">${h.cta2}</a>
              </div>
            </div>
            <div class="hero-metrics-card">${metricsHtml}</div>
          </div>
        </div>`;
      return;
    }

    const b = window.LAB_DATA.banners[state.page];
    bannerEl.innerHTML = `
      <div class="banner-strip">
        <img src="assets/hero-banner.svg" alt="" class="banner-bg" />
        <div class="container banner-strip-content">
          <div class="banner-kicker">${b.kicker}</div>
          <h1 class="banner-title">${t(b.zhTitle, b.enTitle)}</h1>
          <p class="banner-subtitle">${t(b.zhSub, b.enSub)}</p>
        </div>
      </div>`;
  }

  // ==================== SUBNAV ====================
  function renderSubnav() {
    const bar = $("#subnavBar");
    const tabsEl = $("#subnavTabs");

    if (state.page === "members") {
      bar.hidden = false;
      tabsEl.innerHTML = window.LAB_DATA.memberTabs
        .map(
          (tab) => `
        <button class="subnav-tab ${state.memberTab === tab.id ? "active" : ""}" data-member-tab="${tab.id}">
          ${t(tab.zh, tab.en)}
        </button>`
        )
        .join("");
    } else {
      bar.hidden = true;
      tabsEl.innerHTML = "";
    }
  }

  // ==================== INTERACTIVE SIMULATORS ====================
  function renderAntiIcingSim() {
    const modes = {
      hydrophilic: {
        zh: "普通亲水表面",
        en: "Hydrophilic",
        angle: "35°",
        delay: "4 min",
        adhesion: "420 kPa",
        path: "M90 120 Q160 72 230 120 Z"
      },
      hydrophobic: {
        zh: "传统疏水涂层",
        en: "Hydrophobic",
        angle: "108°",
        delay: "26 min",
        adhesion: "85 kPa",
        path: "M122 120 C110 72, 210 72, 198 120 Z"
      },
      super: {
        zh: "课题组超疏水防冰表面",
        en: "AISID Superhydrophobic",
        angle: "162°",
        delay: "128 min",
        adhesion: "< 8 kPa",
        path: "M144 120 C114 102, 114 48, 160 44 C206 48, 206 102, 176 120 Z"
      }
    };
    const cur = modes[state.antiIcingMode];
    const buttons = Object.entries(modes)
      .map(
        ([k, v]) =>
          `<button class="sim-btn ${state.antiIcingMode === k ? "active" : ""}" data-anti-mode="${k}">${t(v.zh, v.en)}</button>`
      )
      .join("");

    return `
      <div class="sim-card reveal">
        <div class="sim-header">
          <h3 class="sim-title">${t("超疏水防结冰动态液滴仿真", "Live Droplet Impact & Anti-Icing Sim")}</h3>
          <span class="sim-badge">CASSIE-BAXTER LIVE</span>
        </div>
        <div class="sim-controls">${buttons}</div>
        <div class="sim-stage">
          <canvas class="sim-canvas" id="antiIcingCanvas"></canvas>
          <div class="sim-slider-row">
            <span>${t("表面倾角", "Tilt Angle")}</span>
            <input type="range" id="tiltSlider" min="0" max="25" value="${state.tiltAngle}" />
            <span class="sim-slider-val" id="tiltVal">${state.tiltAngle}°</span>
          </div>
          <div class="sim-stats">
            <span>${t("接触角", "Contact Angle")}: <strong>${cur.angle}</strong></span>
            <span>${t("结冰延迟", "Icing Delay")}: <strong>${cur.delay}</strong></span>
            <span>${t("冰粘附力", "Ice Adhesion")}: <strong>${cur.adhesion}</strong></span>
          </div>
        </div>
      </div>`;
  }

  function renderFaultSim() {
    const modes = {
      normal: {
        zh: "健康状态",
        en: "Normal",
        health: "99.8%",
        freq: "1× fr",
        status: "Healthy",
        bars: [18, 22, 16, 20, 15, 19, 14, 16, 12, 14],
        highlightIdx: -1,
        wave: "M10 45 Q40 25 70 45 T130 45 T190 45 T250 45 T310 45"
      },
      outer: {
        zh: "轴承外圈故障",
        en: "Outer Race",
        health: "BPFO 冲击",
        freq: "107.4 Hz",
        status: "Fault Detected",
        bars: [20, 26, 78, 24, 30, 86, 22, 28, 68, 18],
        highlightIdx: 5,
        wave: "M10 45 L30 45 L38 14 L46 76 L54 45 L95 45 L103 12 L111 78 L119 45 L165 45 L173 15 L181 74 L189 45 L245 45 L253 13 L261 75 L269 45 L310 45"
      },
      gear: {
        zh: "齿轮断齿",
        en: "Gear Tooth",
        health: "GMF 边频",
        freq: "420.0 Hz",
        status: "Fault Detected",
        bars: [22, 34, 48, 92, 46, 28, 62, 38, 24, 18],
        highlightIdx: 3,
        wave: "M10 45 Q30 15 50 45 T90 45 Q110 5 130 85 T170 45 Q190 20 210 45 T250 45 T310 45"
      },
      icing: {
        zh: "叶片覆冰不平衡",
        en: "Blade Icing",
        health: "1× 基频异常",
        freq: "18.2 Hz",
        status: "Icing Alert",
        bars: [95, 64, 32, 22, 18, 15, 14, 12, 10, 10],
        highlightIdx: 0,
        wave: "M10 45 Q55 6 100 45 T190 45 T280 45 T310 45"
      }
    };
    const cur = modes[state.faultMode];
    const buttons = Object.entries(modes)
      .map(
        ([k, v]) =>
          `<button class="sim-btn ${state.faultMode === k ? "active" : ""}" data-fault-mode="${k}">${t(v.zh, v.en)}</button>`
      )
      .join("");

    const barsSvg = cur.bars
      .map((h, i) => {
        const x = 18 + i * 29;
        const y = 132 - h * 0.52;
        const fill = i === cur.highlightIdx ? "#f43f5e" : "#38bdf8";
        return `<rect x="${x}" y="${y}" width="16" height="${h * 0.52}" rx="3" fill="${fill}" fill-opacity="0.88"/>`;
      })
      .join("");

    return `
      <div class="sim-card reveal">
        <div class="sim-header">
          <h3 class="sim-title">${t("机械故障诊断实时波形与频谱仪", "Live Vibration & FFT Spectrum Analyzer")}</h3>
          <span class="sim-badge">REAL-TIME PHM</span>
        </div>
        <div class="sim-controls">${buttons}</div>
        <div class="sim-stage">
          <canvas class="sim-canvas" id="faultCanvas"></canvas>
          <div class="sim-slider-row">
            <span>${t("主轴转速", "Shaft Speed")}</span>
            <input type="range" id="rpmSlider" min="600" max="3000" step="100" value="${state.rpm}" />
            <span class="sim-slider-val" id="rpmVal">${state.rpm} RPM</span>
          </div>
          <div class="sim-stats">
            <span>${t("特征频率", "Peak Freq")}: <strong id="faultFreqStat">${((state.rpm / 60) * (state.faultMode === "outer" ? 3.58 : state.faultMode === "gear" ? 14 : 1)).toFixed(1)} Hz</strong></span>
            <span>${t("诊断指标", "Signature")}: <strong>${cur.health}</strong></span>
            <span>${t("状态", "Status")}: <strong>${cur.status}</strong></span>
          </div>
        </div>
      </div>`;
  }

  // ==================== PAGE RENDERERS ====================
  function renderResearchSection() {
    const cards = window.LAB_DATA.researchDirections
      .map((d) => {
        const pts = t(d.zhPoints, d.enPoints)
          .map((p) => `<li>${p}</li>`)
          .join("");
        return `
        <article class="research-card" data-research-id="${d.id}">
          <div class="research-img-box">
            <img src="${d.image}" alt="${t(d.zhTitle, d.enTitle)}" />
            <canvas class="research-img-canvas" aria-hidden="true"></canvas>
            <span class="research-num">${d.num}</span>
          </div>
          <div class="research-body">
            <h3 class="research-title">${t(d.zhTitle, d.enTitle)}</h3>
            <p class="research-desc">${t(d.zhDesc, d.enDesc)}</p>
            <ul class="research-list">${pts}</ul>
          </div>
        </article>`;
      })
      .join("");

    const syn = window.LAB_DATA.synergy;
    return `
      <div class="research-grid">${cards}</div>
      <div class="sim-grid">
        ${renderAntiIcingSim()}
        ${renderFaultSim()}
      </div>
      <div class="synergy-banner">
        <div>
          <div class="section-kicker">CROSS-DISCIPLINARY SYNERGY</div>
          <h3 style="margin:0 0 8px;font-size:1.25rem;">${t(syn.zhTitle, syn.enTitle)}</h3>
          <p style="margin:0;color:#334155;max-width:780px;">${t(syn.zhDesc, syn.enDesc)}</p>
        </div>
        <a href="#publications" class="btn btn-outline" data-nav="publications">${t("查看相关论文", "Related Papers")} →</a>
      </div>`;
  }

  function renderHome() {
    const latestPubs = window.LAB_DATA.publications.slice(0, 5);
    const latestNews = window.LAB_DATA.news.slice(0, 3);
    return `
      <div class="container">
        <section class="section-block">
          <div class="section-header">
            <div>
              <div class="section-kicker">CORE RESEARCH</div>
              <h2 class="section-title">${t("核心研究方向", "Core Research Directions")}</h2>
            </div>
            <a href="#research" class="btn btn-outline" data-nav="research">${t("进入研究专题", "All Research")} →</a>
          </div>
          ${renderResearchSection()}
        </section>

        <section class="section-block">
          <div class="section-header">
            <div>
              <div class="section-kicker">SELECTED PUBLICATIONS</div>
              <h2 class="section-title">${t("近期代表性成果", "Recent Publications")}</h2>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <button class="btn-add" data-open-add="pub">+ ${t("添加成果", "Add Paper")}</button>
              <a href="#publications" class="btn btn-outline" data-nav="publications">${t("全部成果", "All Publications")} →</a>
            </div>
          </div>
          <div class="pub-list">${
            latestPubs.length
              ? latestPubs.map(renderPubItem).join("")
              : `<div class="info-panel" style="text-align:center;color:var(--text-muted);">${t("暂无科研成果，请点击右上角「+ 添加成果」自行录入。", "No publications yet. Click '+ Add Paper' to add your own.")}</div>`
          }</div>
        </section>

        <section class="section-block">
          <div class="section-header">
            <div>
              <div class="section-kicker">LATEST NEWS</div>
              <h2 class="section-title">${t("新闻动态", "Latest News")}</h2>
            </div>
            <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
              <button class="btn-add" data-open-add="news">+ ${t("添加新闻", "Add News")}</button>
              <a href="#news" class="btn btn-outline" data-nav="news">${t("更多新闻", "All News")} →</a>
            </div>
          </div>
          <div class="${latestNews.length ? "news-grid" : ""}">${
            latestNews.length
              ? latestNews.map(renderNewsCard).join("")
              : `<div class="info-panel" style="text-align:center;color:var(--text-muted);">${t("暂无新闻动态，请点击右上角「+ 添加新闻」自行录入。", "No news yet. Click '+ Add News' to add your own.")}</div>`
          }</div>
        </section>
      </div>`;
  }

  function renderMembers() {
    if (state.memberTab === "pi") {
      const pi = window.LAB_DATA.pi;
      const bios = t(pi.zhBio, pi.enBio)
        .map((p) => `<p>${p}</p>`)
        .join("");
      const tags = pi.tags.map((tg) => `<span class="pi-tag">${tg}</span>`).join("");
      const links = pi.links
        .map(
          (lk) =>
            `<a href="${lk.url}" class="pi-link-pill" ${lk.url.startsWith("#") ? `data-nav="${lk.url.slice(1)}"` : ""}>${lk.label}</a>`
        )
        .join("");

      return `
        <div class="container">
          <div class="pi-layout">
            <div>
              <h2 class="pi-name">${t(pi.zhName, pi.enName)}</h2>
              <div class="pi-role">
                <span>${t(pi.zhRole, pi.enRole)}</span>
                ${tags}
              </div>
              <div class="pi-bio">${bios}</div>
              <div class="pi-links">${links}</div>
            </div>
            <div class="pi-photo-wrap">
              <div class="pi-photo-inner">
                <img src="${pi.photo}" alt="${t(pi.zhName, pi.enName)}" />
              </div>
            </div>
          </div>
        </div>`;
    }

    const list = window.LAB_DATA.members[state.memberTab] || [];
    const cards = list
      .map((m) => {
        const displayName = t(m.name, m.enName);
        const initials = m.name.slice(0, 1);
        const badgeLabel =
          m.cat === "anti-icing"
            ? t("超疏水防结冰", "Anti-Icing")
            : m.cat === "functional"
              ? t("功能表面设计", "Functional Surface")
              : t("故障诊断", "Fault Diagnosis");
        return `
        <article class="member-card">
          <div class="member-top">
            <div class="member-avatar">${
              m.photo ? `<img src="${m.photo}" alt="${displayName}" />` : initials
            }</div>
            <div>
              <h3 class="member-name">${displayName}</h3>
              <div class="member-meta">${m.year}</div>
            </div>
          </div>
          <p class="member-topic">${t(m.topic, m.enTopic)}</p>
          <span class="topic-badge ${m.cat}">${badgeLabel}</span>
        </article>`;
      })
      .join("");

    const content = list.length
      ? `<div class="members-grid">${cards}</div>`
      : `<div class="info-panel" style="text-align:center;color:var(--text-muted);">${t("暂无成员信息，请点击右上角「+ 添加成员」自行录入。", "No members yet. Click '+ Add Member' to add your own.")}</div>`;

    return `
      <div class="container">
        <div class="toolbar-row">
          <span style="color:var(--text-muted);font-size:0.9rem;">${t("共", "Total")} ${list.length} ${t("位成员", "members")}</span>
          <button class="btn-add" data-open-add="member">+ ${t("添加成员", "Add Member")}</button>
        </div>
        ${content}
      </div>`;
  }

  function renderPubItem(p) {
    return `
      <article class="pub-item">
        <div>
          <div class="pub-badges">
            <span class="pub-year">${p.year}</span>
            <span class="pub-journal">${p.journal}</span>
            <span class="topic-badge ${p.cat}">${
      p.cat === "anti-icing"
        ? t("超疏水防结冰", "Anti-Icing")
        : p.cat === "functional"
          ? t("功能表面设计", "Functional Surface")
          : t("故障诊断", "Fault Diagnosis")
    }</span>
          </div>
          <h3 class="pub-title">${p.title}</h3>
          <p class="pub-authors">${p.authors} · DOI: ${p.doi}</p>
        </div>
        <div class="pub-actions">
          <button class="btn-xs" data-copy-bib="${p.id}">BibTeX</button>
        </div>
      </article>`;
  }

  function renderPublications() {
    const filters = [
      { id: "all", zh: "全部论文", en: "All" },
      { id: "anti-icing", zh: "超疏水防结冰", en: "Anti-Icing" },
      { id: "functional", zh: "功能表面设计", en: "Functional Surface" },
      { id: "fault", zh: "故障诊断", en: "Fault Diagnosis" }
    ];
    const filterHtml = filters
      .map(
        (f) =>
          `<button class="filter-pill ${state.pubFilter === f.id ? "active" : ""}" data-pub-filter="${f.id}">${t(f.zh, f.en)}</button>`
      )
      .join("");

    const items = window.LAB_DATA.publications
      .filter((p) => state.pubFilter === "all" || p.cat === state.pubFilter)
      .map(renderPubItem)
      .join("");

    return `
      <div class="container">
        <div class="toolbar-row">
          <div class="filter-bar">${filterHtml}</div>
          <button class="btn-add" data-open-add="pub">+ ${t("添加成果", "Add Paper")}</button>
        </div>
        <div class="pub-list">${
          items || `<div class="info-panel" style="text-align:center;color:var(--text-muted);">${t("暂无科研成果，请点击右上角「+ 添加成果」自行录入。", "No publications yet. Click '+ Add Paper' to add your own.")}</div>`
        }</div>
      </div>`;
  }

  function renderNewsCard(n) {
    return `
      <article class="news-card">
        <span class="news-date">${n.date}</span>
        <h3 class="news-title">${t(n.zhTitle, n.enTitle)}</h3>
        <p class="news-summary">${t(n.zhSummary, n.enSummary)}</p>
      </article>`;
  }

  function renderNewsOrActivities(items, mode = "news") {
    const isAct = mode === "activity";
    const addBtnLabel = isAct ? t("添加活动", "Add Activity") : t("添加新闻", "Add News");
    const emptyText = isAct
      ? t("暂无学术活动，请点击右上角「+ 添加活动」自行录入。", "No activities yet. Click '+ Add Activity' to add your own.")
      : t("暂无新闻动态，请点击右上角「+ 添加新闻」自行录入。", "No news yet. Click '+ Add News' to add your own.");
    const bar = `<div class="toolbar-row"><span></span><button class="btn-add" data-open-add="${mode}">+ ${addBtnLabel}</button></div>`;
    const content = items.length
      ? `<div class="news-grid">${items.map(renderNewsCard).join("")}</div>`
      : `<div class="info-panel" style="text-align:center;color:var(--text-muted);">${emptyText}</div>`;
    return `<div class="container">${bar}${content}</div>`;
  }

  function renderRecruitment() {
    const list = window.LAB_DATA.recruitment || [];
    const bar = `<div class="toolbar-row"><span></span><button class="btn-add" data-open-add="recruitment">+ ${t("添加招生信息", "Add Recruitment")}</button></div>`;
    if (!list.length) {
      return `
        <div class="container">
          ${bar}
          <div class="info-panel" style="text-align:center;color:var(--text-muted);">${t("暂无招生招聘信息，请点击右上角「+ 添加招生信息」自行录入。", "No recruitment info yet. Click '+ Add Recruitment' to add your own.")}</div>
        </div>`;
    }
    const panels = list
      .map(
        (r) => `
      <div class="info-panel">
        <h3>${t(r.zhTitle, r.enTitle)}</h3>
        <ul>${t(r.zhItems, r.enItems).map((it) => `<li>${it}</li>`).join("")}</ul>
      </div>`
      )
      .join("");
    return `<div class="container">${bar}<div class="two-col-grid">${panels}</div></div>`;
  }

  function renderContact() {
    return `
      <div class="container">
        <div class="info-panel" style="max-width:680px;margin:0 auto;">
          <h3>${t("联系方式", "Contact Information")}</h3>
          <ul>
            <li><strong>${t("课题组负责人", "PI")}:</strong> ${t(window.LAB_DATA.pi.zhName, window.LAB_DATA.pi.enName)}</li>
            <li><strong>${t("依托单位", "Affiliation")}:</strong> ${t("三峡大学机械与智能制造学院 / 水电机械设计与维护湖北省重点实验室", "College of Mechanical and Intelligent Manufacturing, CTGU")}</li>
            <li><strong>${t("电子邮箱", "Email")}:</strong> <a href="mailto:zhaomeiyun@ctgu.edu.cn" style="color:var(--brand-navy);font-weight:600;">zhaomeiyun@ctgu.edu.cn</a></li>
            <li><strong>${t("实验室地址", "Address")}:</strong> ${t(window.LAB_DATA.lab.zh.addr, window.LAB_DATA.lab.en.addr)}</li>
            <li><strong>${t("邮编", "Postal Code")}:</strong> 443002</li>
          </ul>
        </div>
      </div>`;
  }

  function renderMemories() {
    const filters = [
      { id: "all", zh: "全部记忆", en: "All" },
      { id: "image", zh: "照片", en: "Photos" },
      { id: "video", zh: "视频", en: "Videos" }
    ];
    const filterHtml = filters
      .map(
        (f) =>
          `<button class="filter-pill ${state.memoryFilter === f.id ? "active" : ""}" data-mem-filter="${f.id}">${t(f.zh, f.en)}</button>`
      )
      .join("");

    const list = (window.LAB_DATA.memories || []).filter(
      (m) => state.memoryFilter === "all" || m.mediaType === state.memoryFilter
    );

    const cards = list
      .map(
        (m) => `
      <article class="memory-card reveal">
        <div class="memory-media-box" data-open-lightbox="${m.id}">
          ${
            m.mediaType === "video"
              ? `<video src="${m.url}" muted playsinline preload="metadata"></video>`
              : `<img src="${m.url}" alt="${m.title || ""}" />`
          }
          <span class="memory-type-badge">${m.mediaType === "video" ? t("视频", "VIDEO") : t("照片", "PHOTO")}</span>
          <button class="memory-del-btn" data-del-memory="${m.id}" title="${t("删除", "Delete")}" type="button">×</button>
        </div>
        <div class="memory-body">
          <span class="memory-date">${m.date || ""}</span>
          <h3 class="memory-title">${m.title || t("难忘瞬间", "Cherished Moment")}</h3>
          ${m.desc ? `<p class="memory-desc">${m.desc}</p>` : ""}
        </div>
      </article>`
      )
      .join("");

    const content = list.length
      ? `<div class="memories-grid">${cards}</div>`
      : `<div class="info-panel" style="text-align:center;color:var(--text-muted);">${t("还没有上传任何照片或视频，点击右上角「+ 上传照片 / 视频」记录课题组的美好瞬间吧！", "No photos or videos yet. Click '+ Upload Photo / Video' to add your memories.")}</div>`;

    return `
      <div class="container">
        <div class="toolbar-row">
          <div class="filter-bar">${filterHtml}</div>
          <button class="btn-add" data-open-add="memory">+ ${t("上传照片 / 视频", "Upload Photo / Video")}</button>
        </div>
        ${content}
      </div>`;
  }

  function renderMain() {
    const main = $("#mainContent");
    switch (state.page) {
      case "home":
        main.innerHTML = renderHome();
        break;
      case "research":
        main.innerHTML = `<div class="container">${renderResearchSection()}</div>`;
        break;
      case "members":
        main.innerHTML = renderMembers();
        break;
      case "publications":
        main.innerHTML = renderPublications();
        break;
      case "news":
        main.innerHTML = renderNewsOrActivities(window.LAB_DATA.news, "news");
        break;
      case "activities":
        main.innerHTML = renderNewsOrActivities(window.LAB_DATA.activities, "activity");
        break;
      case "recruitment":
        main.innerHTML = renderRecruitment();
        break;
      case "contact":
        main.innerHTML = renderContact();
        break;
      case "memories":
        main.innerHTML = renderMemories();
        break;
      default:
        main.innerHTML = renderHome();
    }
    initEffects();
  }

  function renderAll() {
    renderHeader();
    renderBanner();
    renderSubnav();
    renderMain();
  }

  // ==================== SEARCH MODAL ====================
  function openSearch() {
    $("#searchModal").hidden = false;
    $("#searchInput").value = "";
    renderSearchResults("");
    setTimeout(() => $("#searchInput").focus(), 40);
  }

  function closeSearch() {
    $("#searchModal").hidden = true;
  }

  // ==================== ADD ITEM MODAL ====================
  let currentAddType = null;
  function openAddModal(type) {
    currentAddType = type;
    const form = $("#addItemForm");
    if (type === "pub") {
      $("#addModalTitle").textContent = t("添加科研成果", "Add Publication");
      form.innerHTML = `
        <div class="form-field"><label>${t("论文题目", "Title")} *</label><input name="title" required placeholder="例如：Laser-textured superhydrophobic surface..." /></div>
        <div class="form-field"><label>${t("期刊 / 会议名称", "Journal")} *</label><input name="journal" required placeholder="例如：Surface & Coatings Technology" /></div>
        <div class="form-field"><label>${t("作者列表", "Authors")} *</label><input name="authors" required placeholder="例如：M. Zhao*, ..." /></div>
        <div class="form-field"><label>${t("发表年份", "Year")} *</label><input name="year" type="number" value="2026" required /></div>
        <div class="form-field"><label>${t("研究方向分类", "Category")}</label>
          <select name="cat">
            <option value="anti-icing">${t("超疏水防结冰", "Anti-Icing")}</option>
            <option value="functional">${t("功能表面设计", "Functional Surface")}</option>
            <option value="fault">${t("故障诊断", "Fault Diagnosis")}</option>
          </select>
        </div>
        <div class="form-field"><label>DOI</label><input name="doi" placeholder="10.1016/..." /></div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancelAddBtn">${t("取消", "Cancel")}</button>
          <button type="submit" class="btn btn-primary">${t("保存并显示", "Save")}</button>
        </div>`;
    } else if (type === "news" || type === "activity") {
      $("#addModalTitle").textContent =
        type === "activity" ? t("添加学术活动", "Add Activity") : t("添加新闻动态", "Add News");
      const today = new Date().toISOString().slice(0, 10);
      form.innerHTML = `
        <div class="form-field"><label>${t("时间 / 日期", "Date")} *</label><input name="date" value="${today}" required /></div>
        <div class="form-field"><label>${t("标题", "Title")} *</label><input name="zhTitle" required placeholder="${type === "activity" ? "例如：课题组每周学术例会 / 学术会议报告" : "例如：课题组最新防冰研究成果发表于..."}" /></div>
        <div class="form-field"><label>${t("内容摘要", "Summary")} *</label><textarea name="zhSummary" rows="3" required placeholder="简要介绍活动或新闻内容..."></textarea></div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancelAddBtn">${t("取消", "Cancel")}</button>
          <button type="submit" class="btn btn-primary">${t("保存并显示", "Save")}</button>
        </div>`;
    } else if (type === "member") {
      $("#addModalTitle").textContent = t("添加课题组成员", "Add Member");
      form.innerHTML = `
        <div class="form-field"><label>${t("成员类别", "Group")}</label>
          <select name="group">
            <option value="master" ${state.memberTab === "master" ? "selected" : ""}>${t("硕士", "Master")}</option>
            <option value="undergrad" ${state.memberTab === "undergrad" ? "selected" : ""}>${t("本科生", "Undergraduate")}</option>
            <option value="alumni" ${state.memberTab === "alumni" ? "selected" : ""}>${t("已毕业学生", "Alumni")}</option>
          </select>
        </div>
        <div class="form-field"><label>${t("姓名", "Name")} *</label><input name="name" required placeholder="例如：张三" /></div>
        <div class="form-field"><label>${t("成员照片（可选）", "Member Photo (Optional)")}</label>
          <input type="file" id="memberPhotoInput" accept="image/*" />
        </div>
        <div class="form-field"><label>${t("年级 / 届别", "Cohort")} *</label><input name="year" required placeholder="例如：2025级硕士 / 2023级本科" /></div>
        <div class="form-field"><label>${t("研究课题 / 去向", "Research Topic / Next")} *</label><input name="topic" required placeholder="例如：激光微纳防冰表面制备" /></div>
        <div class="form-field"><label>${t("所属方向", "Direction")}</label>
          <select name="cat">
            <option value="anti-icing">${t("超疏水防结冰", "Anti-Icing")}</option>
            <option value="functional">${t("功能表面设计", "Functional Surface")}</option>
            <option value="fault">${t("故障诊断", "Fault Diagnosis")}</option>
          </select>
        </div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancelAddBtn">${t("取消", "Cancel")}</button>
          <button type="submit" class="btn btn-primary">${t("保存并显示", "Save")}</button>
        </div>`;
    } else if (type === "recruitment") {
      $("#addModalTitle").textContent = t("添加招生招聘板块", "Add Recruitment Section");
      form.innerHTML = `
        <div class="form-field"><label>${t("板块标题", "Section Title")} *</label><input name="zhTitle" required placeholder="例如：招收方向与对象 / 实验室硬件条件" /></div>
        <div class="form-field"><label>${t("条目内容（每行一条）", "Bullet Items (one per line)")} *</label><textarea name="items" rows="4" required placeholder="例如：\n硕士研究生：欢迎机械、材料、力学等相关专业报考\n本科生科研训练：欢迎大二大三同学参与大创与毕设"></textarea></div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancelAddBtn">${t("取消", "Cancel")}</button>
          <button type="submit" class="btn btn-primary">${t("保存并显示", "Save")}</button>
        </div>`;
    } else if (type === "memory") {
      $("#addModalTitle").textContent = t("上传难忘的照片 / 视频", "Upload Photo or Video");
      const today = new Date().toISOString().slice(0, 10);
      form.innerHTML = `
        <div class="form-field">
          <label>${t("选择照片或视频（支持多选）", "Select Photos or Videos")} *</label>
          <label class="upload-dropzone" id="memoryDropzone">
            <input type="file" name="files" id="memoryFileInput" accept="image/*,video/*" multiple required style="display:none;" />
            <div id="memoryFileLabel">${t("点击选择文件，或将照片 / 视频拖拽到这里", "Click or drag photos / videos here")}</div>
          </label>
        </div>
        <div class="form-field"><label>${t("日期", "Date")}</label><input name="date" value="${today}" /></div>
        <div class="form-field"><label>${t("标题", "Title")}</label><input name="title" placeholder="例如：2026年课题组团建 / 毕业合影 / 实验室风洞测试" /></div>
        <div class="form-field"><label>${t("简短回忆 / 备注", "Caption / Story")}</label><textarea name="desc" rows="2" placeholder="记录这一刻的故事..."></textarea></div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" id="cancelAddBtn">${t("取消", "Cancel")}</button>
          <button type="submit" class="btn btn-primary">${t("上传并保存", "Upload & Save")}</button>
        </div>`;
      setTimeout(() => {
        const input = $("#memoryFileInput");
        const dz = $("#memoryDropzone");
        const lbl = $("#memoryFileLabel");
        if (!input || !dz) return;
        input.onchange = () => {
          if (input.files.length) lbl.textContent = `${t("已选择", "Selected")}: ${input.files.length} ${t("个文件", "file(s)")}`;
        };
        dz.ondragover = (ev) => {
          ev.preventDefault();
          dz.classList.add("dragover");
        };
        dz.ondragleave = () => dz.classList.remove("dragover");
        dz.ondrop = (ev) => {
          ev.preventDefault();
          dz.classList.remove("dragover");
          if (ev.dataTransfer.files.length) {
            input.files = ev.dataTransfer.files;
            lbl.textContent = `${t("已选择", "Selected")}: ${input.files.length} ${t("个文件", "file(s)")}`;
          }
        };
      }, 20);
    }
    $("#addModal").hidden = false;
  }

  function closeAddModal() {
    $("#addModal").hidden = true;
  }

  function renderSearchResults(q) {
    const query = q.trim().toLowerCase();
    const hits = [];

    window.LAB_DATA.publications.forEach((p) => {
      if (!query || p.title.toLowerCase().includes(query) || p.journal.toLowerCase().includes(query) || p.authors.toLowerCase().includes(query)) {
        hits.push({ type: t("论文", "Publication"), title: `[${p.year}] ${p.title}`, page: "publications" });
      }
    });

    Object.entries(window.LAB_DATA.members).forEach(([tab, list]) => {
      list.forEach((m) => {
        const text = `${m.name} ${m.enName} ${m.topic} ${m.enTopic}`.toLowerCase();
        if (!query || text.includes(query)) {
          hits.push({ type: t("成员", "Member"), title: `${t(m.name, m.enName)} — ${t(m.topic, m.enTopic)}`, page: "members", memberTab: tab });
        }
      });
    });

    window.LAB_DATA.news.forEach((n) => {
      const text = `${n.zhTitle} ${n.enTitle} ${n.zhSummary}`.toLowerCase();
      if (!query || text.includes(query)) {
        hits.push({ type: t("新闻", "News"), title: `${n.date} · ${t(n.zhTitle, n.enTitle)}`, page: "news" });
      }
    });

    const box = $("#searchResults");
    if (!hits.length) {
      box.innerHTML = `<div style="padding:20px;text-align:center;color:#64748b;">${t("未找到匹配内容", "No matching results")}</div>`;
      return;
    }

    box.innerHTML = hits
      .slice(0, 8)
      .map(
        (h) => `
      <div class="search-hit" data-hit-page="${h.page}" ${h.memberTab ? `data-hit-tab="${h.memberTab}"` : ""}>
        <div class="search-hit-type">${h.type}</div>
        <div class="search-hit-title">${h.title}</div>
      </div>`
      )
      .join("");
  }

  // ==================== FREEZE & MELT PAGE TRANSITION ====================
  let isTransitioning = false;
  function playFreezeMeltTransition(originX, originY, onMidpoint) {
    const canvas = $("#transitionCanvas");
    const veil = $("#frostVeil");
    if (!canvas || !veil || isTransitioning) {
      onMidpoint();
      return;
    }
    isTransitioning = true;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width = window.innerWidth);
    const h = (canvas.height = window.innerHeight);
    const ox = typeof originX === "number" ? originX : w * 0.5;
    const oy = typeof originY === "number" ? originY : 40;

    veil.style.setProperty("--fx", `${ox}px`);
    veil.style.setProperty("--fy", `${oy}px`);
    veil.classList.remove("melting");
    veil.classList.add("freezing");

    // Generate ice crystals & melt droplets
    const crystals = Array.from({ length: 42 }, (_, i) => {
      const angle = (i / 42) * Math.PI * 2 + Math.random() * 0.3;
      const dist = 40 + Math.random() * Math.max(w, h) * 0.72;
      return {
        x: ox + Math.cos(angle) * dist * 0.25,
        y: oy + Math.sin(angle) * dist * 0.25,
        tx: ox + Math.cos(angle) * dist,
        ty: oy + Math.sin(angle) * dist,
        size: 10 + Math.random() * 24,
        rot: Math.random() * Math.PI,
        vy: 1.5 + Math.random() * 4.5,
        r: 3 + Math.random() * 6
      };
    });

    const start = performance.now();
    const freezeDur = 260;
    const meltDur = 400;
    let swapped = false;

    function drawHexCrystal(x, y, size, rot, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(186, 230, 253, ${alpha})`;
      ctx.fillStyle = `rgba(125, 211, 252, ${alpha * 0.22})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const px = Math.cos(a) * size;
        const py = Math.sin(a) * size;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Inner dendrite lines
      ctx.beginPath();
      for (let k = 0; k < 3; k++) {
        const a = (k * Math.PI) / 3;
        ctx.moveTo(-Math.cos(a) * size * 0.8, -Math.sin(a) * size * 0.8);
        ctx.lineTo(Math.cos(a) * size * 0.8, Math.sin(a) * size * 0.8);
      }
      ctx.stroke();
      ctx.restore();
    }

    function step(now) {
      const elapsed = now - start;
      ctx.clearRect(0, 0, w, h);

      if (elapsed < freezeDur) {
        // Phase 1: Freezing crystallization spreading from click
        const p = elapsed / freezeDur;
        const ease = 1 - Math.pow(1 - p, 3);
        const radius = ease * Math.hypot(w, h);
        const grad = ctx.createRadialGradient(ox, oy, 10, ox, oy, Math.max(20, radius));
        grad.addColorStop(0, "rgba(224, 242, 254, 0.28)");
        grad.addColorStop(0.65, "rgba(56, 189, 248, 0.16)");
        grad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        crystals.forEach((c) => {
          const cx = c.x + (c.tx - c.x) * ease;
          const cy = c.y + (c.ty - c.y) * ease;
          drawHexCrystal(cx, cy, c.size * ease, c.rot + ease * 0.4, 0.75 * ease);
        });
        requestAnimationFrame(step);
      } else {
        if (!swapped) {
          swapped = true;
          onMidpoint();
          veil.classList.remove("freezing");
          veil.classList.add("melting");
        }
        const mp = Math.min(1, (elapsed - freezeDur) / meltDur);
        const alpha = 1 - mp;
        // Phase 2: Melting into sliding water droplets
        crystals.forEach((c) => {
          const dx = c.tx;
          const dy = c.ty + mp * mp * c.vy * 55;
          if (alpha > 0.02) {
            // Melting droplet
            const dGrad = ctx.createRadialGradient(dx - 1, dy - 1, 1, dx, dy, c.r * 1.4);
            dGrad.addColorStop(0, `rgba(224, 242, 254, ${alpha * 0.9})`);
            dGrad.addColorStop(1, `rgba(14, 165, 233, ${alpha * 0.45})`);
            ctx.fillStyle = dGrad;
            ctx.beginPath();
            ctx.ellipse(dx, dy, c.r * (1 - mp * 0.3), c.r * (1.2 + mp * 0.6), 0, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        if (mp < 1) {
          requestAnimationFrame(step);
        } else {
          ctx.clearRect(0, 0, w, h);
          veil.classList.remove("melting");
          isTransitioning = false;
        }
      }
    }
    requestAnimationFrame(step);
  }

  // ==================== EVENTS ====================
  document.addEventListener("click", (e) => {
    const navTarget = e.target.closest("[data-nav]");
    if (navTarget) {
      e.preventDefault();
      const nextPage = navTarget.dataset.nav;
      if (nextPage === state.page) return;
      $("#mobileDrawer").classList.remove("open");
      playFreezeMeltTransition(e.clientX, e.clientY, () => {
        state.page = nextPage;
        window.location.hash = state.page;
        renderAll();
        window.scrollTo({ top: 0, behavior: "instant" });
      });
      return;
    }

    const memberTabBtn = e.target.closest("[data-member-tab]");
    if (memberTabBtn) {
      state.memberTab = memberTabBtn.dataset.memberTab;
      renderSubnav();
      renderMain();
      return;
    }

    const pubFilterBtn = e.target.closest("[data-pub-filter]");
    if (pubFilterBtn) {
      state.pubFilter = pubFilterBtn.dataset.pubFilter;
      renderMain();
      return;
    }

    const antiBtn = e.target.closest("[data-anti-mode]");
    if (antiBtn) {
      state.antiIcingMode = antiBtn.dataset.antiMode;
      renderMain();
      return;
    }

    const faultBtn = e.target.closest("[data-fault-mode]");
    if (faultBtn) {
      state.faultMode = faultBtn.dataset.faultMode;
      renderMain();
      return;
    }

    const bibBtn = e.target.closest("[data-copy-bib]");
    if (bibBtn) {
      const pub = window.LAB_DATA.publications.find((p) => p.id === bibBtn.dataset.copyBib);
      if (pub && navigator.clipboard) {
        navigator.clipboard.writeText(pub.bibtex).then(() => {
          showToast(t("已复制 BibTeX 引用格式", "BibTeX copied to clipboard"));
        });
      }
      return;
    }

    const hitEl = e.target.closest(".search-hit");
    if (hitEl) {
      state.page = hitEl.dataset.hitPage;
      if (hitEl.dataset.hitTab) state.memberTab = hitEl.dataset.hitTab;
      closeSearch();
      renderAll();
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const addBtn = e.target.closest("[data-open-add]");
    if (addBtn) {
      openAddModal(addBtn.dataset.openAdd);
      return;
    }

    if (e.target.id === "cancelAddBtn" || e.target.id === "closeAddBtn" || e.target.id === "addModal") {
      closeAddModal();
      return;
    }

    const memFilterBtn = e.target.closest("[data-mem-filter]");
    if (memFilterBtn) {
      state.memoryFilter = memFilterBtn.dataset.memFilter;
      renderMain();
      return;
    }

    const delMemBtn = e.target.closest("[data-del-memory]");
    if (delMemBtn) {
      e.stopPropagation();
      const id = delMemBtn.dataset.delMemory;
      window.LAB_DATA.memories = (window.LAB_DATA.memories || []).filter((m) => m.id !== id);
      deleteMemoryFromDB(id);
      renderMain();
      showToast(t("已删除该条记忆", "Memory deleted"));
      return;
    }

    const lbTarget = e.target.closest("[data-open-lightbox]");
    if (lbTarget) {
      const m = (window.LAB_DATA.memories || []).find((x) => x.id === lbTarget.dataset.openLightbox);
      if (m) {
        $("#lightboxMedia").innerHTML =
          m.mediaType === "video"
            ? `<video src="${m.url}" controls autoplay playsinline></video>`
            : `<img src="${m.url}" alt="${m.title || ""}" />`;
        $("#lightboxCaption").innerHTML = `<div style="font-size:0.8rem;color:#38bdf8;font-family:monospace;">${m.date || ""}</div><h3 style="margin:4px 0 4px;">${m.title || t("难忘瞬间", "Cherished Moment")}</h3>${m.desc ? `<p style="margin:0;color:#cbd5e1;font-size:0.9rem;">${m.desc}</p>` : ""}`;
        $("#lightboxModal").hidden = false;
      }
      return;
    }

    if (e.target.id === "closeLightboxBtn" || e.target.id === "lightboxModal") {
      $("#lightboxModal").hidden = true;
      $("#lightboxMedia").innerHTML = "";
    }
  });

  function compressImageFile(file, maxSize = 260) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
          const c = document.createElement("canvas");
          c.width = Math.round(img.width * scale);
          c.height = Math.round(img.height * scale);
          c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.85));
        };
        img.onerror = () => resolve(null);
        img.src = reader.result;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  $("#addItemForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    if (currentAddType === "pub") {
      const title = fd.get("title").trim();
      const journal = fd.get("journal").trim();
      const authors = fd.get("authors").trim();
      const year = Number(fd.get("year")) || 2026;
      const cat = fd.get("cat");
      const doi = (fd.get("doi") || "").trim() || "待补充";
      const id = "custom_" + Date.now();
      saveCustomEntry("pub", {
        id,
        year,
        cat,
        journal,
        title,
        authors,
        doi,
        bibtex: `@article{${id},\n  title={${title}},\n  author={${authors}},\n  journal={${journal}},\n  year={${year}}\n}`
      });
      showToast(t("已添加新成果（已保存在当前浏览器）", "Publication added"));
    } else if (currentAddType === "news" || currentAddType === "activity") {
      const date = fd.get("date").trim();
      const zhTitle = fd.get("zhTitle").trim();
      const zhSummary = fd.get("zhSummary").trim();
      saveCustomEntry(currentAddType, {
        date,
        zhTitle,
        enTitle: zhTitle,
        zhSummary,
        enSummary: zhSummary
      });
      showToast(
        currentAddType === "activity"
          ? t("已添加学术活动（已保存在当前浏览器）", "Activity added")
          : t("已添加新闻动态（已保存在当前浏览器）", "News added")
      );
    } else if (currentAddType === "member") {
      const group = fd.get("group");
      const name = fd.get("name").trim();
      const year = fd.get("year").trim();
      const topic = fd.get("topic").trim();
      const cat = fd.get("cat");
      const photoInput = $("#memberPhotoInput");
      let photo = "";
      if (photoInput && photoInput.files && photoInput.files[0]) {
        photo = (await compressImageFile(photoInput.files[0])) || "";
      }
      saveCustomEntry("member", { name, enName: name, year, topic, enTopic: topic, cat, photo }, group);
      state.memberTab = group;
      showToast(t("已添加新成员（已保存在当前浏览器）", "Member added"));
    } else if (currentAddType === "recruitment") {
      const zhTitle = fd.get("zhTitle").trim();
      const lines = fd
        .get("items")
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
      saveCustomEntry("recruitment", {
        zhTitle,
        enTitle: zhTitle,
        zhItems: lines,
        enItems: lines
      });
      showToast(t("已添加招生招聘信息（已保存在当前浏览器）", "Recruitment section added"));
    } else if (currentAddType === "memory") {
      const fileInput = $("#memoryFileInput");
      const files = Array.from(fileInput ? fileInput.files : []);
      const date = (fd.get("date") || "").trim();
      const title = (fd.get("title") || "").trim();
      const desc = (fd.get("desc") || "").trim();
      files.forEach((file, idx) => {
        const mediaType = file.type.startsWith("video") ? "video" : "image";
        const id = "mem_" + Date.now() + "_" + idx;
        const url = URL.createObjectURL(file);
        const item = {
          id,
          createdAt: Date.now() + idx,
          mediaType,
          date,
          title: title || file.name.replace(/\.[^.]+$/, ""),
          desc,
          blob: file,
          url
        };
        window.LAB_DATA.memories.unshift(item);
        saveMemoryToDB({
          id: item.id,
          createdAt: item.createdAt,
          mediaType: item.mediaType,
          date: item.date,
          title: item.title,
          desc: item.desc,
          blob: file
        });
      });
      showToast(t(`已上传 ${files.length} 个文件到记忆印象`, `Uploaded ${files.length} item(s)`));
    }
    closeAddModal();
    renderAll();
  });

  $("#langToggle").addEventListener("click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    renderAll();
  });

  $("#searchBtn").addEventListener("click", openSearch);
  $("#closeSearchBtn").addEventListener("click", closeSearch);
  $("#searchModal").addEventListener("click", (e) => {
    if (e.target.id === "searchModal") closeSearch();
  });
  $("#searchInput").addEventListener("input", (e) => renderSearchResults(e.target.value));

  $("#mobileMenuBtn").addEventListener("click", () => {
    $("#mobileDrawer").classList.toggle("open");
  });

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape") {
      closeSearch();
    }
  });

  // ==================== DYNAMIC EFFECTS & LIVE CANVASES ====================
  let rafIds = [];
  function cancelAnimations() {
    rafIds.forEach((id) => cancelAnimationFrame(id));
    rafIds = [];
  }

  function startHeroCanvas() {
    const canvas = $("#heroCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const hero = $("#homeHero");
    let w = (canvas.width = hero.clientWidth);
    let h = (canvas.height = hero.clientHeight);
    const mouse = { x: -999, y: -999 };

    hero.onmousemove = (e) => {
      const rect = hero.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    };
    hero.onmouseleave = () => {
      mouse.x = -999;
      mouse.y = -999;
    };

    const nodes = Array.from({ length: 44 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r: 1.5 + Math.random() * 2.2
    }));

    function draw() {
      if (!document.body.contains(canvas)) return;
      if (canvas.width !== hero.clientWidth || canvas.height !== hero.clientHeight) {
        w = canvas.width = hero.clientWidth;
        h = canvas.height = hero.clientHeight;
      }
      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        const dxm = n.x - mouse.x;
        const dym = n.y - mouse.y;
        const dm = Math.hypot(dxm, dym);
        if (dm < 140) {
          ctx.strokeStyle = `rgba(56, 189, 248, ${(1 - dm / 140) * 0.45})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        for (let j = i + 1; j < nodes.length; j++) {
          const m = nodes[j];
          const d = Math.hypot(n.x - m.x, n.y - m.y);
          if (d < 120) {
            ctx.strokeStyle = `rgba(125, 211, 252, ${(1 - d / 120) * 0.16})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }

        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafIds.push(requestAnimationFrame(draw));
    }
    draw();
  }

  function startAntiIcingCanvas() {
    const canvas = $("#antiIcingCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width = canvas.clientWidth || 460);
    const h = (canvas.height = 165);
    let t0 = 0;

    let drop = { x: w * 0.32, y: 24, vx: 0, vy: 0, spread: 0 };

    function draw() {
      if (!document.body.contains(canvas)) return;
      t0 += 0.03;
      ctx.clearRect(0, 0, w, h);

      const tiltRad = (state.tiltAngle * Math.PI) / 180;
      ctx.save();
      ctx.translate(w / 2, h - 32);
      ctx.rotate(tiltRad);

      // Substrate
      ctx.fillStyle = "#1e3a5f";
      ctx.fillRect(-w * 0.44, 0, w * 0.88, 14);

      // Micro-pillars for superhydrophobic mode
      if (state.antiIcingMode === "super") {
        ctx.fillStyle = "rgba(56, 189, 248, 0.55)";
        for (let px = -w * 0.4; px < w * 0.4; px += 16) {
          ctx.fillRect(px, -7, 7, 7);
        }
      }
      ctx.restore();

      // Droplet physics
      const surfaceY = h - 34 + (drop.x - w / 2) * Math.tan(tiltRad);
      if (state.antiIcingMode === "super") {
        drop.vy += 0.34;
        drop.y += drop.vy;
        drop.x += drop.vx + Math.sin(tiltRad) * 2.2;
        if (drop.y + 15 >= surfaceY - 5) {
          drop.y = surfaceY - 20;
          drop.vy = -Math.abs(drop.vy) * 0.72;
          if (Math.abs(drop.vy) < 1.2) drop.vy = 0;
        }
        if (drop.x > w * 0.88 || drop.x < w * 0.12) {
          drop = { x: w * 0.28, y: 20, vx: 0.4, vy: 0, spread: 0 };
        }
        // Draw spherical droplet
        const grad = ctx.createRadialGradient(drop.x - 5, drop.y - 5, 3, drop.x, drop.y, 17);
        grad.addColorStop(0, "rgba(224, 242, 254, 0.95)");
        grad.addColorStop(1, "rgba(2, 132, 199, 0.85)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drop.x, drop.y, 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#bae6fd";
        ctx.lineWidth = 1.5;
        ctx.stroke();
      } else if (state.antiIcingMode === "hydrophobic") {
        const cx = w * 0.5 + Math.sin(t0 * 0.7) * (state.tiltAngle * 1.4);
        const cy = h - 34 + (cx - w / 2) * Math.tan(tiltRad);
        ctx.fillStyle = "rgba(56, 189, 248, 0.72)";
        ctx.beginPath();
        ctx.ellipse(cx, cy - 9, 20, 12, tiltRad, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#bae6fd";
        ctx.stroke();
      } else {
        // Hydrophilic spreading + frost crystallization
        const cy = h - 33;
        ctx.fillStyle = "rgba(125, 211, 252, 0.55)";
        ctx.beginPath();
        ctx.ellipse(w * 0.5, cy - 3, 52, 7, tiltRad, Math.PI, 0, false);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.45)";
        for (let fx = -32; fx <= 32; fx += 16) {
          ctx.fillRect(w * 0.5 + fx, cy - 6, 3, 3);
        }
      }

      rafIds.push(requestAnimationFrame(draw));
    }
    draw();
  }

  function startFaultCanvas() {
    const canvas = $("#faultCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = (canvas.width = canvas.clientWidth || 460);
    const h = (canvas.height = 165);
    let phase = 0;

    function draw() {
      if (!document.body.contains(canvas)) return;
      const speedFactor = state.rpm / 1800;
      phase += 0.08 * speedFactor;
      ctx.clearRect(0, 0, w, h);

      // Top half: Scrolling Time-Domain Waveform
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const t = x * 0.045 + phase;
        let y = Math.sin(t * 2.2) * 8;
        if (state.faultMode === "outer") {
          const impulse = Math.pow(Math.max(0, Math.sin(t * 1.4)), 14) * 26;
          y += impulse * Math.sin(t * 16);
        } else if (state.faultMode === "gear") {
          y += Math.sin(t * 7) * 10 * (1 + 0.8 * Math.sin(t * 0.9));
        } else if (state.faultMode === "icing") {
          y = Math.sin(t * 0.9) * 22 + Math.sin(t * 3.1) * 5;
        }
        const py = 42 + y;
        if (x === 0) ctx.moveTo(x, py);
        else ctx.lineTo(x, py);
      }
      ctx.stroke();

      // Divider
      ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(0, 82);
      ctx.lineTo(w, 82);
      ctx.stroke();
      ctx.setLineDash([]);

      // Bottom half: Animated FFT Spectrum Bars
      const barCount = 20;
      const bw = (w - 30) / barCount;
      const peakIdx =
        state.faultMode === "outer"
          ? Math.min(18, Math.round(5 * speedFactor))
          : state.faultMode === "gear"
            ? Math.min(18, Math.round(10 * speedFactor))
            : state.faultMode === "icing"
              ? 1
              : -1;

      for (let i = 0; i < barCount; i++) {
        let amp = 8 + Math.sin(phase * 1.5 + i * 0.9) * 5;
        if (i === peakIdx) amp = 56 + Math.sin(phase * 3) * 6;
        else if (Math.abs(i - peakIdx) === 1 && peakIdx > 0) amp = 28;
        const bh = Math.max(6, amp);
        const bx = 15 + i * bw + 2;
        const by = h - 10 - bh;
        ctx.fillStyle = i === peakIdx ? "#f43f5e" : "rgba(56, 189, 248, 0.78)";
        ctx.fillRect(bx, by, bw - 5, bh);
      }

      rafIds.push(requestAnimationFrame(draw));
    }
    draw();
  }

  function initRevealAndSpotlight() {
    const reveals = $$(".reveal, .research-card, .member-card, .pub-item, .news-card");
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("reveal", "visible");
            io.unobserve(en.target);
          }
        });
      },
      { threshold: 0.08 }
    );
    reveals.forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });

    $$(".research-card, .member-card").forEach((card) => {
      card.onmousemove = (e) => {
        const r = card.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        card.style.setProperty("--mx", `${x}px`);
        card.style.setProperty("--my", `${y}px`);
        if (card.classList.contains("research-card")) {
          const rx = ((y / r.height) - 0.5) * -6;
          const ry = ((x / r.width) - 0.5) * 6;
          card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-5px)`;
        }
      };
      card.onmouseleave = () => {
        if (card.classList.contains("research-card")) {
          card.style.transform = "";
        }
      };
    });

    // Interactive per-image canvas effects for the 3 Research Direction cards
    $$(".research-card").forEach((card) => {
      const id = card.dataset.researchId;
      const box = $(".research-img-box", card);
      const canvas = $(".research-img-canvas", card);
      if (!box || !canvas) return;
      const ctx = canvas.getContext("2d");
      const w = (canvas.width = box.clientWidth || 380);
      const h = (canvas.height = 230);
      const mouse = { x: w * 0.5, y: h * 0.5, active: false };
      const sparks = [];

      box.addEventListener("mousemove", (e) => {
        const r = box.getBoundingClientRect();
        mouse.x = e.clientX - r.left;
        mouse.y = e.clientY - r.top;
        mouse.active = true;
        if (sparks.length < 28) {
          sparks.push({
            x: mouse.x,
            y: mouse.y,
            vx: (Math.random() - 0.5) * 3.2,
            vy: id === "anti-icing" ? -Math.random() * 2.5 - 0.8 : (Math.random() - 0.5) * 2.6,
            life: 1,
            r: 2 + Math.random() * 4
          });
        }
      });
      box.addEventListener("mouseleave", () => {
        mouse.active = false;
      });

      let tick = 0;
      function drawCardFx() {
        if (!document.body.contains(canvas)) return;
        tick += 0.05;
        ctx.clearRect(0, 0, w, h);

        // Ambient or hover interactive particles
        for (let i = sparks.length - 1; i >= 0; i--) {
          const s = sparks[i];
          s.x += s.vx;
          s.y += s.vy;
          if (id === "anti-icing") s.vy += 0.14; // gravity bounce
          s.life -= 0.025;
          if (s.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }
          ctx.fillStyle =
            id === "functional-surface"
              ? `rgba(251, 191, 36, ${s.life * 0.85})`
              : id === "fault-diagnosis"
                ? `rgba(244, 63, 94, ${s.life * 0.85})`
                : `rgba(125, 211, 252, ${s.life * 0.85})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * s.life, 0, Math.PI * 2);
          ctx.fill();
        }

        if (mouse.active) {
          if (id === "anti-icing") {
            ctx.strokeStyle = "rgba(186, 230, 253, 0.55)";
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(mouse.x, mouse.y, 16 + Math.sin(tick * 3) * 4, 0, Math.PI * 2);
            ctx.stroke();
          } else if (id === "functional-surface") {
            // Laser crosshair + glow spot
            const g = ctx.createRadialGradient(mouse.x, mouse.y, 2, mouse.x, mouse.y, 34);
            g.addColorStop(0, "rgba(251, 191, 36, 0.65)");
            g.addColorStop(1, "rgba(56, 189, 248, 0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(mouse.x, mouse.y, 34, 0, Math.PI * 2);
            ctx.fill();
          } else if (id === "fault-diagnosis") {
            // Live cyan pulse wave tracking cursor Y
            ctx.strokeStyle = "rgba(56, 189, 248, 0.75)";
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            for (let x = 0; x < w; x += 4) {
              const dist = Math.abs(x - mouse.x);
              const env = Math.exp(-dist / 55);
              const y = mouse.y + Math.sin(x * 0.14 - tick * 5) * 18 * env;
              if (x === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
            ctx.stroke();
          }
        }
        rafIds.push(requestAnimationFrame(drawCardFx));
      }
      drawCardFx();
    });
  }

  function initEffects() {
    cancelAnimations();
    startHeroCanvas();
    startAntiIcingCanvas();
    startFaultCanvas();
    initRevealAndSpotlight();
  }

  window.addEventListener("scroll", () => {
    const sy = window.scrollY;
    $("#siteHeader").classList.toggle("scrolled", sy > 10);
    $("#backToTop").classList.toggle("show", sy > 320);
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docH > 0 ? Math.min(100, (sy / docH) * 100) : 0;
    $("#scrollProgress").style.width = `${pct}%`;
  });

  $("#backToTop").addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  document.addEventListener("input", (e) => {
    if (e.target.id === "tiltSlider") {
      state.tiltAngle = Number(e.target.value);
      const valEl = $("#tiltVal");
      if (valEl) valEl.textContent = `${state.tiltAngle}°`;
    } else if (e.target.id === "rpmSlider") {
      state.rpm = Number(e.target.value);
      const valEl = $("#rpmVal");
      if (valEl) valEl.textContent = `${state.rpm} RPM`;
      const freqEl = $("#faultFreqStat");
      if (freqEl) {
        const mult = state.faultMode === "outer" ? 3.58 : state.faultMode === "gear" ? 14 : 1;
        freqEl.textContent = `${((state.rpm / 60) * mult).toFixed(1)} Hz`;
      }
    }
  });

  window.addEventListener("hashchange", () => {
    const h = window.location.hash.replace("#", "");
    if (h && window.LAB_DATA.nav.some((n) => n.id === h)) {
      state.page = h;
      renderAll();
    }
  });

  renderAll();
})();
