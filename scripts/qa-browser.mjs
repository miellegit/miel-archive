import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, normalize, resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
const PUBLIC_DIR = resolve(ROOT, "public");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".mjs": "application/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2"
};

const BLOCKED_PATH_SEGMENTS = [
  "/wp-admin",
  "/wp-login",
  "/wp-content",
  "/wp-includes",
  "/xmlrpc.php",
  "/.env",
  "/.git",
  "/phpmyadmin",
  "/cgi-bin",
  "/package.json",
  "/package-lock.json",
  "/wrangler.jsonc",
  "/wrangler.toml",
  "/scripts/",
  "/node_modules/",
  "/worker/"
];

const BLOCKED_EXTENSION_RE = /\.(php|sql|bak|env|ini|log|yml|yaml|toml|jsonc|sh|asp|aspx|jsp)$/i;

function startStaticServer() {
  return new Promise((resolvePromise, reject) => {
    const server = createServer(async (req, res) => {
      try {
        const reqPath = (req.url || "/").split("?")[0];
        const cleanPath = reqPath === "/" ? "/index.html" : decodeURIComponent(reqPath);
        const lowerPath = cleanPath.toLowerCase();

        if (lowerPath === "/_health") {
          res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
          res.end(JSON.stringify({ ok: true, service: "miel-archive" }));
          return;
        }

        if (
          BLOCKED_PATH_SEGMENTS.some((seg) => lowerPath.includes(seg)) ||
          BLOCKED_EXTENSION_RE.test(lowerPath)
        ) {
          res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Forbidden");
          return;
        }

        const relPath = cleanPath.replace(/^\/+/, "");
        const filePath = resolve(PUBLIC_DIR, normalize(relPath));

        if (!filePath.startsWith(PUBLIC_DIR)) {
          res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Forbidden");
          return;
        }

        let isFile = false;
        try {
          const info = await stat(filePath);
          isFile = info.isFile();
        } catch {
          isFile = false;
        }

        if (isFile) {
          const data = await readFile(filePath);
          const mime = MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
          res.writeHead(200, { "Content-Type": mime });
          res.end(data);
          return;
        }

        // Uzantılı ama olmayan dosya -> 404; uzantısız yol -> index.html (worker SPA fallback)
        if (extname(cleanPath) !== "") {
          res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Not Found");
          return;
        }

        const indexData = await readFile(resolve(PUBLIC_DIR, "index.html"));
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
        res.end(indexData);
      } catch {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end("Not Found");
      }
    });

    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      resolvePromise({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });
}

async function gotoStable(page, url) {
  try {
    await page.goto(url, { waitUntil: "networkidle", timeout: 15000 });
  } catch {
    await page.goto(url, { waitUntil: "load", timeout: 15000 });
    await page.waitForTimeout(800);
  }
  await page.waitForTimeout(600);
}

function attachErrorListeners(page, baseUrl) {
  const consoleErrors = [];
  const pageErrors = [];
  const httpErrors = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") {
      consoleErrors.push(msg.text());
    }
  });
  page.on("pageerror", (err) => {
    pageErrors.push(err.message);
  });
  page.on("response", (response) => {
    if (response.url().startsWith(baseUrl) && response.status() >= 400) {
      httpErrors.push(`${response.status()} ${response.url()}`);
    }
  });

  return { consoleErrors, pageErrors, httpErrors };
}

async function checkCommonLayout(page, viewport, routeLabel, failures) {
  const layout = await page.evaluate(() => {
    const bodyBg = getComputedStyle(document.body).backgroundColor;
    const hasTopNav = Boolean(document.querySelector(".top-nav-bar"));
    const footerEl = document.querySelector(".site-footer, footer");
    const footerText = footerEl ? footerEl.textContent || "" : "";
    const footerLinks = footerEl
      ? Array.from(footerEl.querySelectorAll("a")).map((a) => a.getAttribute("href") || "")
      : [];
    const scrollWidth = document.documentElement.scrollWidth;
    const innerWidth = window.innerWidth;

    return {
      bodyBg,
      hasTopNav,
      footerText,
      footerLinks,
      scrollWidth,
      innerWidth
    };
  });

  if (layout.bodyBg !== "rgb(255, 255, 255)") {
    failures.push(`[${routeLabel}] body arka planı rgb(255, 255, 255) olmalı (bulunan: ${layout.bodyBg})`);
  }
  if (!layout.hasTopNav) {
    failures.push(`[${routeLabel}] .top-nav-bar öğesi bulunamadı`);
  }
  if (/instagram/i.test(layout.footerText) || layout.footerLinks.some((href) => /instagram/i.test(href))) {
    failures.push(`[${routeLabel}] Footer içinde Instagram bulunmamalı`);
  }
  if (viewport.width <= 430 && layout.scrollWidth > viewport.width) {
    failures.push(
      `[${routeLabel}] Yatay taşma tespit edildi: scrollWidth=${layout.scrollWidth} > innerWidth=${layout.innerWidth}`
    );
  }
}

