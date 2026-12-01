import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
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
  ".webp": "image/webp"
};

function startStaticServer() {
  return new Promise((resolvePromise, reject) => {
    const server = createServer(async (req, res) => {
      try {
        const reqPath = (req.url || "/").split("?")[0];
        const cleanPath = reqPath === "/" ? "/index.html" : decodeURIComponent(reqPath);
        const relPath = cleanPath.replace(/^\/+/, "");
        const filePath = resolve(PUBLIC_DIR, normalize(relPath));

        if (!filePath.startsWith(PUBLIC_DIR)) {
          res.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
          res.end("Forbidden");
          return;
        }

        const data = await readFile(filePath);
        const mime = MIME_TYPES[extname(filePath).toLowerCase()] || "application/octet-stream";
        res.writeHead(200, { "Content-Type": mime });
        res.end(data);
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

async function runViewportAudit(browser, baseUrl, viewport, label, failures) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();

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

  try {
    try {
      await page.goto(baseUrl, { waitUntil: "networkidle", timeout: 15000 });
    } catch {
      await page.goto(baseUrl, { waitUntil: "load", timeout: 15000 });
      await page.waitForTimeout(800);
    }

    await page.waitForTimeout(700);

    const audit = await page.evaluate(() => {
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const topNav = document.querySelector(".top-nav-bar");
      const topNavPosition = topNav ? getComputedStyle(topNav).position : null;
      const footerText = document.querySelector(".site-footer")?.textContent || "";
      const scrollWidth = document.documentElement.scrollWidth;
      const innerWidth = window.innerWidth;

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

      return {
        bodyBg,
        topNavPosition,
        footerText,
        scrollWidth,
        innerWidth,
        canvases
      };
    });

    if (consoleErrors.length > 0) {
      failures.push(`[${label}] Console hataları: ${consoleErrors.join(" | ")}`);
    }
    if (pageErrors.length > 0) {
      failures.push(`[${label}] Sayfa (JS) hataları: ${pageErrors.join(" | ")}`);
    }
    if (httpErrors.length > 0) {
      failures.push(`[${label}] Yerel HTTP hataları: ${httpErrors.join(" | ")}`);
    }

    if (audit.bodyBg !== "rgb(255, 255, 255)") {
      failures.push(`[${label}] body arka planı rgb(255, 255, 255) olmalı (bulunan: ${audit.bodyBg})`);
    }
    if (audit.topNavPosition !== "absolute") {
      failures.push(`[${label}] .top-nav-bar position "absolute" olmalı (bulunan: ${audit.topNavPosition})`);
    }
    if (!audit.footerText.includes("GitHub") || !audit.footerText.includes("E-posta")) {
      failures.push(`[${label}] Footer içinde GitHub ve E-posta bağlantıları bulunmalı`);
    }
    if (/instagram/i.test(audit.footerText)) {
      failures.push(`[${label}] Footer içinde Instagram bulunmamalı`);
    }
    if (viewport.width <= 430 && audit.scrollWidth > viewport.width) {
      failures.push(`[${label}] Yatay taşma tespit edildi: scrollWidth=${audit.scrollWidth} > innerWidth=${audit.innerWidth}`);
    }

    if (audit.canvases.length < 3) {
      failures.push(`[${label}] En az 3 <canvas> bulunmalı (bulunan: ${audit.canvases.length})`);
    }
    for (const c of audit.canvases) {
      if (c.width <= 0 || c.height <= 0) {
        failures.push(`[${label}] Canvas boyutsuz: #${c.id} (${c.width}x${c.height})`);
      }
    }
    const heroCanvas = audit.canvases[0];
    if (!heroCanvas || (heroCanvas.nonZeroPixels === 0 && heroCanvas.dataUrlLen <= 1000)) {
      failures.push(`[${label}] İlk WebGL canvas (#${heroCanvas?.id}) piksel çizmedi`);
    }

    const trigger = page.locator("[data-open-note]").first();
    if ((await trigger.count()) === 0) {
      failures.push(`[${label}] [data-open-note] tetikleyicisi bulunamadı`);
    } else {
      await trigger.click();
      await page.waitForTimeout(250);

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
      await page.waitForTimeout(450);

      const modalClosedState = await page.evaluate(() => {
        const modal = document.getElementById("reader-modal");
        return {
          hidden: modal ? modal.hidden : true,
          isOpen: modal ? modal.classList.contains("is-open") : false
        };
      });

      if (!modalClosedState.hidden && modalClosedState.isOpen) {
        failures.push(`[${label}] Escape tuşu #reader-modal'ı kapatmadı`);
      }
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

    await runViewportAudit(browser, baseUrl, { width: 1280, height: 800 }, "Desktop 1280x800", failures);
    await runViewportAudit(browser, baseUrl, { width: 390, height: 844 }, "Mobile 390x844", failures);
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

  console.log("✓ Desktop (1280x800) ve Mobile (390x844) WebGL, tasarım kuralları ve modal QA geçti.");
}

main().catch((err) => {
  console.error(`✗ Beklenmeyen tarayıcı QA hatası: ${err.message}`);
  process.exit(1);
});
