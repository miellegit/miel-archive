import { SITE_CONFIG, SCULPTURES } from "../config.js";
import { INITIAL_NOTES } from "../data/posts.js";
import { OrbEngine } from "./orbEngine.js";
import { initJournalRouter } from "./journal.js";

const googleFontsLink = document.getElementById("google-fonts-css");
if (googleFontsLink) {
  if (googleFontsLink.sheet) {
    googleFontsLink.media = "all";
  } else {
    googleFontsLink.addEventListener(
      "load",
      () => {
        googleFontsLink.media = "all";
      },
      { once: true }
    );
  }
}

const SVG_NS = "http://www.w3.org/2000/svg";

const ICON_SHAPES = {
  distance: [
    ["circle", { cx: "8", cy: "8", r: "2.1" }],
    ["circle", { cx: "8", cy: "8", r: "5.75", "stroke-dasharray": "2 2.4" }]
  ],
  orbit: [
    ["ellipse", { cx: "8", cy: "8", rx: "6", ry: "3.1", transform: "rotate(-24 8 8)" }],
    ["circle", { cx: "12.8", cy: "5.8", r: "1.35", fill: "currentColor", stroke: "none" }]
  ],
  radius: [
    ["circle", { cx: "8", cy: "8", r: "5.75" }],
    ["path", { d: "M8 8L12.1 3.9M12.1 3.9H9.5M12.1 3.9V6.5" }]
  ],
  temp: [
    ["path", { d: "M8 2.25V9.2" }],
    ["circle", { cx: "8", cy: "11.25", r: "2.35" }],
    ["path", { d: "M11.75 4.25H13.5M11.75 6.75H13.25" }]
  ],
  system: [
    ["circle", { cx: "8", cy: "8", r: "1.8", fill: "currentColor", stroke: "none" }],
    ["circle", { cx: "8", cy: "2.6", r: "1.15" }],
    ["circle", { cx: "13", cy: "9.8", r: "1.15" }],
    ["circle", { cx: "3", cy: "9.8", r: "1.15" }]
  ],
  atmosphere: [
    ["path", { d: "M2.5 5.75C4.2 4.65 5.9 4.65 7.6 5.75C9.3 6.85 11.4 6.85 13.5 5.75" }],
    ["path", { d: "M2.5 9.25C4.2 8.15 5.9 8.15 7.6 9.25C9.3 10.35 11.4 10.35 13.5 9.25" }],
    ["path", { d: "M3.75 12.25H12.25" }]
  ],
  github: [
    [
      "path",
      {
        d: "M6.3 13.5V11.3C6.3 10.6 6.6 10.1 7 9.8C4.8 9.5 3 8.6 3 6.1C3 5.3 3.3 4.6 3.8 4C3.7 3.7 3.5 2.9 3.9 2C3.9 2 4.7 1.8 6.4 2.9C7.4 2.6 8.6 2.6 9.6 2.9C11.3 1.8 12.1 2 12.1 2C12.5 2.9 12.3 3.7 12.2 4C12.7 4.6 13 5.3 13 6.1C13 8.6 11.2 9.5 9 9.8C9.4 10.1 9.7 10.7 9.7 11.5V13.5",
        "stroke-linejoin": "round"
      }
    ],
    ["path", { d: "M6.3 12C4.3 12.6 3.3 11.1 2.7 10.4" }]
  ],
  mail: [
    ["rect", { x: "2.25", y: "3.5", width: "11.5", height: "9", rx: "2" }],
    ["path", { d: "M2.8 4.4L8 8.3L13.2 4.4", "stroke-linejoin": "round" }]
  ]
};

function createSvgIcon(type, className) {
  const specs = ICON_SHAPES[type] || ICON_SHAPES.distance;
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", className);

  for (const [tag, attrs] of specs) {
    const node = document.createElementNS(SVG_NS, tag);
    node.setAttribute("stroke", "currentColor");
    node.setAttribute("stroke-width", "1.35");
    node.setAttribute("stroke-linecap", "round");
    for (const [key, value] of Object.entries(attrs)) {
      node.setAttribute(key, value);
    }
    svg.appendChild(node);
  }

  return svg;
}

