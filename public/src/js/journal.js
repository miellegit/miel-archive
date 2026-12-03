/**
 * MIEL — Journal SPA Yönlendiricisi, Üretken Kapak Yönetimi ve Makale Okuyucusu
 *
 * Sözleşmeler:
 * - Rotalar: "/" (ana sayfa), "/blog" (Journal dizini), "/blog/<slug>" (makale), bilinmeyen slug -> [data-journal-notfound]
 * - QA DOM Kancaları: #journal, [data-journal-card], [data-journal-view="index"],
 *   [data-journal-view="article"], [data-journal-article-title], [data-journal-notfound]
 * - CSP uyumlu: Inline script/event handler yok, tüm DOM inşası textContent/createElement ile yapılır.
 */
import { JOURNAL_META, JOURNAL_POSTS } from "../data/blog.js";
import { SITE_CONFIG } from "../config.js";

const MONTHS_TR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık"
];

const HOME_TITLE = "Miel — Gerçek Zamanlı 3D Işık Heykelleri & Ege Yazgaç Journal";
const HOME_DESCRIPTION =
  "Saf beyaz tuval üzerinde gerçek zamanlı 3D WebGL ışık heykelleri ve Ege Yazgaç'ın creative coding, shader ve design system günlüğü (Journal).";

function formatTurkishDate(isoDate) {
  const parts = String(isoDate || "").split("-");
  if (parts.length !== 3) return isoDate;
  const year = parts[0];
  const monthIdx = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  const monthName = MONTHS_TR[monthIdx] || parts[1];
  return `${day} ${monthName} ${year}`;
}

function slugifyHeading(text, index) {
  const map = {
    ç: "c",
    ğ: "g",
    ı: "i",
    İ: "i",
    ö: "o",
    ş: "s",
    ü: "u",
    Ç: "c",
    Ğ: "g",
    Ö: "o",
    Ş: "s",
    Ü: "u"
  };
  const normalized = String(text || "")
    .replace(/[çğıİöşüÇĞÖŞÜ]/g, (ch) => map[ch] || ch)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized || `bolum-${index + 1}`;
}

function createEl(tag, className, textContent) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (typeof textContent === "string") el.textContent = textContent;
  return el;
}

function rgbTupleToCss(tuple, fallback = "59, 123, 255") {
  if (!Array.isArray(tuple) || tuple.length < 3) return `rgb(${fallback})`;
  const r = Math.round(Math.max(0, Math.min(1, Number(tuple[0]) || 0)) * 255);
  const g = Math.round(Math.max(0, Math.min(1, Number(tuple[1]) || 0)) * 255);
  const b = Math.round(Math.max(0, Math.min(1, Number(tuple[2]) || 0)) * 255);
  return `rgb(${r}, ${g}, ${b})`;
}

function applyPostColorVars(target, post) {
  if (!target || !post) return;
  if (post.accentColor) target.style.setProperty("--post-accent", post.accentColor);
  if (post.accentRgb) target.style.setProperty("--post-accent-rgb", post.accentRgb);
  const cols = post.cover?.colors;
  if (Array.isArray(cols)) {
    target.style.setProperty("--post-c0", rgbTupleToCss(cols[0], "244, 247, 255"));
    target.style.setProperty("--post-c1", rgbTupleToCss(cols[1], post.accentRgb || "59, 123, 255"));
    target.style.setProperty("--post-c2", rgbTupleToCss(cols[2], post.accentRgb || "124, 92, 255"));
    target.style.setProperty("--post-c3", rgbTupleToCss(cols[3], "142, 200, 255"));
  }
}

function createPaletteDots(colors) {
  const wrap = createEl("div", "card-palette-dots");
  wrap.setAttribute("aria-hidden", "true");
  const list = Array.isArray(colors) && colors.length ? colors.slice(0, 4) : [];
  for (const rgb of list) {
    const dot = createEl("span", "card-palette-dot");
    dot.style.backgroundColor = rgbTupleToCss(rgb);
    wrap.appendChild(dot);
  }
  return wrap;
}

async function copyText(text) {
  let copied = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(text);
      copied = true;
    }
  } catch {
    copied = false;
  }

  if (!copied) {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.top = "0";
    helper.style.left = "-9999px";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.focus({ preventScroll: true });
    helper.select();
    helper.setSelectionRange(0, helper.value.length);
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    document.body.removeChild(helper);
  }
  return copied;
}

function updateMetaTags({ title, description, pathname, ogType = "website", robots = "index, follow" }) {
  document.title = title;
  const descEl = document.querySelector('meta[name="description"]');
  if (descEl) descEl.setAttribute("content", description);

  const robotsEl = document.querySelector('meta[name="robots"]');
  if (robotsEl) robotsEl.setAttribute("content", robots);

  const ogTypeEl = document.querySelector('meta[property="og:type"]');
  if (ogTypeEl) ogTypeEl.setAttribute("content", ogType);

  const ogTitle = document.querySelector('meta[property="og:title"]');
  if (ogTitle) ogTitle.setAttribute("content", title);

  const ogDesc = document.querySelector('meta[property="og:description"]');
  if (ogDesc) ogDesc.setAttribute("content", description);

  const twTitle = document.querySelector('meta[name="twitter:title"]');
  if (twTitle) twTitle.setAttribute("content", title);

  const twDesc = document.querySelector('meta[name="twitter:description"]');
  if (twDesc) twDesc.setAttribute("content", description);

  const canonicalUrl = `${SITE_CONFIG.siteUrl}${pathname === "/" ? "/" : pathname}`;
  const canonicalEl = document.querySelector('link[rel="canonical"]');
  if (canonicalEl) canonicalEl.setAttribute("href", canonicalUrl);

  const ogUrl = document.querySelector('meta[property="og:url"]');
  if (ogUrl) ogUrl.setAttribute("content", canonicalUrl);
}