async function runViewportAudit(browser, baseUrl, viewport, label, failures) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  const { consoleErrors, pageErrors, httpErrors } = attachErrorListeners(page, baseUrl);
  let sampleArticlePath = null;

  try {
    // 1. Ana sayfa (/)
    await gotoStable(page, baseUrl);
    await checkCommonLayout(page, viewport, `${label} /`, failures);

    const homeAudit = await page.evaluate(() => {
      const canvases = Array.from(document.querySelectorAll("canvas")).map((canvas) => {
        const rect = canvas.getBoundingClientRect();
        let nonZeroPixels = 0;
        let dataUrlLen = 0;

        try {
          dataUrlLen = canvas.toDataURL().length;
          const probe = document.createElement("canvas");
          probe.width = 48;
          probe.height = 48;
          const ctx = probe.getContext("2d");
          if (ctx) {
            ctx.drawImage(canvas, 0, 0, 48, 48);
            const pixels = ctx.getImageData(0, 0, 48, 48).data;
            for (let i = 3; i < pixels.length; i += 4) {
              if (pixels[i] > 0) nonZeroPixels++;
            }
          }
        } catch {
          // Canvas okuma hatası
        }

        return {
          id: canvas.id || "(adsız)",
          width: rect.width,
          height: rect.height,
          dataUrlLen,
          nonZeroPixels
        };
      });

      const journalSection = document.getElementById("journal");
      const homeJournalCards = journalSection
        ? journalSection.querySelectorAll("[data-journal-card]").length
        : document.querySelectorAll("[data-journal-card]").length;

      return {
        canvases,
        hasJournalSection: Boolean(journalSection),
        homeJournalCards
      };
    });

    if (homeAudit.canvases.length < 3) {
      failures.push(`[${label}] En az 3 <canvas> bulunmalı (bulunan: ${homeAudit.canvases.length})`);
    }
    for (const c of homeAudit.canvases) {
      if (c.width <= 0 || c.height <= 0) {
        failures.push(`[${label}] Canvas boyutsuz: #${c.id} (${c.width}x${c.height})`);
      }
    }
    const heroCanvas = homeAudit.canvases[0];
    if (!heroCanvas || (heroCanvas.nonZeroPixels === 0 && heroCanvas.dataUrlLen <= 1000)) {
      failures.push(`[${label}] İlk WebGL canvas (#${heroCanvas?.id}) piksel çizmedi`);
    }

    if (!homeAudit.hasJournalSection) {
      failures.push(`[${label}] Ana sayfada #journal bölümü bulunamadı`);
    }
    if (homeAudit.homeJournalCards < 3) {
      failures.push(`[${label}] Ana sayfada en az 3 [data-journal-card] bulunmalı (bulunan: ${homeAudit.homeJournalCards})`);
    }

    // Dossier modal aç / Escape kapat
    const trigger = page.locator("[data-open-note]").first();
    if ((await trigger.count()) === 0) {
      failures.push(`[${label}] [data-open-note] tetikleyicisi bulunamadı`);
    } else {
      await trigger.click();
      await page.waitForTimeout(300);

      const modalOpenState = await page.evaluate(() => {
        const modal = document.getElementById("reader-modal");
        const title = document.getElementById("reader-title");
        return {
          exists: Boolean(modal),
          hidden: modal ? modal.hidden : true,
          isOpen: modal ? modal.classList.contains("is-open") : false,
          titleText: title ? title.textContent.trim() : ""
        };
      });

      if (!modalOpenState.exists || modalOpenState.hidden || !modalOpenState.isOpen) {
        failures.push(`[${label}] #reader-modal açılmadı (hidden=${modalOpenState.hidden}, isOpen=${modalOpenState.isOpen})`);
      }
      if (!modalOpenState.titleText) {
        failures.push(`[${label}] #reader-title boş`);
      }

      await page.keyboard.press("Escape");
      try {
        await page.waitForFunction(() => {
          const modal = document.getElementById("reader-modal");
          return modal && modal.hidden === true && !modal.classList.contains("is-open");
        }, { timeout: 1500 });
      } catch {
        // Aşağıdaki kontrol raporlayacak
      }

      const modalClosedState = await page.evaluate(() => {
        const modal = document.getElementById("reader-modal");
        return {
          hidden: modal ? modal.hidden : true,
          isOpen: modal ? modal.classList.contains("is-open") : false
        };
      });

      if (!modalClosedState.hidden || modalClosedState.isOpen) {
        failures.push(`[${label}] Escape tuşu #reader-modal'ı kapatmadı`);
      }
    }

    // 2. /blog doğrudan yükleme
    await gotoStable(page, `${baseUrl}/blog`);
    try {
      await page.waitForSelector('[data-journal-view="index"]', { timeout: 3000 });
    } catch {
      // Aşağıda raporlanır
    }
    await checkCommonLayout(page, viewport, `${label} /blog`, failures);

    const blogIndexAudit = await page.evaluate(() => {
      const indexView = document.querySelector('[data-journal-view="index"]');
      const cards = indexView
        ? Array.from(indexView.querySelectorAll("[data-journal-card]"))
        : [];
      const firstHref = cards[0]?.getAttribute("href") || "";
      return {
        hasIndexView: Boolean(indexView),
        cardCount: cards.length,
        firstHref
      };
    });

    if (!blogIndexAudit.hasIndexView) {
      failures.push(`[${label}] /blog doğrudan yüklemede [data-journal-view="index"] bulunamadı`);
    }
    if (blogIndexAudit.cardCount < 6) {
      failures.push(`[${label}] /blog görünümünde 6 [data-journal-card] bulunmalı (bulunan: ${blogIndexAudit.cardCount})`);
    }

    // 3. İlk karta tıkla -> /blog/<slug> ve tarayıcı geri tuşu -> /blog
    if (blogIndexAudit.cardCount > 0) {
      const firstCard = page.locator('[data-journal-view="index"] [data-journal-card]').first();
      await firstCard.click();
      try {
        await page.waitForSelector('[data-journal-view="article"]', { timeout: 3000 });
      } catch {
        // Aşağıda raporlanır
      }
      await page.waitForTimeout(300);
      await checkCommonLayout(page, viewport, `${label} /blog/<slug> (click)`, failures);

      const articleAudit = await page.evaluate(() => {
        const articleView = document.querySelector('[data-journal-view="article"]');
        const titleEl = document.querySelector("[data-journal-article-title]");
        return {
          pathname: window.location.pathname,
          hasArticleView: Boolean(articleView),
          titleText: titleEl ? titleEl.textContent.trim() : ""
        };
      });

      if (!/^\/blog\/[^/]+$/.test(articleAudit.pathname)) {
        failures.push(`[${label}] Karta tıklayınca URL /blog/<slug> olmalı (bulunan: ${articleAudit.pathname})`);
      } else {
        sampleArticlePath = articleAudit.pathname;
      }
      if (!articleAudit.hasArticleView) {
        failures.push(`[${label}] Karta tıklayınca [data-journal-view="article"] görünümü açılmadı`);
      }
      if (!articleAudit.titleText) {
        failures.push(`[${label}] [data-journal-article-title] dolu değil`);
      }

      // Tarayıcı geri tuşu /blog'a döner
      await page.goBack();
      try {
        await page.waitForSelector('[data-journal-view="index"]', { timeout: 3000 });
      } catch {
        // Aşağıda raporlanır
      }
      await page.waitForTimeout(300);

      const backAudit = await page.evaluate(() => ({
        pathname: window.location.pathname,
        hasIndexView: Boolean(document.querySelector('[data-journal-view="index"]'))
      }));

      if (backAudit.pathname !== "/blog" || !backAudit.hasIndexView) {
        failures.push(
          `[${label}] Tarayıcı geri tuşu /blog'a dönmedi (pathname=${backAudit.pathname}, indexView=${backAudit.hasIndexView})`
        );
      }
    }

    // 4. /blog/<slug> doğrudan derin bağlantı
    const deepLinkPath = sampleArticlePath || (blogIndexAudit.firstHref.startsWith("/blog/") ? blogIndexAudit.firstHref : null);
    if (deepLinkPath) {
      await gotoStable(page, `${baseUrl}${deepLinkPath}`);
      try {
        await page.waitForSelector('[data-journal-view="article"]', { timeout: 3000 });
      } catch {
        // Aşağıda raporlanır
      }
      await checkCommonLayout(page, viewport, `${label} ${deepLinkPath}`, failures);

      const deepLinkAudit = await page.evaluate(() => {
        const articleView = document.querySelector('[data-journal-view="article"]');
        const titleEl = document.querySelector("[data-journal-article-title]");
        return {
          hasArticleView: Boolean(articleView),
          titleText: titleEl ? titleEl.textContent.trim() : ""
        };
      });

      if (!deepLinkAudit.hasArticleView || !deepLinkAudit.titleText) {
        failures.push(`[${label}] ${deepLinkPath} doğrudan derin bağlantı yazı görünümünü açmadı`);
      }
    } else {
      failures.push(`[${label}] Derin bağlantı testi için geçerli bir /blog/<slug> kartı bulunamadı`);
    }

    // 5. /blog/olmayan-yazi -> [data-journal-notfound]
    await gotoStable(page, `${baseUrl}/blog/olmayan-yazi`);
    try {
      await page.waitForSelector("[data-journal-notfound]", { timeout: 3000 });
    } catch {
      // Aşağıda raporlanır
    }
    await checkCommonLayout(page, viewport, `${label} /blog/olmayan-yazi`, failures);

    const hasNotFound = await page.evaluate(() => Boolean(document.querySelector("[data-journal-notfound]")));
    if (!hasNotFound) {
      failures.push(`[${label}] /blog/olmayan-yazi için [data-journal-notfound] görünümü bulunamadı`);
    }

    if (consoleErrors.length > 0) {
      failures.push(`[${label}] Console hataları: ${consoleErrors.join(" | ")}`);
    }
    if (pageErrors.length > 0) {
      failures.push(`[${label}] Sayfa (JS) hataları: ${pageErrors.join(" | ")}`);
    }
    if (httpErrors.length > 0) {
      failures.push(`[${label}] Yerel HTTP hataları: ${httpErrors.join(" | ")}`);
    }
  } finally {
    await context.close();
  }

  return sampleArticlePath;
}