const engine = new OrbEngine();
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

const SCULPTURE_DOM_BINDINGS = [
  { id: "kepler-442b", canvasId: "crown-canvas", hoverId: "kepler-442b", mode: 0, fallbackSeed: 1.4 },
  { id: "aurelia-ix", canvasId: "crystal-canvas", hoverId: "crystal-stage", mode: 1, fallbackSeed: 3.9 },
  { id: "nyx-901", canvasId: "constellation-canvas", hoverId: "constellation-stage", mode: 2, fallbackSeed: 8.5 },
  { id: "lyra-7c", canvasId: "prism-canvas", hoverId: "prism-stage", mode: 3, fallbackSeed: 12.4 }
];

const registeredSculptureCanvases = new Set();
let revealObserver = null;
let activeNoteId = null;
let closeTimer = null;
let switchTimer = null;
let copyFeedbackTimer = null;
let lastFocusedEl = null;

function formatIndex(num) {
  return String(num).padStart(2, "0");
}

function unregisterSculptures() {
  for (const canvas of registeredSculptureCanvases) {
    engine.unregister(canvas);
  }
  registeredSculptureCanvases.clear();
}

function initSculptures() {
  unregisterSculptures();
  for (const binding of SCULPTURE_DOM_BINDINGS) {
    const data = SCULPTURES.find((s) => s.id === binding.id);
    const canvas = document.getElementById(binding.canvasId);
    if (!data || !canvas) continue;
    registeredSculptureCanvases.add(canvas);
    engine.register(canvas, {
      mode: binding.mode,
      shape: data.shape,
      colors: data.colors,
      grain: data.grain,
      speed: data.speed,
      seed: typeof data.seed === "number" ? data.seed : binding.fallbackSeed,
      hoverTarget: document.getElementById(binding.hoverId) || canvas
    });
  }
}

function refreshScrollReveal() {
  const targets = document.querySelectorAll("[data-reveal]:not(.is-visible)");
  if (prefersReducedMotion || typeof IntersectionObserver !== "function") {
    targets.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  if (!revealObserver) {
    revealObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );
  }

  targets.forEach((el) => revealObserver.observe(el));
}

