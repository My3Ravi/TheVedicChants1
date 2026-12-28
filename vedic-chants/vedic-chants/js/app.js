/* ==========================================================================
   Vedic Chants — Application Logic
   - Cached, bug-free multi-script search (fixed regexes + debounced)
   - In-page legal/info modal (About, Disclaimer, Privacy, Contact — never blank)
   - Hidden Admin Dashboard (Ctrl+Shift+A, 5x logo tap, or #admin)
   - Chant reader tools: Auto-scroll teleprompter, Japa counter, Print mode
   ========================================================================== */

(function () {
  "use strict";

  const STORAGE_KEYS = {
    posts: "vc_posts_v2",
    categories: "vc_categories_v2",
    settings: "vc_settings_v2",
    saved: "vc_saved_v2",
    recent: "vc_recent_v2",
    theme: "vc_theme_v2",
    dark: "vc_dark_v2",
    uiLang: "vc_ui_lang_v2",
    script: "vc_script_v2",
    adminLang: "vc_admin_lang_v2"
  };

  const UI_I18N = {
    te: {
      scripts: "భాష / లిపి",
      categories: "విభాగాలు",
      search: "🔍 స్తోత్రం లేదా పాట శోధించండి...",
      library: "నా లైబ్రరీ",
      personalLibrary: "వ్యక్తిగత సేకరణ",
      myLibraryTitle: "నా వైదిక లైబ్రరీ",
      savedChants: "సేవ్ చేసినవి",
      recentChants: "ఇటీవల చదివినవి",
      allPosts: "అన్ని పోస్టులు",
      allHeading: "సమస్త భక్తి సాహిత్య నిధి",
      back: "వెనుకకు",
      meaning: "తాత్పర్యం / భావార్థం",
      hideMeaning: "దాచు",
      showMeaning: "చూపించు",
      save: "సేవ్",
      saved: "సేవ్ అయింది",
      share: "షేర్",
      print: "ప్రింట్",
      chantTools: "జపం & ఆటో-స్క్రోల్",
      about: "మా గురించి",
      disclaimer: "డిస్క్లైమర్",
      privacy: "గోప్యతా విధానం",
      contact: "సంప్రదించండి",
      uiLang: "ఇంటర్‌ఫేస్:",
      dark: "🌙 డార్క్",
      light: "☀️ లైట్",
      bannerKicker: "భక్తి సాహిత్య నిధి",
      bannerTitle: "ప్రతిరోజూ పవిత్ర స్తోత్రాలను పఠించండి",
      bannerDesc: "18 భారతీయ లిపులలో చదవండి, సేవ్ చేసుకోండి లేదా ఆటో-స్క్రోల్‌తో పఠించండి.",
      discover: "✦ కొత్త స్తోత్రం",
      noResults: "ఈ విభాగంలో పోస్టులు లేవు లేదా శోధనకు ఫలితాలు లభించలేదు."
    },
    en: {
      scripts: "Reading Script",
      categories: "Categories",
      search: "🔍 Search stotram or song...",
      library: "My Library",
      personalLibrary: "PERSONAL LIBRARY",
      myLibraryTitle: "My Vedic Library",
      savedChants: "Saved Chants",
      recentChants: "Recently Read",
      allPosts: "All Chants",
      allHeading: "All Sacred Chants & Stotras",
      back: "Back",
      meaning: "Meaning / Taatparyam",
      hideMeaning: "Hide",
      showMeaning: "Show",
      save: "Save",
      saved: "Saved",
      share: "Share",
      print: "Print",
      chantTools: "Chant Tools",
      about: "About",
      disclaimer: "Disclaimer",
      privacy: "Privacy Policy",
      contact: "Contact Us",
      uiLang: "Interface:",
      dark: "🌙 Dark",
      light: "☀️ Light",
      bannerKicker: "A SPACE FOR DEVOTION",
      bannerTitle: "Explore your daily spiritual reading",
      bannerDesc: "Read in 18 scripts, bookmark favorites, or use auto-scroll and japa counter.",
      discover: "✦ Discover a chant",
      noResults: "No chants found in this category or matching your search."
    },
    hi: {
      scripts: "पठन लिपि",
      categories: "श्रेणियाँ",
      search: "🔍 स्तोत्र या भजन खोजें...",
      library: "मेरी लाइब्रेरी",
      personalLibrary: "व्यक्तिगत संग्रह",
      myLibraryTitle: "मेरी वैदिक लाइब्रेरी",
      savedChants: "सहेजे गए",
      recentChants: "हाल ही में पढ़े",
      allPosts: "सभी स्तोत्र",
      allHeading: "समस्त भक्ति साहित्य निधि",
      back: "वापस जाएँ",
      meaning: "अर्थ / भावार्थ",
      hideMeaning: "छिपाएँ",
      showMeaning: "दिखाएँ",
      save: "सहेजें",
      saved: "सहेजा गया",
      share: "शेयर",
      print: "प्रिंट",
      chantTools: "जप व स्क्रॉल",
      about: "हमारे बारे में",
      disclaimer: "अस्वीकरण",
      privacy: "गोपनीयता नीति",
      contact: "संपर्क करें",
      uiLang: "इंटरफ़ेस:",
      dark: "🌙 डार्क",
      light: "☀️ लाइट",
      bannerKicker: "भक्ति और साधना",
      bannerTitle: "अपना दैनिक आध्यात्मिक पठन आरंभ करें",
      bannerDesc: "18 लिपियों में पढ़ें, पसंदीदा सहेजें या ऑटो-स्क्रॉल व जप काउंटर का उपयोग करें।",
      discover: "✦ कोई स्तोत्र चुनें",
      noResults: "इस श्रेणी में कोई स्तोत्र नहीं मिला।"
    }
  };

  const CATEGORY_TRANSLATIONS = {
    en: {
      "శివ స్తోత్రాలు": "Shiva Stotras",
      "విష్ణు స్తోత్రాలు": "Vishnu Stotras",
      "కృష్ణ స్తోత్రాలు": "Krishna Stotras",
      "దేవీ స్తోత్రాలు": "Devi Stotras",
      "గణపతి స్తోత్రాలు": "Ganesha Stotras",
      "సుబ్రహ్మణ్య స్తోత్రాలు": "Subrahmanya Stotras",
      "హనుమాన్ స్తోత్రాలు": "Hanuman Stotras",
      "అష్టోత్తరాలు (108 నామాలు)": "Ashtottara (108 Names)",
      "సహస్రనామాలు (1000 నామాలు)": "Sahasranama (1000 Names)",
      "భక్తి పాటలు & కీర్తనలు": "Devotional Songs & Kirtans",
      "పురాణ & భక్తి కథలు": "Puranic & Devotional Stories",
      "నిత్య పూజ & మంత్రాలు": "Daily Puja & Mantras"
    },
    hi: {
      "శివ స్తోత్రాలు": "शिव स्तोत्र",
      "విష్ణు స్తోత్రాలు": "विष्णु स्तोत्र",
      "కృష్ణ స్తోత్రాలు": "कृष्ण स्तोत्र",
      "దేవీ స్తోత్రాలు": "देवी स्तोत्र",
      "గణపతి స్తోత్రాలు": "गणपति स्तोत्र",
      "సుబ్రహ్మణ్య స్తోత్రాలు": "सुब्रह्मण्य स्तोत्र",
      "హనుమాన్ స్తోత్రాలు": "हनुमान स्तोत्र",
      "అష్టోత్తరాలు (108 నామాలు)": "अष्टोत्तर (108 नाम)",
      "సహస్రనామాలు (1000 నామాలు)": "सहस्रनाम (1000 नाम)",
      "భక్తి పాటలు & కీర్తనలు": "भक्ति गीत व कीर्तन",
      "పురాణ & భక్తి కథలు": "पौराणिक व भक्ति कथाएँ",
      "నిత్య పూజ & మంత్రాలు": "नित्य पूजा व मंत्र"
    }
  };

  const DEFAULT_SHARE_PLATFORMS = [
    { name: "WhatsApp", template: "https://wa.me/?text={text}%20{url}", fallback: "W", color: "#25D366" },
    { name: "Telegram", template: "https://t.me/share/url?url={url}&text={text}", fallback: "➤", color: "#229ED9" },
    { name: "Facebook", template: "https://www.facebook.com/sharer/sharer.php?u={url}", fallback: "f", color: "#1877F2" },
    { name: "X",        template: "https://twitter.com/intent/tweet?text={text}&url={url}", fallback: "𝕏", color: "#111827" },
    { name: "Email",    template: "mailto:?subject={title}&body={text}%0A{url}", fallback: "✉", color: "#64748b" }
  ];

  // App State
  let siteSettings = {};
  let categories = [];
  let posts = [];
  let searchIndex = new Map();

  let currentScript = "telugu";
  let currentUiLang = "en";
  let currentCategory = "ALL";
  let activePostId = null;
  let fontSize = 19;
  let previewScript = "devanagari";
  let tempLogoDataUrl = "";

  // Reader Companion State
  let autoScrollTimer = null;
  let autoScrollSpeed = 1;
  let japaCount = 0;
  let japaTarget = 108;

  // Secret Logo Tap Counter
  let logoTapCount = 0;
  let logoTapTimer = null;

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function t(key) {
    const pack = UI_I18N[currentUiLang] || UI_I18N.en;
    return pack[key] || UI_I18N.en[key] || key;
  }

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));
  }

  function safeStorageGet(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function safeStorageSet(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (err) {
      showToast("Browser storage is full — export data.js to save your changes.");
      return false;
    }
  }

  function showToast(msg) {
    const toast = $("#vvToast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  /* ------------------------------------------------------------------------
     Fixed Search Normalization & Pre-Indexed Multi-Script Search
     ------------------------------------------------------------------------ */
  function normalizeSearchText(value) {
    return String(value == null ? "" : value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase()
      .replace(/[\u200c\u200d\uFEFF]/g, "")
      .replace(/[^\p{L}\p{N}\s]+/gu, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function rebuildSearchIndex() {
    searchIndex.clear();
    const indexScripts = ["telugu", "devanagari", "iast", "roman", "tamil", "kannada", "malayalam", "gujarati", "bengali", "oriya", "gurmukhi", "sinhala"];
    posts.forEach((post) => {
      const fields = [post.title, post.category, post.lyrics, post.meaning, post.meaningEn].filter(Boolean);
      const chunks = [];
      fields.forEach((field) => {
        chunks.push(String(field));
        indexScripts.forEach((sc) => {
          chunks.push(window.TELUGU_TO_INDIC(String(field), sc));
        });
      });
      // Also include translated category name for English/Hindi search
      if (CATEGORY_TRANSLATIONS.en[post.category]) chunks.push(CATEGORY_TRANSLATIONS.en[post.category]);
      if (CATEGORY_TRANSLATIONS.hi[post.category]) chunks.push(CATEGORY_TRANSLATIONS.hi[post.category]);
      searchIndex.set(String(post.id), normalizeSearchText(chunks.join(" ")));
    });
  }

  function parseYouTubeInput(input) {
    if (!input) return { id: "", watchUrl: "" };
    const str = String(input).trim();
    const match = str.match(/(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i);
    if (match && match[1]) {
      return { id: match[1], watchUrl: "https://www.youtube.com/watch?v=" + match[1] };
    }
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) {
      return { id: str, watchUrl: "https://www.youtube.com/watch?v=" + str };
    }
    if (/^https?:\/\//i.test(str)) {
      return { id: "", watchUrl: str };
    }
    return { id: "", watchUrl: "" };
  }

  function formatCategoryLabel(cat) {
    if (currentUiLang === "en" && CATEGORY_TRANSLATIONS.en[cat]) return CATEGORY_TRANSLATIONS.en[cat];
    if (currentUiLang === "hi" && CATEGORY_TRANSLATIONS.hi[cat]) return CATEGORY_TRANSLATIONS.hi[cat];
    return window.TELUGU_TO_INDIC(cat, currentScript);
  }

  /* ------------------------------------------------------------------------
     Data Loading & Persistence
     ------------------------------------------------------------------------ */
  function loadData() {
    const base = window.VEDIC_CHANTS_DATA || { settings: {}, categories: [], posts: [] };
    siteSettings = Object.assign({
      title: "Vedic Chants",
      subtitle: "Songs and Stotras",
      logoText: "ॐ",
      logoImage: "assets/logo.png",
      footerText: "© 2026 Vedic Chants",
      defaultUiLanguage: "en",
      adminPassword: "admin123",
      socialAccounts: [],
      about: "",
      disclaimer: "",
      privacyPolicy: "",
      contactUs: ""
    }, base.settings || {});

    categories = Array.isArray(base.categories) ? [...base.categories] : [];
    posts = Array.isArray(base.posts) ? base.posts.map((p) => ({ ...p })) : [];

    // Overlay browser-local admin edits if present
    const lsSettings = safeStorageGet(STORAGE_KEYS.settings, null);
    if (lsSettings && typeof lsSettings === "object") siteSettings = { ...siteSettings, ...lsSettings };
    const lsCats = safeStorageGet(STORAGE_KEYS.categories, null);
    if (Array.isArray(lsCats) && lsCats.length) categories = lsCats;
    const lsPosts = safeStorageGet(STORAGE_KEYS.posts, null);
    if (Array.isArray(lsPosts)) posts = lsPosts;

    currentUiLang = localStorage.getItem(STORAGE_KEYS.uiLang) || siteSettings.defaultUiLanguage || "en";
    currentScript = localStorage.getItem(STORAGE_KEYS.script) || "telugu";

    rebuildSearchIndex();
    applySiteSettings();
  }

  function applySiteSettings() {
    $("#headerTitleDisplay").textContent = siteSettings.title || "Vedic Chants";
    $("#headerSubtitleDisplay").textContent = siteSettings.subtitle || "Songs and Stotras";
    $("#footerTextDisplay").textContent = siteSettings.footerText || "© 2026 Vedic Chants";
    document.title = (siteSettings.title || "Vedic Chants") + " - " + (siteSettings.subtitle || "");

    const logoHost = $("#headerLogoDisplay");
    logoHost.innerHTML = "";
    if (siteSettings.logoImage) {
      const img = document.createElement("img");
      img.src = siteSettings.logoImage;
      img.alt = (siteSettings.title || "Vedic Chants") + " Logo";
      img.onerror = () => { logoHost.textContent = siteSettings.logoText || "ॐ"; };
      logoHost.appendChild(img);
    } else {
      logoHost.textContent = siteSettings.logoText || "ॐ";
    }

    const socialHost = $("#socialLinksDisplay");
    socialHost.innerHTML = "";
    (siteSettings.socialAccounts || []).forEach((acc) => {
      if (!acc || !acc.url) return;
      try {
        const parsed = new URL(acc.url);
        if (!["http:", "https:"].includes(parsed.protocol)) return;
        const a = document.createElement("a");
        a.href = parsed.href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.title = acc.name || "Social";
        a.setAttribute("aria-label", acc.name || "Social");
        a.textContent = (acc.name || "S").charAt(0).toUpperCase();
        socialHost.appendChild(a);
      } catch (_) {}
    });
  }

  /* ------------------------------------------------------------------------
     Theme, Dark Mode & UI Language
     ------------------------------------------------------------------------ */
  function setTheme(themeName) {
    document.body.classList.remove("theme-blue", "theme-sandalwood", "theme-black");
    const valid = ["blue", "sandalwood", "black"].includes(themeName) ? themeName : "blue";
    document.body.classList.add("theme-" + valid);
    $$(".color-dot").forEach((dot) => dot.classList.toggle("active", dot.dataset.theme === valid));
    localStorage.setItem(STORAGE_KEYS.theme, valid);
  }

  function applyDarkMode(isDark) {
    document.body.classList.toggle("dark-mode", isDark);
    const btn = $("#darkModeToggleBtn");
    if (btn) {
      btn.setAttribute("aria-pressed", isDark ? "true" : "false");
      btn.textContent = isDark ? t("light") : t("dark");
    }
    localStorage.setItem(STORAGE_KEYS.dark, isDark ? "1" : "0");
  }

  function applyUiLanguage(lang) {
    currentUiLang = UI_I18N[lang] ? lang : "en";
    localStorage.setItem(STORAGE_KEYS.uiLang, currentUiLang);
    document.documentElement.lang = currentUiLang;

    $$("[data-i18n]").forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    const search = $("#searchInput");
    if (search) search.placeholder = t("search");

    const darkBtn = $("#darkModeToggleBtn");
    if (darkBtn) {
      darkBtn.textContent = document.body.classList.contains("dark-mode") ? t("light") : t("dark");
    }

    $$(".ui-lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.uilang === currentUiLang);
    });

    renderCategories();
    if (activePostId) openPost(activePostId, false);
    else renderHome();
  }

  /* ------------------------------------------------------------------------
     Rendering: Scripts, Categories, Home Grid
     ------------------------------------------------------------------------ */
  function renderScripts() {
    const host = $("#languageList");
    host.innerHTML = "";
    window.VEDIC_LANGUAGES.forEach((lang) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lang-btn" + (currentScript === lang.code ? " active" : "");
      btn.setAttribute("aria-pressed", currentScript === lang.code ? "true" : "false");
      btn.innerHTML = `<span>${escapeHtml(lang.native)}</span><span class="lang-sub">${escapeHtml(lang.eng)}</span>`;
      btn.addEventListener("click", () => {
        currentScript = lang.code;
        localStorage.setItem(STORAGE_KEYS.script, currentScript);
        renderScripts();
        renderCategories();
        if (activePostId) openPost(activePostId, false);
        else renderHome();
      });
      li.appendChild(btn);
      host.appendChild(li);
    });
  }

  function renderCategories() {
    const host = $("#categoryList");
    const counts = { ALL: posts.length };
    categories.forEach((c) => { counts[c] = 0; });
    posts.forEach((p) => { counts[p.category] = (counts[p.category] || 0) + 1; });

    host.innerHTML = "";

    const makeItem = (catKey, label, count) => {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cat-btn" + (currentCategory === catKey ? " active" : "");
      btn.innerHTML = `<span>${escapeHtml(label)}</span><span class="badge">${count}</span>`;
      btn.addEventListener("click", () => {
        currentCategory = catKey;
        goHome();
      });
      li.appendChild(btn);
      return li;
    };

    host.appendChild(makeItem("ALL", t("allPosts"), counts.ALL));
    const ordered = [...categories];
    Object.keys(counts).forEach((k) => {
      if (k !== "ALL" && !ordered.includes(k)) ordered.push(k);
    });
    ordered.forEach((cat) => {
      host.appendChild(makeItem(cat, formatCategoryLabel(cat), counts[cat] || 0));
    });
  }

  function setSongHash(id) {
    const url = new URL(window.location.href);
    url.hash = id ? "song=" + encodeURIComponent(id) : "";
    history.pushState({ songId: id || null }, "", url);
  }

  function goHome(updateUrl = true) {
    stopAutoScroll();
    activePostId = null;
    if (updateUrl && window.location.hash) setSongHash(null);
    renderCategories();
    renderHome();
  }

  function buildFeatureBanner() {
    return `
      <section class="feature-banner">
        <div>
          <div class="section-kicker">${escapeHtml(t("bannerKicker"))}</div>
          <strong>${escapeHtml(t("bannerTitle"))}</strong>
          <p>${escapeHtml(t("bannerDesc"))}</p>
        </div>
        <div class="feature-actions">
          <button type="button" data-action="saved">☆ ${escapeHtml(t("savedChants"))}</button>
          <button type="button" data-action="recent">◷ ${escapeHtml(t("recentChants"))}</button>
          <button type="button" data-action="random">${escapeHtml(t("discover"))}</button>
        </div>
      </section>
    `;
  }

  function bindFeatureBanner(container) {
    const savedBtn = container.querySelector('[data-action="saved"]');
    const recentBtn = container.querySelector('[data-action="recent"]');
    const randomBtn = container.querySelector('[data-action="random"]');
    if (savedBtn) savedBtn.addEventListener("click", () => openLibrary("saved"));
    if (recentBtn) recentBtn.addEventListener("click", () => openLibrary("recent"));
    if (randomBtn) {
      randomBtn.addEventListener("click", () => {
        if (!posts.length) return;
        const pick = posts[Math.floor(Math.random() * posts.length)];
        openPost(pick.id, true);
      });
    }
  }

  function renderHome() {
    const main = $("#mainContent");
    const q = normalizeSearchText($("#searchInput").value || "");
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];

    const filtered = posts.filter((p) => {
      const catMatch = currentCategory === "ALL" || String(p.category || "").trim() === String(currentCategory).trim();
      if (!catMatch) return false;
      if (!terms.length) return true;
      const corpus = searchIndex.get(String(p.id)) || "";
      return terms.every((term) => corpus.includes(term));
    });

    const heading = currentCategory === "ALL" ? t("allHeading") : formatCategoryLabel(currentCategory);

    let cardsHtml = "";
    if (!filtered.length) {
      cardsHtml = `<div class="empty-state">${escapeHtml(t("noResults"))}</div>`;
    } else {
      cardsHtml = `<div class="posts-grid">` + filtered.map((p) => {
        const yt = parseYouTubeInput(p.youtube);
        const title = window.TELUGU_TO_INDIC(p.title, currentScript);
        const cat = formatCategoryLabel(p.category);
        const preview = window.TELUGU_TO_INDIC((p.lyrics || "").slice(0, 82), currentScript);
        const thumb = yt.id
          ? `<div class="post-card-thumb"><img src="https://img.youtube.com/vi/${escapeHtml(yt.id)}/hqdefault.jpg" alt="${escapeHtml(title)}" loading="lazy"><span class="post-card-play" aria-hidden="true">▶</span></div>`
          : `<div class="post-card-thumb post-card-no-video" aria-hidden="true">ॐ</div>`;
        return `
          <button type="button" class="post-card" data-post-id="${escapeHtml(p.id)}">
            ${thumb}
            <div class="post-card-cat">${escapeHtml(cat)}</div>
            <div class="post-card-title">${escapeHtml(title)}</div>
            <div class="post-card-preview">${escapeHtml(preview)}...</div>
          </button>
        `;
      }).join("") + `</div>`;
    }

    main.innerHTML = `
      ${buildFeatureBanner()}
      <h2 class="home-heading">
        <span>${escapeHtml(heading)}</span>
        <span class="home-count">${filtered.length}</span>
      </h2>
      ${cardsHtml}
    `;

    bindFeatureBanner(main);
    main.querySelectorAll(".post-card").forEach((card) => {
      card.addEventListener("click", () => openPost(card.dataset.postId, true));
    });
  }

  /* ------------------------------------------------------------------------
     Chant Reader View (Auto-Scroll, Japa Counter, Meaning, Share, Print)
     ------------------------------------------------------------------------ */
  function stopAutoScroll() {
    if (autoScrollTimer) {
      clearInterval(autoScrollTimer);
      autoScrollTimer = null;
    }
    const btn = $("#autoScrollToggleBtn");
    if (btn) btn.classList.remove("active");
  }

  function recordRecentPost(id) {
    const recent = safeStorageGet(STORAGE_KEYS.recent, []).filter((x) => String(x) !== String(id));
    recent.push(id);
    safeStorageSet(STORAGE_KEYS.recent, recent.slice(-20));
  }

  function buildMeaningLines(post) {
    const useEnglish = (currentScript === "iast" || currentScript === "roman") && post.meaningEn && post.meaningEn.trim();
    const raw = useEnglish ? post.meaningEn : (post.meaning || "");
    if (!raw.trim()) return "";
    return raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).map((line) => {
      const display = useEnglish ? line : window.TELUGU_TO_INDIC(line, currentScript);
      return `<div class="meaning-line-item">${escapeHtml(display)}</div>`;
    }).join("");
  }

  function openPost(id, updateUrl = true) {
    stopAutoScroll();
    const post = posts.find((p) => String(p.id) === String(id));
    if (!post) return goHome(false);

    activePostId = post.id;
    recordRecentPost(post.id);
    if (updateUrl) setSongHash(post.id);

    const main = $("#mainContent");
    const yt = parseYouTubeInput(post.youtube);
    const isLocalFile = window.location.protocol === "file:";
    const title = window.TELUGU_TO_INDIC(post.title, currentScript);
    const cat = formatCategoryLabel(post.category);
    const lyrics = window.TELUGU_TO_INDIC(post.lyrics, currentScript);

    let ytHtml = "";
    if (yt.watchUrl) {
      if (yt.id && !isLocalFile) {
        ytHtml = `
          <div class="yt-wrapper">
            <iframe src="https://www.youtube.com/embed/${escapeHtml(yt.id)}?rel=0" title="${escapeHtml(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            <div class="yt-open-card">
              <span>Having trouble playing?</span>
              <a href="${escapeHtml(yt.watchUrl)}" target="_blank" rel="noopener noreferrer" class="yt-watch-btn">▶ Watch on YouTube</a>
            </div>
          </div>`;
      } else {
        ytHtml = `
          <div class="yt-wrapper">
            ${yt.id ? `<a class="yt-thumb-link" href="${escapeHtml(yt.watchUrl)}" target="_blank" rel="noopener noreferrer"><img src="https://img.youtube.com/vi/${escapeHtml(yt.id)}/hqdefault.jpg" alt="${escapeHtml(title)}"></a>` : ""}
            <div class="yt-open-card">
              <span>🎬 Audio / Video available on YouTube</span>
              <a href="${escapeHtml(yt.watchUrl)}" target="_blank" rel="noopener noreferrer" class="yt-watch-btn">▶ Open on YouTube</a>
            </div>
          </div>`;
      }
    }

    const meaningHtml = buildMeaningLines(post);
    const savedList = safeStorageGet(STORAGE_KEYS.saved, []);
    const isSaved = savedList.some((x) => String(x) === String(post.id));

    main.innerHTML = `
      <button type="button" class="back-btn" id="readerBackBtn">← ${escapeHtml(t("back"))}</button>
      <div class="reader-category">${escapeHtml(cat)}</div>
      <h1 class="reader-title">${escapeHtml(title)}</h1>

      <div class="reader-toolbar">
        <button type="button" class="tool-btn" id="fontDecBtn" title="Smaller text">A-</button>
        <button type="button" class="tool-btn" id="fontResetBtn" title="Default size">A</button>
        <button type="button" class="tool-btn" id="fontIncBtn" title="Larger text">A+</button>
        <button type="button" class="tool-btn" id="companionToggleBtn">📿 ${escapeHtml(t("chantTools"))}</button>
        <button type="button" class="tool-btn" id="printChantBtn">🖨 ${escapeHtml(t("print"))}</button>
        <button type="button" class="tool-btn btn-save-chant ${isSaved ? "saved" : ""}" id="readerBookmarkBtn" aria-pressed="${isSaved}">
          ${isSaved ? "✓ " + escapeHtml(t("saved")) : "☆ " + escapeHtml(t("save"))}
        </button>
        <button type="button" class="tool-btn btn-share-toggle" id="readerShareBtn">↗ ${escapeHtml(t("share"))}</button>
      </div>

      <div class="chant-companion-bar" id="chantCompanionBar">
        <div class="scroll-group">
          <strong>Auto-Scroll:</strong>
          <button type="button" class="tool-btn" id="autoScrollToggleBtn">▶ Start</button>
          <button type="button" class="tool-btn" data-speed="1">Slow</button>
          <button type="button" class="tool-btn" data-speed="2">Med</button>
          <button type="button" class="tool-btn" data-speed="3">Fast</button>
        </div>
        <div class="japa-group">
          <strong>Japa:</strong>
          <span class="japa-count-badge" id="japaBadge">${japaCount} / ${japaTarget}</span>
          <button type="button" class="tool-btn" id="japaTapBtn">+1</button>
          <button type="button" class="tool-btn" id="japaTargetBtn">11 / 21 / 108</button>
          <button type="button" class="tool-btn" id="japaResetBtn">↺</button>
        </div>
      </div>

      <div class="share-menu" id="readerShareMenu"></div>

      ${ytHtml}

      <div class="lyrics-body" id="lyricsContainer" style="font-size:${fontSize}px;">${escapeHtml(lyrics)}</div>

      ${meaningHtml ? `
        <section class="meaning-box">
          <div class="meaning-header">
            <h3>📖 ${escapeHtml(t("meaning"))}</h3>
            <button type="button" class="tool-btn" id="toggleMeaningBtn">${escapeHtml(t("hideMeaning"))}</button>
          </div>
          <div id="meaningBody">${meaningHtml}</div>
        </section>` : ""}
    `;

    // Bind reader actions
    $("#readerBackBtn").addEventListener("click", () => goHome(true));
    $("#fontDecBtn").addEventListener("click", () => {
      fontSize = Math.max(14, fontSize - 2);
      $("#lyricsContainer").style.fontSize = fontSize + "px";
    });
    $("#fontResetBtn").addEventListener("click", () => {
      fontSize = 19;
      $("#lyricsContainer").style.fontSize = fontSize + "px";
    });
    $("#fontIncBtn").addEventListener("click", () => {
      fontSize = Math.min(34, fontSize + 2);
      $("#lyricsContainer").style.fontSize = fontSize + "px";
    });
    $("#printChantBtn").addEventListener("click", () => window.print());

    // Bookmark
    $("#readerBookmarkBtn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      const list = safeStorageGet(STORAGE_KEYS.saved, []);
      const exists = list.some((x) => String(x) === String(post.id));
      const next = exists ? list.filter((x) => String(x) !== String(post.id)) : [...list, post.id];
      safeStorageSet(STORAGE_KEYS.saved, next);
      btn.classList.toggle("saved", !exists);
      btn.setAttribute("aria-pressed", String(!exists));
      btn.textContent = !exists ? "✓ " + t("saved") : "☆ " + t("save");
      showToast(!exists ? "Saved to your library" : "Removed from saved chants");
    });

    // Share menu
    const shareMenu = $("#readerShareMenu");
    populateShareMenu(shareMenu, post);
    $("#readerShareBtn").addEventListener("click", () => shareMenu.classList.toggle("open"));

    // Companion bar (Auto-scroll + Japa counter)
    $("#companionToggleBtn").addEventListener("click", (e) => {
      const open = $("#chantCompanionBar").classList.toggle("open");
      e.currentTarget.classList.toggle("active", open);
    });

    $("#autoScrollToggleBtn").addEventListener("click", (e) => {
      if (autoScrollTimer) {
        stopAutoScroll();
        e.currentTarget.textContent = "▶ Start";
      } else {
        e.currentTarget.classList.add("active");
        e.currentTarget.textContent = "⏸ Pause";
        autoScrollTimer = setInterval(() => {
          window.scrollBy(0, autoScrollSpeed);
          if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
            stopAutoScroll();
            const btn = $("#autoScrollToggleBtn");
            if (btn) btn.textContent = "▶ Start";
          }
        }, 45);
      }
    });

    $$("[data-speed]").forEach((btn) => {
      btn.addEventListener("click", () => {
        autoScrollSpeed = Number(btn.dataset.speed) || 1;
        showToast("Auto-scroll speed: " + btn.textContent);
      });
    });

    const updateJapa = () => {
      const badge = $("#japaBadge");
      if (badge) badge.textContent = `${japaCount} / ${japaTarget}`;
    };
    $("#japaTapBtn").addEventListener("click", () => {
      japaCount += 1;
      updateJapa();
      if (japaCount === japaTarget) showToast(`Completed ${japaTarget} repetitions!`);
    });
    $("#japaTargetBtn").addEventListener("click", () => {
      japaTarget = japaTarget === 108 ? 11 : japaTarget === 11 ? 21 : 108;
      updateJapa();
    });
    $("#japaResetBtn").addEventListener("click", () => {
      japaCount = 0;
      updateJapa();
    });

    // Collapsible Meaning
    const toggleMean = $("#toggleMeaningBtn");
    if (toggleMean) {
      toggleMean.addEventListener("click", () => {
        const body = $("#meaningBody");
        const hidden = body.style.display === "none";
        body.style.display = hidden ? "block" : "none";
        toggleMean.textContent = hidden ? t("hideMeaning") : t("showMeaning");
      });
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function populateShareMenu(menu, post) {
    menu.innerHTML = "";
    const shareUrl = new URL(window.location.href);
    shareUrl.hash = "song=" + encodeURIComponent(post.id);
    const encUrl = encodeURIComponent(shareUrl.href);
    const encTitle = encodeURIComponent(post.title || "Vedic Chants");
    const encText = encodeURIComponent((post.title || "") + " - " + (post.category || ""));

    DEFAULT_SHARE_PLATFORMS.forEach((pf) => {
      const href = pf.template.replace(/\{url\}/g, encUrl).replace(/\{title\}/g, encTitle).replace(/\{text\}/g, encText);
      const a = document.createElement("a");
      a.className = "share-chip";
      a.href = href;
      if (!/^mailto:/i.test(href)) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.innerHTML = `<span class="share-dot" style="background:${escapeHtml(pf.color)}">${escapeHtml(pf.fallback)}</span><span>${escapeHtml(pf.name)}</span>`;
      menu.appendChild(a);
    });

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "share-chip";
    copyBtn.innerHTML = `<span class="share-dot" style="background:#475569">🔗</span><span>Copy Link</span>`;
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(shareUrl.href);
        showToast("Link copied to clipboard");
      } catch (_) {
        window.prompt("Copy this link:", shareUrl.href);
      }
    });
    menu.appendChild(copyBtn);
  }

  /* ------------------------------------------------------------------------
     Personal Library Drawer
     ------------------------------------------------------------------------ */
  function openLibrary(mode = "saved") {
    $("#libraryDrawer").classList.add("open");
    $("#libraryDrawer").setAttribute("aria-hidden", "false");
    $("#libraryBackdrop").classList.add("open");
    renderLibrary(mode);
  }

  function closeLibrary() {
    $("#libraryDrawer").classList.remove("open");
    $("#libraryDrawer").setAttribute("aria-hidden", "true");
    $("#libraryBackdrop").classList.remove("open");
  }

  function renderLibrary(mode) {
    $$(".drawer-tab").forEach((tab) => {
      const active = tab.dataset.libmode === mode;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });

    const ids = safeStorageGet(mode === "recent" ? STORAGE_KEYS.recent : STORAGE_KEYS.saved, []);
    const host = $("#libraryListHost");
    host.innerHTML = "";

    const validPosts = ids.slice().reverse()
      .map((id) => posts.find((p) => String(p.id) === String(id)))
      .filter(Boolean);

    if (!validPosts.length) {
      host.innerHTML = `<div class="empty-state">${mode === "recent" ? "Your recently read chants will appear here." : "Save any chant while reading to build your collection."}</div>`;
      return;
    }

    validPosts.forEach((post) => {
      const row = document.createElement("div");
      row.className = "shelf-item";
      row.innerHTML = `
        <div>
          <div class="shelf-item-title">${escapeHtml(window.TELUGU_TO_INDIC(post.title, currentScript))}</div>
          <div class="shelf-item-cat">${escapeHtml(formatCategoryLabel(post.category))}</div>
        </div>
        <button type="button" class="tool-btn">Read →</button>
      `;
      row.querySelector("button").addEventListener("click", () => {
        closeLibrary();
        openPost(post.id, true);
      });
      host.appendChild(row);
    });
  }

  /* ------------------------------------------------------------------------
     In-Page Info Modal (Fixes Blank About / Disclaimer / Privacy / Contact)
     ------------------------------------------------------------------------ */
  function openInfoModal(pageKey) {
    const titleMap = {
      about: t("about"),
      disclaimer: t("disclaimer"),
      privacyPolicy: t("privacy"),
      contactUs: t("contact")
    };
    const fallbackText = {
      about: "Vedic Chants is a devotional and educational collection created to make sacred stotras and traditional hymns easy to read across Indian scripts.",
      disclaimer: "Content is provided for devotional, cultural, and educational purposes. Please consult traditional teachers or authoritative texts where precision is essential.",
      privacyPolicy: "This static website runs locally in your browser and stores only your preferences, saved chants, and local admin edits in browser storage.",
      contactUs: "For corrections, suggestions, or new chant requests, please reach out to the site administrator."
    };

    const content = (siteSettings[pageKey] && String(siteSettings[pageKey]).trim()) || fallbackText[pageKey] || "";
    $("#infoModalTitle").textContent = titleMap[pageKey] || "Information";
    $("#infoModalBody").textContent = content;
    $("#infoModal").classList.add("open");
  }

  function closeInfoModal() {
    $("#infoModal").classList.remove("open");
  }

  /* ------------------------------------------------------------------------
     Hidden Admin Dashboard (Ctrl+Shift+A, 5x Logo Tap, or #admin)
     ------------------------------------------------------------------------ */
  function openAdminModal() {
    $("#adminModal").classList.add("open");
    $("#adminLoginError").textContent = "";
    if (sessionStorage.getItem("vc_admin_unlocked") === "1") {
      showAdminDashboard();
    } else {
      $("#adminLoginSection").style.display = "block";
      $("#adminDashboardSection").style.display = "none";
      setTimeout(() => $("#adminPasswordInput").focus(), 50);
    }
  }

  function closeAdminModal() {
    $("#adminModal").classList.remove("open");
    if (window.location.hash === "#admin") {
      history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  function showAdminDashboard() {
    $("#adminLoginSection").style.display = "none";
    $("#adminDashboardSection").style.display = "block";
    switchAdminTab("posts");
  }

  function setAdminLanguage(lang) {
    const target = lang === "te" ? "te" : "en";
    localStorage.setItem(STORAGE_KEYS.adminLang, target);
    $$(".admin-lang-btn").forEach((b) => b.classList.toggle("active", b.dataset.adminlang === target));
    $$("[data-admin-en]").forEach((el) => {
      const val = target === "te" ? el.dataset.adminTe : el.dataset.adminEn;
      if (val) el.innerHTML = val;
    });
  }

  function switchAdminTab(tab) {
    $$(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    $("#tabPostsContent").style.display = tab === "posts" ? "block" : "none";
    $("#tabCategoriesContent").style.display = tab === "categories" ? "block" : "none";
    $("#tabSettingsContent").style.display = tab === "settings" ? "block" : "none";

    if (tab === "posts") {
      populateCategoryDropdown();
      renderAdminPostsList();
    } else if (tab === "categories") {
      renderAdminCategoriesList();
    } else if (tab === "settings") {
      populateSettingsForm();
    }
  }

  function populateCategoryDropdown() {
    const sel = $("#postCategory");
    const prev = sel.value;
    sel.innerHTML = "";
    const all = [...categories];
    posts.forEach((p) => { if (p.category && !all.includes(p.category)) all.push(p.category); });
    all.forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = CATEGORY_TRANSLATIONS.en[cat] ? `${cat} (${CATEGORY_TRANSLATIONS.en[cat]})` : cat;
      sel.appendChild(opt);
    });
    if (prev && all.includes(prev)) sel.value = prev;
  }

  function updateLivePreview() {
    const raw = $("#postLyrics").value;
    const host = $("#liveLyricsPreview");
    if (!raw.trim()) {
      host.textContent = "Start typing lyrics above to preview how they transliterate...";
      return;
    }
    host.textContent = window.TELUGU_TO_INDIC(raw.slice(0, 400), previewScript);
  }

  function resetPostForm() {
    $("#editPostId").value = "";
    $("#postTitle").value = "";
    $("#postLyrics").value = "";
    $("#postMeaning").value = "";
    $("#postMeaningEn").value = "";
    $("#postYoutube").value = "";
    $("#ytPreviewHint").textContent = "";
    $("#postFormHeading").textContent = "➕ Add New Chant / Song";
    $("#resetPostFormBtn").style.display = "none";
    updateLivePreview();
  }

  function renderAdminPostsList() {
    $("#adminPostCount").textContent = String(posts.length);
    const host = $("#adminPostsList");
    host.innerHTML = "";
    posts.forEach((post) => {
      const row = document.createElement("div");
      row.className = "admin-list-row";
      row.innerHTML = `
        <div>
          <strong>${escapeHtml(post.title)}</strong>
          <div class="shelf-item-cat">${escapeHtml(post.category)}</div>
        </div>
        <div class="admin-list-actions">
          <button type="button" class="btn-secondary btn-sm edit-btn">✏️ Edit</button>
          <button type="button" class="btn-danger btn-sm del-btn">🗑️</button>
        </div>
      `;
      row.querySelector(".edit-btn").addEventListener("click", () => {
        populateCategoryDropdown();
        $("#editPostId").value = post.id;
        $("#postTitle").value = post.title || "";
        $("#postCategory").value = post.category || categories[0] || "";
        $("#postLyrics").value = post.lyrics || "";
        $("#postMeaning").value = post.meaning || "";
        $("#postMeaningEn").value = post.meaningEn || "";
        $("#postYoutube").value = post.youtube || "";
        $("#postFormHeading").textContent = "✏️ Editing: " + post.title;
        $("#resetPostFormBtn").style.display = "inline-flex";
        updateLivePreview();
        $("#adminModal .modal-box").scrollTo({ top: 0, behavior: "smooth" });
      });
      row.querySelector(".del-btn").addEventListener("click", () => {
        if (!confirm(`Delete "${post.title}"?`)) return;
        posts = posts.filter((p) => p.id !== post.id);
        safeStorageSet(STORAGE_KEYS.posts, posts);
        rebuildSearchIndex();
        renderCategories();
        renderAdminPostsList();
        renderHome();
        showToast("Chant deleted");
      });
      host.appendChild(row);
    });
  }

  function renderAdminCategoriesList() {
    const host = $("#adminCategoriesList");
    host.innerHTML = "";
    categories.forEach((cat, idx) => {
      const row = document.createElement("div");
      row.className = "admin-list-row";
      row.innerHTML = `
        <strong>${escapeHtml(cat)}</strong>
        <div class="admin-list-actions">
          <button type="button" class="btn-secondary btn-sm edit-btn">✏️ Rename</button>
          <button type="button" class="btn-danger btn-sm del-btn">🗑️</button>
        </div>
      `;
      row.querySelector(".edit-btn").addEventListener("click", () => {
        const next = prompt("Rename category:", cat);
        if (!next || !next.trim()) return;
        const clean = next.trim();
        categories[idx] = clean;
        posts.forEach((p) => { if (p.category === cat) p.category = clean; });
        if (currentCategory === cat) currentCategory = clean;
        safeStorageSet(STORAGE_KEYS.categories, categories);
        safeStorageSet(STORAGE_KEYS.posts, posts);
        rebuildSearchIndex();
        renderCategories();
        renderAdminCategoriesList();
        renderHome();
      });
      row.querySelector(".del-btn").addEventListener("click", () => {
        if (!confirm(`Remove category "${cat}"?`)) return;
        categories.splice(idx, 1);
        if (currentCategory === cat) currentCategory = "ALL";
        safeStorageSet(STORAGE_KEYS.categories, categories);
        renderCategories();
        renderAdminCategoriesList();
        renderHome();
      });
      host.appendChild(row);
    });
  }

  function renderSocialEditor(accounts) {
    const host = $("#socialAccountsEditor");
    host.innerHTML = "";
    (accounts || []).forEach((acc) => {
      const row = document.createElement("div");
      row.className = "social-row";
      row.innerHTML = `
        <input type="text" class="form-control soc-name" placeholder="Platform (e.g. YouTube)" value="${escapeHtml(acc.name || "")}">
        <input type="url" class="form-control soc-url" placeholder="https://..." value="${escapeHtml(acc.url || "")}">
        <button type="button" class="btn-danger btn-sm">✕</button>
      `;
      row.querySelector("button").addEventListener("click", () => row.remove());
      host.appendChild(row);
    });
  }

  function populateSettingsForm() {
    $("#settingSiteTitle").value = siteSettings.title || "";
    $("#settingSiteSubtitle").value = siteSettings.subtitle || "";
    $("#settingFooterText").value = siteSettings.footerText || "";
    $("#settingAdminPassword").value = "";
    $("#settingAbout").value = siteSettings.about || "";
    $("#settingDisclaimer").value = siteSettings.disclaimer || "";
    $("#settingPrivacyPolicy").value = siteSettings.privacyPolicy || "";
    $("#settingContactUs").value = siteSettings.contactUs || "";
    tempLogoDataUrl = siteSettings.logoImage || "assets/logo.png";
    $("#settingLogoPreview").src = tempLogoDataUrl;
    renderSocialEditor(siteSettings.socialAccounts || []);
  }

  function resizeImageToDataUrl(file, maxSize, callback) {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        callback(canvas.toDataURL("image/png"));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  function exportUpdatedDataJs() {
    const payload = {
      settings: siteSettings,
      categories: categories,
      posts: posts
    };
    const fileContent =
      "/* ==========================================================================\n" +
      "   Vedic Chants — Site Content & Configuration (js/data.js)\n" +
      "   Edit this file directly or replace it with the exported copy from Admin.\n" +
      "   ========================================================================== */\n\n" +
      "window.VEDIC_CHANTS_DATA = " + JSON.stringify(payload, null, 2) + ";\n";

    const blob = new Blob([fileContent], { type: "application/javascript;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "data.js";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    showToast("Downloaded data.js — replace js/data.js in your folder");
  }

  /* ------------------------------------------------------------------------
     Event Wiring & Initialization
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    loadData();

    // Appearance init
    setTheme(localStorage.getItem(STORAGE_KEYS.theme) || "blue");
    applyDarkMode(localStorage.getItem(STORAGE_KEYS.dark) === "1");
    renderScripts();
    applyUiLanguage(currentUiLang);

    // Theme & Dark mode buttons
    $$(".color-dot").forEach((dot) => {
      dot.addEventListener("click", () => setTheme(dot.dataset.theme));
    });
    $("#darkModeToggleBtn").addEventListener("click", () => {
      applyDarkMode(!document.body.classList.contains("dark-mode"));
    });

    // UI Language segmented buttons
    $$(".ui-lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => applyUiLanguage(btn.dataset.uilang));
    });

    // Brand Home + Secret 5-tap Admin Trigger
    const brand = $("#brandHomeBtn");
    brand.addEventListener("click", () => {
      logoTapCount += 1;
      clearTimeout(logoTapTimer);
      logoTapTimer = setTimeout(() => { logoTapCount = 0; }, 2200);
      if (logoTapCount >= 5) {
        logoTapCount = 0;
        openAdminModal();
        return;
      }
      goHome(true);
    });
    brand.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); goHome(true); }
    });

    // Debounced Search
    let searchTimer = null;
    const searchInput = $("#searchInput");
    searchInput.addEventListener("input", () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => {
        if (activePostId) goHome(true);
        else renderHome();
      }, 120);
    });

    // Library Drawer
    $("#openLibraryBtn").addEventListener("click", () => openLibrary("saved"));
    $("#closeLibraryBtn").addEventListener("click", closeLibrary);
    $("#libraryBackdrop").addEventListener("click", closeLibrary);
    $$(".drawer-tab").forEach((tab) => {
      tab.addEventListener("click", () => renderLibrary(tab.dataset.libmode));
    });

    // Footer Info Modal (About, Disclaimer, Privacy Policy, Contact Us)
    $$(".footer-link-btn").forEach((btn) => {
      btn.addEventListener("click", () => openInfoModal(btn.dataset.page));
    });
    $("#closeInfoModalBtn").addEventListener("click", closeInfoModal);
    $("#infoModal").addEventListener("click", (e) => { if (e.target.id === "infoModal") closeInfoModal(); });

    // Admin Modal Controls
    setAdminLanguage(localStorage.getItem(STORAGE_KEYS.adminLang) || "en");
    $$(".admin-lang-btn").forEach((btn) => {
      btn.addEventListener("click", () => setAdminLanguage(btn.dataset.adminlang));
    });
    $("#closeAdminBtn").addEventListener("click", closeAdminModal);
    $("#adminModal").addEventListener("click", (e) => { if (e.target.id === "adminModal") closeAdminModal(); });

    const attemptLogin = () => {
      const entered = $("#adminPasswordInput").value;
      const expected = siteSettings.adminPassword || "admin123";
      if (entered === expected) {
        sessionStorage.setItem("vc_admin_unlocked", "1");
        $("#adminPasswordInput").value = "";
        $("#adminLoginError").textContent = "";
        showAdminDashboard();
      } else {
        $("#adminLoginError").textContent = "Incorrect password. Please try again.";
      }
    };
    $("#loginSubmitBtn").addEventListener("click", attemptLogin);
    $("#adminPasswordInput").addEventListener("keydown", (e) => { if (e.key === "Enter") attemptLogin(); });
    $("#logoutBtn").addEventListener("click", () => {
      sessionStorage.removeItem("vc_admin_unlocked");
      closeAdminModal();
      showToast("Logged out of Admin");
    });

    $$(".tab-btn").forEach((btn) => btn.addEventListener("click", () => switchAdminTab(btn.dataset.tab)));
    $("#resetPostFormBtn").addEventListener("click", resetPostForm);
    $("#postLyrics").addEventListener("input", updateLivePreview);
    $$(".preview-pill").forEach((pill) => {
      pill.addEventListener("click", () => {
        previewScript = pill.dataset.preview;
        $$(".preview-pill").forEach((p) => p.classList.toggle("active", p === pill));
        updateLivePreview();
      });
    });
    $("#postYoutube").addEventListener("input", () => {
      const yt = parseYouTubeInput($("#postYoutube").value);
      $("#ytPreviewHint").textContent = yt.id ? `✓ Detected YouTube Video ID: ${yt.id}` : "";
    });

    $("#savePostBtn").addEventListener("click", () => {
      const editId = $("#editPostId").value;
      const title = $("#postTitle").value.trim();
      const category = $("#postCategory").value;
      const lyrics = $("#postLyrics").value.trim();
      const meaning = $("#postMeaning").value.trim();
      const meaningEn = $("#postMeaningEn").value.trim();
      const youtube = $("#postYoutube").value.trim();

      if (!title || !lyrics) {
        showToast("Please enter both Title and Lyrics");
        return;
      }

      if (editId) {
        const idx = posts.findIndex((p) => String(p.id) === String(editId));
        if (idx !== -1) posts[idx] = { id: editId, title, category, lyrics, meaning, meaningEn, youtube };
        showToast("Chant updated!");
      } else {
        posts.unshift({ id: "post-" + Date.now(), title, category, lyrics, meaning, meaningEn, youtube });
        showToast("New chant saved!");
      }

      safeStorageSet(STORAGE_KEYS.posts, posts);
      rebuildSearchIndex();
      resetPostForm();
      renderCategories();
      renderAdminPostsList();
      renderHome();
    });

    $("#addCategoryBtn").addEventListener("click", () => {
      const input = $("#newCategoryInput");
      const name = input.value.trim();
      if (!name) return;
      if (categories.includes(name)) { showToast("Category already exists"); return; }
      categories.push(name);
      input.value = "";
      safeStorageSet(STORAGE_KEYS.categories, categories);
      renderCategories();
      renderAdminCategoriesList();
      showToast("Category added");
    });

    $("#settingLogoFile").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      resizeImageToDataUrl(file, 192, (dataUrl) => {
        tempLogoDataUrl = dataUrl;
        $("#settingLogoPreview").src = dataUrl;
      });
    });
    $("#resetLogoBtn").addEventListener("click", () => {
      tempLogoDataUrl = "assets/logo.png";
      $("#settingLogoPreview").src = tempLogoDataUrl;
      $("#settingLogoFile").value = "";
    });
    $("#addSocialAccountBtn").addEventListener("click", () => {
      const existing = $$("#socialAccountsEditor .social-row").map((r) => ({
        name: r.querySelector(".soc-name").value.trim(),
        url: r.querySelector(".soc-url").value.trim()
      }));
      existing.push({ name: "", url: "" });
      renderSocialEditor(existing);
    });

    $("#saveSettingsBtn").addEventListener("click", () => {
      siteSettings.title = $("#settingSiteTitle").value.trim() || siteSettings.title;
      siteSettings.subtitle = $("#settingSiteSubtitle").value.trim() || siteSettings.subtitle;
      siteSettings.footerText = $("#settingFooterText").value.trim() || siteSettings.footerText;
      const newPwd = $("#settingAdminPassword").value.trim();
      if (newPwd) siteSettings.adminPassword = newPwd;
      siteSettings.logoImage = tempLogoDataUrl;
      siteSettings.about = $("#settingAbout").value.trim();
      siteSettings.disclaimer = $("#settingDisclaimer").value.trim();
      siteSettings.privacyPolicy = $("#settingPrivacyPolicy").value.trim();
      siteSettings.contactUs = $("#settingContactUs").value.trim();
      siteSettings.socialAccounts = $$("#socialAccountsEditor .social-row").map((r) => ({
        name: r.querySelector(".soc-name").value.trim(),
        url: r.querySelector(".soc-url").value.trim()
      })).filter((x) => x.name && x.url);

      safeStorageSet(STORAGE_KEYS.settings, siteSettings);
      applySiteSettings();
      showToast("Settings saved!");
    });

    // Export / Import
    $("#exportDataJsBtn").addEventListener("click", exportUpdatedDataJs);
    $("#exportJsonBtn").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify({ settings: siteSettings, categories, posts }, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "vedic-chants-backup.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    });
    $("#importJsonInput").addEventListener("change", (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (Array.isArray(parsed)) posts = parsed;
          else {
            if (Array.isArray(parsed.posts)) posts = parsed.posts;
            if (Array.isArray(parsed.categories)) categories = parsed.categories;
            if (parsed.settings) siteSettings = { ...siteSettings, ...parsed.settings };
          }
          safeStorageSet(STORAGE_KEYS.posts, posts);
          safeStorageSet(STORAGE_KEYS.categories, categories);
          safeStorageSet(STORAGE_KEYS.settings, siteSettings);
          rebuildSearchIndex();
          applySiteSettings();
          renderCategories();
          renderAdminPostsList();
          renderAdminCategoriesList();
          renderHome();
          showToast("Backup restored!");
        } catch (_) {
          showToast("Invalid JSON backup file");
        }
      };
      reader.readAsText(file);
    });

    // Scroll Progress & Single Back-to-Top Button
    const progressEl = $("#readingProgress");
    const topBtn = $("#backToTopBtn");
    window.addEventListener("scroll", () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressEl.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
      topBtn.classList.toggle("visible", window.scrollY > 380);
    }, { passive: true });
    topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    // Global Keyboard Shortcuts (Ctrl+K search, Ctrl+Shift+A hidden admin, Escape close modals)
    document.addEventListener("keydown", (e) => {
      const key = (e.key || "").toLowerCase();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === "a") {
        e.preventDefault();
        openAdminModal();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && key === "k") {
        e.preventDefault();
        searchInput.focus();
        searchInput.select();
        return;
      }
      if (key === "escape") {
        closeLibrary();
        closeInfoModal();
        closeAdminModal();
      }
    });

    // Route Initial Hash (#song=<id> or #admin)
    const handleHash = () => {
      if (window.location.hash === "#admin") {
        openAdminModal();
        return;
      }
      const match = window.location.hash.match(/^#song=(.+)$/);
      if (match) {
        const songId = decodeURIComponent(match[1]);
        if (posts.some((p) => String(p.id) === String(songId))) {
          openPost(songId, false);
          return;
        }
      }
      if (activePostId) goHome(false);
    };
    window.addEventListener("hashchange", handleHash);
    window.addEventListener("popstate", handleHash);
    handleHash();
  });
})();