async function runReducedMotionAudit(browser, baseUrl, sampleArticlePath, failures) {
  const label = "Reduced Motion 1280x800";
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce"
  });
  const page = await context.newPage();
  const { consoleErrors, pageErrors, httpErrors } = attachErrorListeners(page, baseUrl);

  try {
    await gotoStable(page, baseUrl);
    const homeReduced = await page.evaluate(() => ({
      reduced: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      bodyBg: getComputedStyle(document.body).backgroundColor,
      canvasCount: document.querySelectorAll("canvas").length
    }));

    if (!homeReduced.reduced) {
      failures.push(`[${label}] prefers-reduced-motion: reduce ortamı etkinleştirilemedi`);
    }
    if (homeReduced.bodyBg !== "rgb(255, 255, 255)") {
      failures.push(`[${label}] body arka planı rgb(255, 255, 255) olmalı (bulunan: ${homeReduced.bodyBg})`);
    }
    if (homeReduced.canvasCount < 3) {
      failures.push(`[${label}] Ana sayfada en az 3 <canvas> bulunmalı`);
    }

    await gotoStable(page, `${baseUrl}/blog`);
    if (sampleArticlePath) {
      await gotoStable(page, `${baseUrl}${sampleArticlePath}`);
    }

    if (consoleErrors.length > 0) {
      failures.push(`[${label}] Console hataları: ${consoleErrors.join(" | ")}`);
    }
    if (pageErrors.length > 0) {
      failures.push(`[${label}] Sayfa (JS) hataları: ${pageErrors.join(" | ")}`);
    }
    if (httpErrors.length > 0) {
      failures.push(`[${label}] Yerel HTTP hataları: ${httpErrors.join(" | ")}`);
    }
  } finally {
    await context.close();
  }
}