function initScrollChromeAndParallax() {
  const rootEl = document.documentElement;
  const sideRailIndex = document.getElementById("side-rail-index");
  const scrollCue = document.getElementById("hero-scroll-cue");
  const navLinks = Array.from(document.querySelectorAll(".top-nav-bar [data-nav-key]"));
  const totalSculptures = formatIndex(SCULPTURES.length);

  const trackedSections = [
    ...SCULPTURES.map((s) => ({
      id: s.id,
      navKey: "vitrin",
      railText: `${s.index} / ${totalSculptures}`,
      el: document.getElementById(s.id)
    })),
    {
      id: "journal",
      navKey: "journal",
      railText: "JOURNAL",
      el: document.getElementById("journal")
    },
    {
      id: "hakkinda",
      navKey: "hakkinda",
      railText: "EGE · MİEL",
      el: document.getElementById("hakkinda")
    }
  ].filter((sec) => sec.el);

  const parallaxTargets = prefersReducedMotion
    ? []
    : Array.from(document.querySelectorAll("[data-parallax]"));

  let maxScroll = Math.max(1, rootEl.scrollHeight - window.innerHeight);
  let lastActiveId = document.body.dataset.activeSection || "";
  let rafPending = false;

  const updateMetrics = () => {
    maxScroll = Math.max(1, rootEl.scrollHeight - window.innerHeight);
  };

  const applyFrame = () => {
    rafPending = false;
    const sy = window.scrollY;
    document.body.classList.toggle("is-scrolled", sy > 24);

    const routeType = document.body.dataset.route || "home";
    if (routeType !== "article") {
      const ratio = Math.max(0, Math.min(1, sy / maxScroll));
      rootEl.style.setProperty("--scroll-progress", ratio.toFixed(4));
    }

    if (routeType !== "home") return;

    if (scrollCue) scrollCue.classList.toggle("is-hidden", sy > 48);

    const mid = window.innerHeight * 0.42;
    let current = trackedSections[0];
    if (maxScroll > 4 && sy >= maxScroll - 4) {
      current = trackedSections[trackedSections.length - 1];
    } else {
      for (const sec of trackedSections) {
        if (sec.el.getBoundingClientRect().top <= mid) current = sec;
      }
    }

    if (current && current.id !== lastActiveId) {
      lastActiveId = current.id;
      document.body.dataset.activeSection = current.id;
      if (sideRailIndex) sideRailIndex.textContent = current.railText;

      for (const a of navLinks) {
        const isActive = a.dataset.navKey === current.navKey;
        a.classList.toggle("active", isActive);
        if (isActive) {
          a.setAttribute("aria-current", "location");
        } else {
          a.removeAttribute("aria-current");
        }
      }
    }

    if (parallaxTargets.length > 0) {
      const vhHalf = window.innerHeight * 0.5;
      for (const el of parallaxTargets) {
        const speed = parseFloat(el.dataset.parallax || "0");
        const rect = el.getBoundingClientRect();
        const rel = rect.top + rect.height * 0.5 - vhHalf;
        const offset = Math.max(-34, Math.min(34, (el.id === "crown-canvas" ? sy : rel) * speed));
        el.style.setProperty("--parallax-y", `${offset.toFixed(1)}px`);
      }
    }
  };

  const scheduleUpdate = () => {
    if (rafPending) return;
    rafPending = true;
    requestAnimationFrame(applyFrame);
  };

  window.addEventListener("scroll", scheduleUpdate, { passive: true });
  window.addEventListener(
    "resize",
    () => {
      updateMetrics();
      scheduleUpdate();
    },
    { passive: true }
  );

  if (typeof ResizeObserver === "function") {
    const ro = new ResizeObserver(() => {
      updateMetrics();
      scheduleUpdate();
    });
    ro.observe(document.body);
  }

  applyFrame();
  return () => {
    lastActiveId = "";
    updateMetrics();
    applyFrame();
  };
}

function initMagneticPills() {
  if (prefersReducedMotion || !canHover) return;

  document.querySelectorAll("[data-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      el.style.setProperty("--mx", `${(nx * 3.8).toFixed(2)}px`);
      el.style.setProperty("--my", `${(ny * 2.8).toFixed(2)}px`);
    });
    el.addEventListener("pointerleave", () => {
      el.style.setProperty("--mx", "0px");
      el.style.setProperty("--my", "0px");
    });
  });
}

function resetCopyState() {
  if (copyFeedbackTimer) {
    clearTimeout(copyFeedbackTimer);
    copyFeedbackTimer = null;
  }
  const copyBtn = document.getElementById("reader-copy-coords");
  const liveEl = document.getElementById("reader-copy-live");
  if (copyBtn) copyBtn.classList.remove("is-copied");
  if (liveEl) liveEl.textContent = "";
}

async function copyActiveCoords() {
  const note = INITIAL_NOTES.find((n) => n.id === activeNoteId);
  const copyBtn = document.getElementById("reader-copy-coords");
  const liveEl = document.getElementById("reader-copy-live");
  if (!note || !copyBtn) return;

  let copied = false;
  try {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      await navigator.clipboard.writeText(note.coords);
      copied = true;
    }
  } catch {
    copied = false;
  }

  if (!copied) {
    const helper = document.createElement("textarea");
    helper.value = note.coords;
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
    copyBtn.focus({ preventScroll: true });
  }

  if (!copied) {
    if (liveEl) liveEl.textContent = "Pano kopyalaması tarayıcı tarafından engellendi.";
    return;
  }

  if (copyFeedbackTimer) clearTimeout(copyFeedbackTimer);
  copyBtn.classList.add("is-copied");
  if (liveEl) liveEl.textContent = `${note.coords} panoya kopyalandı.`;

  copyFeedbackTimer = setTimeout(() => {
    copyFeedbackTimer = null;
    copyBtn.classList.remove("is-copied");
    if (liveEl) liveEl.textContent = "";
  }, 1800);
}