function parseRoute(pathname, search) {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname || "/";
  if (cleanPath === "/" || cleanPath === "/index.html") {
    return { type: "home", path: "/" };
  }
  if (cleanPath === "/blog") {
    const params = new URLSearchParams(search || "");
    return { type: "index", path: "/blog", tag: params.get("tag") || "Tümü" };
  }
  if (cleanPath.startsWith("/blog/")) {
    const slug = decodeURIComponent(cleanPath.slice("/blog/".length));
    if (!slug || slug.includes("/")) {
      return { type: "notfound", path: cleanPath, slug };
    }
    const postIndex = JOURNAL_POSTS.findIndex((p) => p.slug === slug);
    if (postIndex === -1) {
      return { type: "notfound", path: cleanPath, slug };
    }
    return {
      type: "article",
      path: `/blog/${slug}`,
      slug,
      post: JOURNAL_POSTS[postIndex],
      postIndex
    };
  }
  return { type: "home", path: "/" };
}

function collectTags() {
  const tags = [];
  for (const post of JOURNAL_POSTS) {
    for (const tag of post.tags || []) {
      if (!tags.includes(tag)) tags.push(tag);
    }
  }
  return tags;
}

export function initJournalRouter({
  engine,
  prefersReducedMotion = false,
  onBeforeHomeLeave,
  onAfterHomeEnter,
  onRouteRendered
}) {
  const homeView = document.getElementById("home-view");
  const routeRoot = document.getElementById("journal-route-root");
  const homeGrid = document.getElementById("home-journal-grid");
  const allPostsLink = document.getElementById("journal-all-link");

  const homeCoverCanvases = new Set();
  const routeCoverCanvases = new Set();
  const scrollPositions = new Map();
  let tocObserver = null;
  let articleScrollHandler = null;
  let articleRafId = null;
  let currentRouteKey = "";

  function unregisterCanvasSet(set) {
    for (const canvas of set) {
      engine.unregister(canvas);
    }
    set.clear();
  }

  function cleanupArticleListeners() {
    if (tocObserver) {
      tocObserver.disconnect();
      tocObserver = null;
    }
    if (articleRafId !== null) {
      cancelAnimationFrame(articleRafId);
      articleRafId = null;
    }
    if (articleScrollHandler) {
      window.removeEventListener("scroll", articleScrollHandler);
      articleScrollHandler = null;
    }
    document.documentElement.style.removeProperty("--reading-progress");
    document.body.style.removeProperty("--post-accent");
    document.body.style.removeProperty("--post-accent-rgb");
    document.body.style.removeProperty("--post-c0");
    document.body.style.removeProperty("--post-c1");
    document.body.style.removeProperty("--post-c2");
    document.body.style.removeProperty("--post-c3");
    const spectrumBar = document.getElementById("scroll-spectrum-bar");
    if (spectrumBar) spectrumBar.classList.remove("is-article");
  }

  function buildJournalCard(post, canvasRegistry, options = {}) {
    const { variant = "editorial", issueNumber = 1, delayIndex = 0 } = options;
    const issueText = String(issueNumber).padStart(2, "0");

    const card = createEl("a", `journal-card journal-card--${variant}`);
    card.href = `/blog/${post.slug}`;
    card.setAttribute("data-journal-card", "");
    card.setAttribute("data-card-variant", variant);
    card.setAttribute("data-spa-link", "");
    card.setAttribute("data-reveal", "");
    if (delayIndex > 0 && delayIndex <= 3) {
      card.setAttribute("data-reveal-delay", String(delayIndex));
    }
    applyPostColorVars(card, post);

    const media = createEl("div", "journal-card-media");
    const canvas = createEl("canvas", "journal-cover-canvas");
    canvas.setAttribute("aria-hidden", "true");
    media.appendChild(canvas);

    media.appendChild(createEl("span", "journal-issue-badge", `NO. ${issueText}`));
    media.appendChild(createEl("span", "journal-reading-badge", `${post.readingMinutes} dk okuma`));
    if (post.cover?.colors) {
      media.appendChild(createPaletteDots(post.cover.colors));
    }
    card.appendChild(media);

    const body = createEl("div", "journal-card-body");

    if (variant === "tinted") {
      const wm = createEl("span", "journal-card-watermark", issueText);
      wm.setAttribute("aria-hidden", "true");
      body.appendChild(wm);
    }

    if (variant === "featured") {
      const featEye = createEl("span", "mono-meta journal-featured-eyebrow", `ÖNE ÇIKAN · NO. ${issueText}`);
      body.appendChild(featEye);
    }

    const metaRow = createEl("div", "journal-card-meta");
    if (variant === "featured" && Array.isArray(post.tags) && post.tags.length > 1) {
      const tagsWrap = createEl("div", "journal-card-tags");
      for (const tag of post.tags.slice(0, 3)) {
        tagsWrap.appendChild(createEl("span", "journal-card-tag", tag));
      }
      metaRow.appendChild(tagsWrap);
    } else {
      const primaryTag = (post.tags && post.tags[0]) || "Journal";
      metaRow.appendChild(createEl("span", "journal-card-tag", primaryTag));
    }
    const timeEl = createEl("time", "mono-meta muted", formatTurkishDate(post.date));
    timeEl.setAttribute("datetime", post.date);
    metaRow.appendChild(timeEl);

    const titleEl = createEl("h3", "journal-card-title", post.title);
    const dekEl = createEl("p", "journal-card-dek", post.dek);

    const cta = createEl("span", "journal-card-cta");
    cta.appendChild(createEl("span", "", variant === "featured" ? "Makaleyi İncele" : "Yazıyı oku"));
    const arrow = createEl("span", "cta-arrow", "→");
    arrow.setAttribute("aria-hidden", "true");
    cta.appendChild(arrow);

    body.append(metaRow, titleEl, dekEl, cta);
    card.appendChild(body);

    canvasRegistry.add(canvas);
    return { card, canvas };
  }

  function registerCardCanvases(entries) {
    for (const { post, canvas, card } of entries) {
      engine.register(canvas, {
        shape: "journal-cover",
        seed: post.cover?.seed ?? 1.5,
        colors: post.cover?.colors,
        hoverTarget: card,
        grain: 0.014,
        speed: 0.24
      });
    }
  }

  function renderHomeTeaser() {
    if (!homeGrid) return;
    unregisterCanvasSet(homeCoverCanvases);
    homeGrid.innerHTML = "";

    if (allPostsLink) {
      const countText = String(JOURNAL_POSTS.length).padStart(2, "0");
      allPostsLink.innerHTML = "";
      allPostsLink.appendChild(createEl("span", "", `Tüm yazılar (${countText})`));
      const arrow = createEl("span", "btn-arrow", "→");
      arrow.setAttribute("aria-hidden", "true");
      allPostsLink.appendChild(arrow);
    }

    const latestThree = JOURNAL_POSTS.slice(0, 3);
    const toRegister = [];
    latestThree.forEach((post, idx) => {
      const variant = idx === 0 ? "featured" : "split";
      const { card, canvas } = buildJournalCard(post, homeCoverCanvases, {
        variant,
        issueNumber: idx + 1,
        delayIndex: idx
      });
      card.classList.add("is-visible");
      homeGrid.appendChild(card);
      toRegister.push({ post, canvas, card });
    });

    registerCardCanvases(toRegister);
  }

  function renderBlogIndex(activeTag = "Tümü") {
    unregisterCanvasSet(routeCoverCanvases);
    cleanupArticleListeners();
    if (!routeRoot) return;

    routeRoot.innerHTML = "";
    const view = createEl("section", "journal-index-page container");
    view.setAttribute("data-journal-view", "index");
    view.setAttribute("aria-labelledby", "journal-index-title");

    // Header (Editorial Masthead)
    const header = createEl("header", "journal-index-header");
    const mastheadAura = createEl("div", "journal-masthead-aura");
    mastheadAura.setAttribute("aria-hidden", "true");
    header.appendChild(mastheadAura);

    const micro = createEl("div", "section-micro-header");
    const dot = createEl("span", "micro-accent-dot dot-journal");
    dot.setAttribute("aria-hidden", "true");
    const microLabel = createEl("span", "mono-meta muted", `JOURNAL · ${JOURNAL_META.author.toUpperCase()}`);
    micro.append(dot, microLabel);

    const titleRow = createEl("div", "journal-index-title-row");
    const h1 = createEl("h1", "journal-index-title");
    h1.id = "journal-index-title";
    h1.tabIndex = -1;
    h1.appendChild(document.createTextNode(`${JOURNAL_META.title} `));
    const subSpan = createEl("span", "journal-title-sub serif-italic", "& teknik notlar");
    h1.appendChild(subSpan);

    const countPill = createEl("span", "journal-count-pill");
    countPill.id = "journal-count-pill";
    titleRow.append(h1, countPill);

    const desc = createEl("p", "journal-index-desc", JOURNAL_META.description);

    const totalMinutes = JOURNAL_POSTS.reduce((acc, p) => acc + (Number(p.readingMinutes) || 0), 0);
    const telemetry = createEl("div", "journal-telemetry-strip mono-meta muted");
    telemetry.appendChild(createEl("span", "", "CİLT 02 · 2026"));
    telemetry.appendChild(createEl("span", "spec-dot", "·"));
    telemetry.appendChild(createEl("span", "", `${String(JOURNAL_POSTS.length).padStart(2, "0")} YAZI`));
    telemetry.appendChild(createEl("span", "spec-dot", "·"));
    telemetry.appendChild(createEl("span", "", `TOPLAM ${totalMinutes} DK OKUMA`));

    header.append(micro, titleRow, desc, telemetry);

    // Filter bar
    const allTags = ["Tümü", ...collectTags()];
    const filterBar = createEl("div", "tag-filter-bar");
    filterBar.setAttribute("role", "group");
    filterBar.setAttribute("aria-label", "Konu filtreleri");

    const liveStatus = createEl("p", "sr-only");
    liveStatus.setAttribute("aria-live", "polite");

    const grid = createEl("div", "journal-grid journal-index-grid");

    const emptyBox = createEl("div", "journal-empty-state");
    emptyBox.setAttribute("data-journal-empty", "");
    emptyBox.hidden = true;
    const emptyTitle = createEl("h2", "journal-empty-title", "Bu etikette henüz yazı bulunmuyor");
    const emptyDesc = createEl(
      "p",
      "journal-empty-desc",
      "Tüm teknik notları ve shader çalışmalarını görmek için filtreyi sıfırlayabilirsiniz."
    );
    const resetBtn = createEl("button", "btn-ghost", "Tüm yazıları göster");
    resetBtn.type = "button";
    emptyBox.append(emptyTitle, emptyDesc, resetBtn);

    let currentTag = allTags.includes(activeTag) ? activeTag : "Tümü";
    const BENTO_VARIANTS = ["featured", "editorial", "tinted", "compact", "editorial", "tinted"];

    function applyFilter(nextTag, updateUrl = false) {
      currentTag = allTags.includes(nextTag) ? nextTag : "Tümü";
      unregisterCanvasSet(routeCoverCanvases);
      grid.innerHTML = "";

      for (const btn of filterBar.querySelectorAll(".tag-pill")) {
        const selected = btn.dataset.tag === currentTag;
        btn.classList.toggle("is-active", selected);
        btn.setAttribute("aria-pressed", selected ? "true" : "false");
      }

      const filtered =
        currentTag === "Tümü"
          ? JOURNAL_POSTS
          : JOURNAL_POSTS.filter((post) => Array.isArray(post.tags) && post.tags.includes(currentTag));

      const useBento = currentTag === "Tümü" && filtered.length >= 6;
      grid.classList.toggle("is-editorial-bento", useBento);

      countPill.textContent = `${String(filtered.length).padStart(2, "0")} YAZI`;
      liveStatus.textContent =
        currentTag === "Tümü"
          ? `Toplam ${filtered.length} yazı listeleniyor.`
          : `${currentTag} etiketi için ${filtered.length} yazı listeleniyor.`;

      if (filtered.length === 0) {
        grid.hidden = true;
        emptyBox.hidden = false;
      } else {
        grid.hidden = false;
        emptyBox.hidden = true;
        const toRegister = [];
        filtered.forEach((post, idx) => {
          const originalIndex = JOURNAL_POSTS.indexOf(post);
          const issueNumber = originalIndex >= 0 ? originalIndex + 1 : idx + 1;
          const variant = useBento ? BENTO_VARIANTS[idx] || "editorial" : "editorial";
          const { card, canvas } = buildJournalCard(post, routeCoverCanvases, {
            variant,
            issueNumber,
            delayIndex: idx % 3
          });
          card.classList.add("is-visible");
          grid.appendChild(card);
          toRegister.push({ post, canvas, card });
        });
        registerCardCanvases(toRegister);
      }

      if (updateUrl) {
        const nextUrl = currentTag === "Tümü" ? "/blog" : `/blog?tag=${encodeURIComponent(currentTag)}`;
        window.history.replaceState({ ...window.history.state }, "", nextUrl);
      }
    }

    for (const tag of allTags) {
      const btn = createEl("button", "tag-pill");
      btn.type = "button";
      btn.dataset.tag = tag;
      btn.setAttribute("aria-pressed", tag === currentTag ? "true" : "false");
      if (tag === currentTag) btn.classList.add("is-active");

      const tagCount =
        tag === "Tümü"
          ? JOURNAL_POSTS.length
          : JOURNAL_POSTS.filter((p) => Array.isArray(p.tags) && p.tags.includes(tag)).length;

      btn.appendChild(createEl("span", "", tag));
      btn.appendChild(createEl("span", "tag-pill-count", String(tagCount).padStart(2, "0")));
      btn.addEventListener("click", () => applyFilter(tag, true));
      filterBar.appendChild(btn);
    }

    resetBtn.addEventListener("click", () => applyFilter("Tümü", true));

    view.append(header, filterBar, liveStatus, grid, emptyBox);
    routeRoot.appendChild(view);

    applyFilter(currentTag, false);
    return h1;
  }

  function renderArticle(post, postIndex) {
    unregisterCanvasSet(routeCoverCanvases);
    cleanupArticleListeners();
    if (!routeRoot) return;

    routeRoot.innerHTML = "";
    const view = createEl("article", "article-page container");
    view.setAttribute("data-journal-view", "article");
    applyPostColorVars(view, post);
    applyPostColorVars(document.body, post);

    const spectrumBar = document.getElementById("scroll-spectrum-bar");
    if (spectrumBar) spectrumBar.classList.add("is-article");

    // Hero Header
    const hero = createEl("header", "article-hero");

    const backLink = createEl("a", "back-link");
    backLink.href = "/blog";
    backLink.setAttribute("data-spa-link", "");
    backLink.appendChild(createEl("span", "", "←"));
    backLink.appendChild(createEl("span", "", "Journal'a dön"));

    const metaBar = createEl("div", "article-meta-bar");
    const tagsWrap = createEl("div", "article-tags");
    for (const tag of post.tags || []) {
      const tagLink = createEl("a", "article-tag-chip", tag);
      tagLink.href = `/blog?tag=${encodeURIComponent(tag)}`;
      tagLink.setAttribute("data-spa-link", "");
      tagsWrap.appendChild(tagLink);
    }

    const metaText = createEl(
      "div",
      "article-meta-line mono-meta muted",
      `${JOURNAL_META.author} · ${formatTurkishDate(post.date)} · ${post.readingMinutes} dk okuma`
    );
    metaBar.append(tagsWrap, metaText);

    const h1 = createEl("h1", "article-title", post.title);
    h1.setAttribute("data-journal-article-title", "");
    h1.tabIndex = -1;

    const dek = createEl("p", "article-dek", post.dek);

    const coverStage = createEl("div", "article-cover-stage");
    const coverCanvas = createEl("canvas", "article-cover-canvas");
    coverCanvas.setAttribute("aria-hidden", "true");
    coverStage.appendChild(coverCanvas);

    const coverCaption = createEl("div", "article-cover-caption");
    coverCaption.setAttribute("aria-hidden", "true");
    if (post.cover?.colors) coverCaption.appendChild(createPaletteDots(post.cover.colors));
    const issueLabel = String(postIndex + 1).padStart(2, "0");
    coverCaption.appendChild(
      createEl(
        "span",
        "mono-meta",
        `NO. ${issueLabel} · PROCEDURAL WEBGL · SEED ${post.cover?.seed ?? 1.5}`
      )
    );
    coverStage.appendChild(coverCaption);

    hero.append(backLink, metaBar, h1, dek, coverStage);

    // Build headings & body blocks
    const headings = [];
    const bodyEl = createEl("div", "article-body");
    const codeCopyLive = createEl("span", "sr-only");
    codeCopyLive.setAttribute("aria-live", "polite");

    for (const block of post.body || []) {
      if (block.type === "h2" && block.text) {
        const chapterIndex = headings.length;
        const id = slugifyHeading(block.text, chapterIndex);
        const h2 = createEl("h2", "article-h2");
        h2.id = id;
        const numSpan = createEl("span", "article-h2-num mono-meta", String(chapterIndex + 1).padStart(2, "0"));
        numSpan.setAttribute("aria-hidden", "true");
        const textSpan = createEl("span", "article-h2-text", block.text);
        h2.append(numSpan, textSpan);
        headings.push({ id, text: block.text, el: h2 });
        bodyEl.appendChild(h2);
      } else if (block.type === "p" && block.text) {
        bodyEl.appendChild(createEl("p", "article-p", block.text));
      } else if (block.type === "quote" && block.text) {
        const bq = createEl("blockquote", "article-quote");
        bq.appendChild(createEl("p", "", block.text));
        bodyEl.appendChild(bq);
      } else if (block.type === "list" && Array.isArray(block.items)) {
        const ul = createEl("ul", "article-list");
        for (const itemText of block.items) {
          ul.appendChild(createEl("li", "", itemText));
        }
        bodyEl.appendChild(ul);
      } else if (block.type === "code" && block.text) {
        const figure = createEl("div", "article-code-block");
        const header = createEl("div", "code-header");
        const headerLeft = createEl("div", "code-header-left");
        const dots = createEl("span", "code-window-dots");
        dots.setAttribute("aria-hidden", "true");
        dots.append(createEl("i"), createEl("i"), createEl("i"));
        const lang = createEl("span", "mono-meta code-lang", (block.lang || "CODE").toUpperCase());
        headerLeft.append(dots, lang);
        const copyBtn = createEl("button", "code-copy-btn", "Kopyala");
        copyBtn.type = "button";
        copyBtn.addEventListener("click", async () => {
          const ok = await copyText(block.text);
          if (ok) {
            copyBtn.textContent = "Kopyalandı ✓";
            copyBtn.classList.add("is-copied");
            codeCopyLive.textContent = "Kod parçası panoya kopyalandı.";
            setTimeout(() => {
              copyBtn.textContent = "Kopyala";
              copyBtn.classList.remove("is-copied");
              codeCopyLive.textContent = "";
            }, 1800);
          }
        });
        header.append(headerLeft, copyBtn);

        const pre = createEl("pre", "code-pre");
        const code = createEl("code", "", block.text);
        pre.appendChild(code);
        figure.append(header, pre);
        bodyEl.appendChild(figure);
      }
    }

    bodyEl.appendChild(codeCopyLive);

    // TOC (Mobile Accordion + Desktop Sticky)
    const layout = createEl("div", "article-layout");
    const mainCol = createEl("div", "article-main-col");
    const tocLinks = [];

    if (headings.length > 0) {
      const mobileToc = createEl("details", "article-toc-mobile");
      const summary = createEl("summary", "article-toc-summary");
      summary.appendChild(createEl("span", "mono-meta", "İÇİNDEKİLER"));
      summary.appendChild(createEl("span", "mono-meta muted", `${headings.length} BÖLÜM`));
      const mobileList = createEl("nav", "article-toc-list");
      mobileList.setAttribute("aria-label", "İçindekiler");

      for (const h of headings) {
        const a = createEl("a", "article-toc-link", h.text);
        a.href = `#${h.id}`;
        a.addEventListener("click", () => {
          mobileToc.open = false;
        });
        mobileList.appendChild(a);
      }
      mobileToc.append(summary, mobileList);
      mainCol.appendChild(mobileToc);
    }

    mainCol.appendChild(bodyEl);

    // Share Bar
    const shareBar = createEl("section", "share-bar");
    shareBar.setAttribute("aria-label", "Yazıyı paylaş");
    const shareHeading = createEl("div", "share-bar-copy");
    shareHeading.appendChild(createEl("span", "mono-meta muted", "PAYLAŞIM"));
    shareHeading.appendChild(createEl("p", "share-bar-title", "Bu yazıyı paylaş veya bağlantıyı kopyala"));

    const shareActions = createEl("div", "share-actions");
    const shareLive = createEl("span", "sr-only");
    shareLive.setAttribute("aria-live", "polite");

    const shareUrl = `${SITE_CONFIG.siteUrl}/blog/${post.slug}`;
    const shareTitle = `${post.title} — ${JOURNAL_META.author}`;

    if (typeof navigator.share === "function") {
      const nativeBtn = createEl("button", "share-btn", "Paylaş");
      nativeBtn.type = "button";
      nativeBtn.addEventListener("click", async () => {
        try {
          await navigator.share({ title: shareTitle, text: post.dek, url: shareUrl });
        } catch {
          // Kullanıcı paylaşımı iptal etti
        }
      });
      shareActions.appendChild(nativeBtn);
    }

    const copyLinkBtn = createEl("button", "share-btn", "Bağlantıyı kopyala");
    copyLinkBtn.type = "button";
    copyLinkBtn.addEventListener("click", async () => {
      const ok = await copyText(window.location.href || shareUrl);
      if (ok) {
        copyLinkBtn.textContent = "Kopyalandı ✓";
        copyLinkBtn.classList.add("is-copied");
        shareLive.textContent = "Yazı bağlantısı panoya kopyalandı.";
        setTimeout(() => {
          copyLinkBtn.textContent = "Bağlantıyı kopyala";
          copyLinkBtn.classList.remove("is-copied");
          shareLive.textContent = "";
        }, 2000);
      }
    });
    shareActions.appendChild(copyLinkBtn);

    const xShare = createEl("a", "share-btn", "X'te paylaş");
    xShare.href = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`;
    xShare.target = "_blank";
    xShare.rel = "noopener noreferrer";

    const liShare = createEl("a", "share-btn", "LinkedIn'de paylaş");
    liShare.href = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`;
    liShare.target = "_blank";
    liShare.rel = "noopener noreferrer";

    shareActions.append(xShare, liShare, shareLive);
    shareBar.append(shareHeading, shareActions);
    mainCol.appendChild(shareBar);

    // Author card
    const authorCard = createEl("aside", "article-author-box");
    authorCard.setAttribute("aria-label", "Yazar hakkında");
    const authorLead = createEl("div", "article-author-lead");
    const monogram = createEl("div", "author-monogram", "EY");
    monogram.setAttribute("aria-hidden", "true");
    const authorCopy = createEl("div", "article-author-copy");
    authorCopy.appendChild(createEl("span", "mono-meta muted", "YAZAR"));
    authorCopy.appendChild(createEl("p", "article-author-name", JOURNAL_META.author));
    authorCopy.appendChild(
      createEl(
        "p",
        "article-author-bio",
        "Miel stüdyosunda WebGL shader'ları, tipografik design system'ler ve sıfır bağımlılıklı web mimarileri tasarlıyor."
      )
    );
    authorLead.append(monogram, authorCopy);
    const authorLinks = createEl("div", "article-author-links");
    const aboutLink = createEl("a", "btn-outline-pill", "Hakkında →");
    aboutLink.href = "/#hakkinda";
    aboutLink.setAttribute("data-spa-link", "");
    const allLink = createEl("a", "btn-outline-pill", "Tüm Journal yazıları");
    allLink.href = "/blog";
    allLink.setAttribute("data-spa-link", "");
    authorLinks.append(aboutLink, allLink);
    authorCard.append(authorLead, authorLinks);
    mainCol.appendChild(authorCard);

    // Prev / Next article pager
    const newerPost = postIndex > 0 ? JOURNAL_POSTS[postIndex - 1] : null;
    const olderPost = postIndex < JOURNAL_POSTS.length - 1 ? JOURNAL_POSTS[postIndex + 1] : null;

    const pager = createEl("nav", "article-pager");
    pager.setAttribute("aria-label", "Önceki ve sonraki yazılar");

    if (newerPost) {
      const prevCard = createEl("a", "pager-card pager-prev");
      prevCard.href = `/blog/${newerPost.slug}`;
      prevCard.setAttribute("data-spa-link", "");
      prevCard.appendChild(createEl("span", "mono-meta muted", "← SONRAKİ YAZI"));
      prevCard.appendChild(createEl("span", "pager-card-title", newerPost.title));
      pager.appendChild(prevCard);
    } else {
      const spacer = createEl("div", "pager-spacer");
      spacer.setAttribute("aria-hidden", "true");
      pager.appendChild(spacer);
    }

    if (olderPost) {
      const nextCard = createEl("a", "pager-card pager-next");
      nextCard.href = `/blog/${olderPost.slug}`;
      nextCard.setAttribute("data-spa-link", "");
      nextCard.appendChild(createEl("span", "mono-meta muted", "ÖNCEKİ YAZI →"));
      nextCard.appendChild(createEl("span", "pager-card-title", olderPost.title));
      pager.appendChild(nextCard);
    }

    mainCol.appendChild(pager);
    layout.appendChild(mainCol);

    let tocProgressEl = null;
    if (headings.length > 0) {
      const aside = createEl("aside", "article-toc");
      aside.setAttribute("aria-label", "İçindekiler");
      const tocHeaderRow = createEl("div", "toc-header-row");
      tocHeaderRow.appendChild(createEl("p", "mono-meta muted toc-heading", "İÇİNDEKİLER"));
      tocProgressEl = createEl("span", "toc-progress-badge mono-meta", "0%");
      tocProgressEl.id = "toc-progress-badge";
      tocHeaderRow.appendChild(tocProgressEl);
      aside.appendChild(tocHeaderRow);

      const nav = createEl("nav", "article-toc-list");
      headings.forEach((h, idx) => {
        const a = createEl("a", `article-toc-link${idx === 0 ? " is-active" : ""}`, h.text);
        a.href = `#${h.id}`;
        a.dataset.tocId = h.id;
        tocLinks.push(a);
        nav.appendChild(a);
      });
      aside.appendChild(nav);
      layout.appendChild(aside);
    }

    view.append(hero, layout);
    routeRoot.appendChild(view);

    // Register generative 3D cover canvas
    routeCoverCanvases.add(coverCanvas);
    engine.register(coverCanvas, {
      shape: "journal-cover",
      seed: post.cover?.seed ?? 1.5,
      colors: post.cover?.colors,
      hoverTarget: coverStage,
      grain: 0.014,
      speed: 0.24
    });

    // TOC Scroll-Spy
    if (headings.length > 0 && tocLinks.length > 0) {
      tocObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const id = entry.target.id;
            for (const link of tocLinks) {
              link.classList.toggle("is-active", link.dataset.tocId === id);
            }
          }
        },
        { rootMargin: "-20% 0px -65% 0px", threshold: 0 }
      );
      for (const h of headings) tocObserver.observe(h.el);
    }

    // Article reading progress
    const updateReadingProgress = () => {
      articleRafId = null;
      if (!bodyEl.isConnected || document.body.dataset.route !== "article") return;
      const rect = bodyEl.getBoundingClientRect();
      const total = Math.max(1, bodyEl.offsetHeight - window.innerHeight * 0.55);
      const passed = Math.max(0, window.innerHeight * 0.35 - rect.top);
      const progress = Math.max(0, Math.min(1, passed / total));
      document.documentElement.style.setProperty("--reading-progress", progress.toFixed(4));
      document.documentElement.style.setProperty("--scroll-progress", progress.toFixed(4));
      if (tocProgressEl) {
        tocProgressEl.textContent = `${Math.round(progress * 100)}%`;
      }
    };

    articleScrollHandler = () => {
      if (articleRafId !== null) return;
      articleRafId = requestAnimationFrame(updateReadingProgress);
    };
    window.addEventListener("scroll", articleScrollHandler, { passive: true });
    updateReadingProgress();

    return h1;
  }

  function renderNotFound() {
    unregisterCanvasSet(routeCoverCanvases);
    cleanupArticleListeners();
    if (!routeRoot) return;

    routeRoot.innerHTML = "";
    const view = createEl("section", "notfound-page container");
    view.setAttribute("data-journal-notfound", "");
    view.setAttribute("aria-labelledby", "notfound-title");

    const card = createEl("div", "notfound-card");
    card.appendChild(createEl("span", "mono-meta notfound-code", "404 · KAYIT BULUNAMADI"));

    const h1 = createEl("h1", "notfound-title", "Aradığınız yazı bulunamadı");
    h1.id = "notfound-title";
    h1.tabIndex = -1;

    const desc = createEl(
      "p",
      "notfound-desc",
      "Aradığınız bağlantı taşınmış veya kaldırılmış olabilir. Journal dizinine dönerek tüm yazılara ulaşabilirsiniz."
    );

    const actions = createEl("div", "notfound-actions");
    const backBlog = createEl("a", "btn-primary-pill", "Journal'a dön");
    backBlog.href = "/blog";
    backBlog.setAttribute("data-spa-link", "");

    const backHome = createEl("a", "btn-ghost", "Ana sayfaya git");
    backHome.href = "/";
    backHome.setAttribute("data-spa-link", "");

    actions.append(backBlog, backHome);
    card.append(h1, desc, actions);
    view.appendChild(card);
    routeRoot.appendChild(view);

    return h1;
  }

  function updateNavAndRail(route) {
    const navLinks = document.querySelectorAll(".top-nav-bar [data-nav-key]");
    const railLabel = document.getElementById("side-rail-label");
    const railIndex = document.getElementById("side-rail-index");

    document.body.dataset.route = route.type;

    if (route.type === "home") {
      if (railLabel) railLabel.textContent = "3D IŞIK ARŞİVİ";
      for (const a of navLinks) {
        const isVitrin = a.dataset.navKey === "vitrin";
        a.classList.toggle("active", isVitrin);
        if (isVitrin) {
          a.setAttribute("aria-current", "location");
        } else {
          a.removeAttribute("aria-current");
        }
      }
    } else {
      document.body.dataset.activeSection = "journal";
      if (railLabel) railLabel.textContent = "JOURNAL · EGE YAZGAÇ";
      if (railIndex) {
        railIndex.textContent =
          route.type === "article"
            ? `${String(route.postIndex + 1).padStart(2, "0")} / ${String(JOURNAL_POSTS.length).padStart(2, "0")}`
            : `${String(JOURNAL_POSTS.length).padStart(2, "0")} YAZI`;
      }
      for (const a of navLinks) {
        const isJournal = a.dataset.navKey === "journal";
        a.classList.toggle("active", isJournal);
        if (isJournal) {
          a.setAttribute("aria-current", "page");
        } else {
          a.removeAttribute("aria-current");
        }
      }
    }
  }

  function scrollToTarget(hash, restoreKey, isPop) {
    if (hash) {
      const targetId = hash.replace(/^#/, "");
      const targetEl = document.getElementById(targetId);
      if (targetEl) {
        requestAnimationFrame(() => {
          targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
        });
        return;
      }
    }
    if (isPop && restoreKey && scrollPositions.has(restoreKey)) {
      const savedY = scrollPositions.get(restoreKey);
      window.scrollTo({ top: savedY, behavior: "auto" });
      return;
    }
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function applyRoute(urlObj, { isNavigation = false, isPop = false } = {}) {
    const route = parseRoute(urlObj.pathname, urlObj.search);
    const nextKey = `${route.type}:${route.path}${urlObj.search || ""}`;
    const wasHome = document.body.dataset.route === "home" && currentRouteKey !== "";

    const swapDom = () => {
      if (route.type === "home") {
        unregisterCanvasSet(routeCoverCanvases);
        cleanupArticleListeners();
        if (routeRoot) {
          routeRoot.hidden = true;
          routeRoot.innerHTML = "";
        }
        if (homeView) homeView.hidden = false;

        renderHomeTeaser();
        onAfterHomeEnter?.();
        updateMetaTags({
          title: HOME_TITLE,
          description: HOME_DESCRIPTION,
          pathname: "/"
        });
        updateNavAndRail(route);
        scrollToTarget(urlObj.hash, `${urlObj.pathname}${urlObj.search}`, isPop);

        if (isNavigation && !urlObj.hash) {
          const heroTitle = homeView?.querySelector("h1");
          heroTitle?.focus({ preventScroll: true });
        }
      } else {
        if (wasHome || (homeView && !homeView.hidden)) {
          unregisterCanvasSet(homeCoverCanvases);
          if (homeGrid) homeGrid.innerHTML = "";
          onBeforeHomeLeave?.();
        }
        if (homeView) homeView.hidden = true;
        if (routeRoot) routeRoot.hidden = false;

        let headingEl = null;
        if (route.type === "index") {
          headingEl = renderBlogIndex(route.tag);
          updateMetaTags({
            title: `${JOURNAL_META.title} — ${JOURNAL_META.author} | Miel`,
            description: JOURNAL_META.description,
            pathname: "/blog"
          });
        } else if (route.type === "article") {
          headingEl = renderArticle(route.post, route.postIndex);
          updateMetaTags({
            title: `${route.post.title} — ${JOURNAL_META.author} | Miel`,
            description: route.post.dek,
            pathname: route.path,
            ogType: "article"
          });
        } else {
          headingEl = renderNotFound();
          updateMetaTags({
            title: `Yazı Bulunamadı — ${JOURNAL_META.title} | Miel`,
            description: JOURNAL_META.description,
            pathname: route.path,
            robots: "noindex, follow"
          });
        }

        updateNavAndRail(route);
        scrollToTarget(urlObj.hash, `${urlObj.pathname}${urlObj.search}`, isPop);

        if (isNavigation && headingEl) {
          headingEl.focus({ preventScroll: true });
        }
      }

      delete document.documentElement.dataset.initialRoute;
      currentRouteKey = nextKey;
      onRouteRendered?.(route);
    };

    const routeTypeChanged =
      isNavigation &&
      currentRouteKey !== "" &&
      currentRouteKey.split(":")[0] !== route.type;

    if (
      isNavigation &&
      !prefersReducedMotion &&
      typeof document.startViewTransition === "function" &&
      (routeTypeChanged || route.type !== "home")
    ) {
      try {
        document.startViewTransition(() => {
          swapDom();
        });
        return;
      } catch {
        // Fallback to direct swap
      }
    }

    swapDom();
  }

  function navigateTo(href, { replace = false } = {}) {
    const targetUrl = new URL(href, window.location.origin);
    const currentKey = `${window.location.pathname}${window.location.search}`;
    scrollPositions.set(currentKey, window.scrollY);

    const sameDocumentPath =
      targetUrl.pathname === window.location.pathname &&
      targetUrl.search === window.location.search;

    if (sameDocumentPath && targetUrl.hash) {
      window.history.pushState({ scrollKey: currentKey }, "", targetUrl.href);
      scrollToTarget(targetUrl.hash, currentKey, false);
      return;
    }

    if (replace) {
      window.history.replaceState({ scrollKey: `${targetUrl.pathname}${targetUrl.search}` }, "", targetUrl.href);
    } else {
      window.history.pushState({ scrollKey: `${targetUrl.pathname}${targetUrl.search}` }, "", targetUrl.href);
    }

    applyRoute(targetUrl, { isNavigation: true, isPop: false });
  }

  // Intercept internal SPA links
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
      return;
    }
    const anchor = e.target instanceof Element ? e.target.closest("a[href]") : null;
    if (!anchor) return;
    if (anchor.hasAttribute("download") || (anchor.target && anchor.target !== "_self")) return;

    const rawHref = anchor.getAttribute("href") || "";
    if (!rawHref || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;

    let urlObj;
    try {
      urlObj = new URL(anchor.href, window.location.origin);
    } catch {
      return;
    }
    if (urlObj.origin !== window.location.origin) return;

    // Handle pure hash links on article TOC
    if (rawHref.startsWith("#") && document.body.dataset.route === "article") {
      const targetEl = document.getElementById(rawHref.slice(1));
      if (targetEl) {
        e.preventDefault();
        targetEl.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      }
      return;
    }

    const parsed = parseRoute(urlObj.pathname, urlObj.search);
    if (parsed.type === "home" || parsed.type === "index" || parsed.type === "article" || parsed.type === "notfound") {
      e.preventDefault();
      navigateTo(urlObj.href);
    }
  });

  window.addEventListener("popstate", () => {
    applyRoute(new URL(window.location.href), { isNavigation: true, isPop: true });
  });

  // Initial route render
  applyRoute(new URL(window.location.href), { isNavigation: false, isPop: false });

  return {
    navigateTo,
    getCurrentRoute: () => parseRoute(window.location.pathname, window.location.search)
  };
}