async function main() {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error("Playwright yüklü değil; kurmak için: npm install --no-save playwright && npx playwright install chromium");
    process.exit(1);
  }

  const { server, baseUrl } = await startStaticServer();
  let browser;
  const failures = [];

  try {
    browser = await chromium.launch({
      args: [
        "--use-gl=angle",
        "--use-angle=swiftshader",
        "--enable-webgl",
        "--ignore-gpu-blocklist"
      ]
    });

    const samplePath = await runViewportAudit(
      browser,
      baseUrl,
      { width: 1280, height: 800 },
      "Desktop 1280x800",
      failures
    );
    await runViewportAudit(
      browser,
      baseUrl,
      { width: 390, height: 844 },
      "Mobile 390x844",
      failures
    );
    await runReducedMotionAudit(browser, baseUrl, samplePath, failures);
  } finally {
    if (browser) await browser.close();
    await new Promise((resolveClose) => server.close(resolveClose));
  }

  if (failures.length > 0) {
    console.error("\n✗ Tarayıcı QA başarısız:\n");
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log("✓ Desktop (1280x800), Mobile (390x844) ve Reduced-Motion WebGL, Journal ve modal QA geçti.");
}

main().catch((err) => {
  console.error(`✗ Beklenmeyen tarayıcı QA hatası: ${err.message}`);
  process.exit(1);
});