function populateNote(note) {
  resetCopyState();

  const modal = document.getElementById("reader-modal");
  if (modal && note.accentColor && note.accentRgb) {
    modal.style.setProperty("--modal-accent", note.accentColor);
    modal.style.setProperty("--modal-accent-rgb", note.accentRgb);
  }

  const accentStrip = document.getElementById("reader-accent-strip");
  if (accentStrip) accentStrip.style.background = note.accentGradient;
  const glowEl = document.getElementById("reader-hero-glow");
  if (glowEl) glowEl.style.background = note.glowTint;
  const dotEl = document.getElementById("reader-dot");
  if (dotEl) dotEl.style.background = note.accentGradient;
  const quoteBar = document.getElementById("reader-quote-bar");
  if (quoteBar) quoteBar.style.background = note.accentGradient.replace("90deg", "180deg");

  const planetEl = document.getElementById("reader-planet");
  if (planetEl) planetEl.textContent = `${note.index} · ${note.planetName}`;
  const coordsEl = document.getElementById("reader-coords");
  if (coordsEl) coordsEl.textContent = note.coords;
  const copyBtn = document.getElementById("reader-copy-coords");
  if (copyBtn) copyBtn.setAttribute("aria-label", `Koordinatı kopyala: ${note.coords}`);
  const catEl = document.getElementById("reader-category");
  if (catEl) catEl.textContent = note.category;
  const dateEl = document.getElementById("reader-date");
  if (dateEl) dateEl.textContent = note.date;

  const spectrumEl = document.getElementById("reader-spectrum");
  if (spectrumEl && Array.isArray(note.colors)) {
    spectrumEl.innerHTML = "";
    for (const rgb of note.colors) {
      const bead = document.createElement("span");
      bead.className = "spectrum-bead";
      bead.setAttribute("aria-hidden", "true");
      bead.style.backgroundColor = `rgb(${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)})`;
      spectrumEl.appendChild(bead);
    }
  }

  const titleEl = document.getElementById("reader-title");
  if (titleEl) titleEl.textContent = note.title;
  const quoteEl = document.getElementById("reader-quote");
  if (quoteEl) quoteEl.textContent = `“${note.quote}”`;

  const telemetryEl = document.getElementById("reader-telemetry");
  if (telemetryEl && note.specs) {
    telemetryEl.innerHTML = "";
    for (const spec of note.specs) {
      const cell = document.createElement("div");
      cell.className = "telemetry-cell";

      const dt = document.createElement("dt");
      dt.className = "telemetry-head";
      dt.appendChild(createSvgIcon(spec.icon, "telemetry-icon"));
      const labelSpan = document.createElement("span");
      labelSpan.className = "telemetry-label";
      labelSpan.textContent = spec.label;
      dt.appendChild(labelSpan);

      const dd = document.createElement("dd");
      dd.className = "telemetry-value";
      dd.textContent = spec.value;

      cell.append(dt, dd);
      telemetryEl.appendChild(cell);
    }
  }

  const counterEl = document.getElementById("reader-counter");
  if (counterEl) counterEl.textContent = `${note.index} / ${formatIndex(INITIAL_NOTES.length)}`;

  const dotsEl = document.getElementById("reader-dots");
  if (dotsEl) {
    dotsEl.innerHTML = "";
    for (const item of INITIAL_NOTES) {
      const btn = document.createElement("button");
      btn.type = "button";
      const isCurrent = item.id === note.id;
      btn.className = `reader-pager-dot${isCurrent ? " is-active" : ""}`;
      btn.setAttribute("aria-label", `${item.index} · ${item.planetName}`);
      if (isCurrent) btn.setAttribute("aria-current", "true");
      btn.addEventListener("click", () => {
        if (item.id !== activeNoteId) openNote(item.id, true);
      });
      dotsEl.appendChild(btn);
    }
  }

  const bodyEl = document.getElementById("reader-body");
  if (bodyEl) {
    bodyEl.innerHTML = "";
    for (const para of note.body) {
      const p = document.createElement("p");
      p.textContent = para;
      bodyEl.appendChild(p);
    }
  }

  const scrollEl = document.getElementById("reader-scroll-area");
  if (scrollEl) scrollEl.scrollTop = 0;
  const sheetEl = document.querySelector(".reader-sheet");
  if (sheetEl) sheetEl.classList.remove("is-scrolled");
}

function setBackgroundInert(isInert) {
  const targets = document.querySelectorAll(".skip-link, .side-rail, #top-nav-bar, #main-content, .site-footer");
  for (const el of targets) {
    if ("inert" in el) el.inert = isInert;
    if (isInert) {
      el.setAttribute("aria-hidden", "true");
    } else if (!el.classList.contains("side-rail")) {
      el.removeAttribute("aria-hidden");
    }
  }
}

function getModalFocusableElements(modal) {
  return Array.from(
    modal.querySelectorAll(
      'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )
  ).filter((el) => el.offsetParent !== null);
}

function openNote(id, isSwitch = false) {
  const note = INITIAL_NOTES.find((n) => n.id === id);
  const modal = document.getElementById("reader-modal");
  if (!note || !modal) return;

  const wasClosed = activeNoteId === null;
  const article = document.getElementById("reader-article");
  activeNoteId = id;

  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }

  if (switchTimer) {
    clearTimeout(switchTimer);
    switchTimer = null;
  }

  if (isSwitch && !prefersReducedMotion && article) {
    article.classList.add("is-switching");
    switchTimer = setTimeout(() => {
      switchTimer = null;
      populateNote(note);
      article.classList.remove("is-switching");
    }, 150);
    return;
  }

  if (wasClosed && document.activeElement instanceof HTMLElement) {
    lastFocusedEl = document.activeElement;
  }

  if (article) article.classList.remove("is-switching");
  populateNote(note);
  modal.hidden = false;
  document.body.classList.add("modal-open");
  setBackgroundInert(true);

  const closeBtn = document.getElementById("reader-close");
  if (wasClosed && closeBtn) closeBtn.focus({ preventScroll: true });

  requestAnimationFrame(() => {
    if (!modal.hidden) {
      modal.classList.add("is-open");
    }
  });
}

function closeNote({ immediate = false, restoreFocus: shouldRestoreFocus = true } = {}) {
  const modal = document.getElementById("reader-modal");
  if (!modal || modal.hidden || activeNoteId === null) return;

  resetCopyState();

  if (closeTimer) {
    clearTimeout(closeTimer);
    closeTimer = null;
  }

  if (switchTimer) {
    clearTimeout(switchTimer);
    switchTimer = null;
  }

  const article = document.getElementById("reader-article");
  if (article) article.classList.remove("is-switching");

  modal.classList.remove("is-open");
  document.body.classList.remove("modal-open");
  setBackgroundInert(false);
  activeNoteId = null;

  const restoreFocus = () => {
    if (shouldRestoreFocus && lastFocusedEl && lastFocusedEl.isConnected) {
      lastFocusedEl.focus({ preventScroll: true });
    }
    lastFocusedEl = null;
  };

  if (immediate || prefersReducedMotion) {
    modal.hidden = true;
    restoreFocus();
    return;
  }

  closeTimer = setTimeout(() => {
    modal.hidden = true;
    closeTimer = null;
    restoreFocus();
  }, 300);
}

function stepNote(dir) {
  const i = INITIAL_NOTES.findIndex((n) => n.id === activeNoteId);
  if (i === -1) return;
  const next = INITIAL_NOTES[(i + dir + INITIAL_NOTES.length) % INITIAL_NOTES.length];
  openNote(next.id, true);
}

function initInteractions() {
  document.querySelectorAll("[data-open-note]").forEach((el) => {
    const id = el.dataset.openNote;
    el.addEventListener("click", () => openNote(id));
    if (el.tagName !== "BUTTON") {
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openNote(id);
        }
      });
    }
  });

  const modal = document.getElementById("reader-modal");
  const sheet = document.querySelector(".reader-sheet");
  const scrollArea = document.getElementById("reader-scroll-area");
  const closeBtn = document.getElementById("reader-close");
  const prevBtn = document.getElementById("reader-prev-btn");
  const nextBtn = document.getElementById("reader-next-btn");
  const copyBtn = document.getElementById("reader-copy-coords");

  if (scrollArea && sheet) {
    scrollArea.addEventListener(
      "scroll",
      () => {
        sheet.classList.toggle("is-scrolled", scrollArea.scrollTop > 8);
      },
      { passive: true }
    );
  }

  if (closeBtn) closeBtn.addEventListener("click", closeNote);
  if (copyBtn) copyBtn.addEventListener("click", copyActiveCoords);
  if (modal) {
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeNote();
    });
  }

  if (prevBtn) prevBtn.addEventListener("click", () => stepNote(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepNote(1));

  if (sheet) {
    let swipeStartX = 0;
    let swipeStartY = 0;
    let swipePointerId = null;

    sheet.addEventListener(
      "pointerdown",
      (e) => {
        if (e.pointerType !== "touch") return;
        swipePointerId = e.pointerId;
        swipeStartX = e.clientX;
        swipeStartY = e.clientY;
      },
      { passive: true }
    );

    sheet.addEventListener(
      "pointerup",
      (e) => {
        if (e.pointerId !== swipePointerId) return;
        swipePointerId = null;
        const dx = e.clientX - swipeStartX;
        const dy = e.clientY - swipeStartY;
        if (Math.abs(dx) > 54 && Math.abs(dx) > Math.abs(dy) * 1.5) {
          stepNote(dx < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );

    sheet.addEventListener(
      "pointercancel",
      () => {
        swipePointerId = null;
      },
      { passive: true }
    );
  }

  window.addEventListener("keydown", (e) => {
    if (!modal || modal.hidden || activeNoteId === null) return;
    if (e.key === "Escape") {
      closeNote();
    } else if (e.key === "ArrowLeft" && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      stepNote(-1);
    } else if (e.key === "ArrowRight" && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      stepNote(1);
    } else if (e.key === "Tab") {
      const focusables = getModalFocusableElements(modal);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

function initFootnotes() {
  const [, aurelia, nyx, lyra] = SCULPTURES;
  const aureliaEl = document.getElementById("aurelia-footnote");
  if (aureliaEl && aurelia?.footnote) aureliaEl.textContent = aurelia.footnote;
  const nyxEl = document.getElementById("nyx-footnote");
  if (nyxEl && nyx?.footnote) nyxEl.textContent = nyx.footnote;
  const lyraEl = document.getElementById("lyra-footnote");
  if (lyraEl && lyra?.footnote) lyraEl.textContent = lyra.footnote;
}

function initFooter() {
  const footerYear = document.getElementById("footer-year");
  if (footerYear) footerYear.textContent = SITE_CONFIG.year;
  const linksEl = document.getElementById("footer-links");
  if (!linksEl) return;

  linksEl.innerHTML = "";
  for (const item of SITE_CONFIG.links) {
    const a = document.createElement("a");
    a.className = "footer-link";
    a.href = item.href;

    if (item.icon) {
      a.appendChild(createSvgIcon(item.icon, "footer-link-icon"));
    }

    const labelSpan = document.createElement("span");
    labelSpan.textContent = item.label;
    a.appendChild(labelSpan);

    const arrowSpan = document.createElement("span");
    arrowSpan.className = "footer-link-arrow";
    arrowSpan.setAttribute("aria-hidden", "true");
    arrowSpan.textContent = "↗";
    a.appendChild(arrowSpan);

    if (item.href.startsWith("http")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
    linksEl.appendChild(a);
  }
}

const syncScrollChrome = initScrollChromeAndParallax();
initMagneticPills();
initInteractions();
initFootnotes();
initFooter();

initJournalRouter({
  engine,
  prefersReducedMotion,
  onBeforeHomeLeave: () => {
    closeNote({ immediate: true, restoreFocus: false });
    unregisterSculptures();
  },
  onAfterHomeEnter: () => {
    initSculptures();
    refreshScrollReveal();
    syncScrollChrome?.();
  },
  onRouteRendered: () => {
    refreshScrollReveal();
    syncScrollChrome?.();
  }
});
