import { access, readFile } from "node:fs/promises";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

const REQUIRED_FILES = [
  "worker/index.js",
  "public/index.html",
  "public/favicon.svg",
  "public/robots.txt",
  "public/sitemap.xml",
  "public/_headers",
  "public/.assetsignore",
  "public/src/config.js",
  "public/src/data/posts.js",
  "public/src/data/blog.js",
  "public/src/js/app.js",
  "public/src/js/journal.js",
  "public/src/js/orbEngine.js",
  "public/src/styles/main.css"
];

const FORBIDDEN_PUBLIC_FILES = [
  "public/package.json",
  "public/wrangler.jsonc",
  "public/wrangler.toml",
  "public/README.md",
  "public/CLOUDFLARE_SETUP.md",
  "public/GEMINI.md",
  "public/AUTONOMOUS_ROADMAP.md",
  "public/CLOUD_AUTONOMY_SETUP.md",
  "public/docs",
  "public/.github",
  "public/.env",
  "public/.git",
  "public/worker"
];

const JS_FILES = [
  "worker/index.js",
  "public/src/config.js",
  "public/src/data/posts.js",
  "public/src/data/blog.js",
  "public/src/js/app.js",
  "public/src/js/journal.js",
  "public/src/js/orbEngine.js",
  "scripts/configure-domain.mjs",
  "scripts/verify-site.mjs",
  "scripts/qa-browser.mjs"
];

function stripJsonComments(input) {
  let out = "";
  let inString = false;
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    const next = input[i + 1];

    if (inString) {
      out += ch;
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
      out += ch;
      continue;
    }

    if (ch === "/" && next === "/") {
      while (i < input.length && input[i] !== "\n") i++;
      out += "\n";
      continue;
    }

    if (ch === "/" && next === "*") {
      i += 2;
      while (i < input.length && !(input[i] === "*" && input[i + 1] === "/")) {
        i++;
      }
      i++;
      continue;
    }

    out += ch;
  }

  return out;
}

async function exists(relPath) {
  try {
    await access(resolve(ROOT, relPath));
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const failures = [];

  for (const rel of REQUIRED_FILES) {
    if (!(await exists(rel))) {
      failures.push(`Eksik dosya: ${rel}`);
    }
  }

  for (const rel of FORBIDDEN_PUBLIC_FILES) {
    if (await exists(rel)) {
      failures.push(`Güvenlik ihlali — public/ içinde olmamalı: ${rel}`);
    }
  }

  // wrangler.jsonc doğrulaması
  try {
    const raw = await readFile(resolve(ROOT, "wrangler.jsonc"), "utf8");
    const parsed = JSON.parse(stripJsonComments(raw));
    if (parsed?.main !== "./worker/index.js") {
      failures.push(
        `wrangler.jsonc main "./worker/index.js" olmalı (bulunan: ${parsed?.main})`
      );
    }
    if (parsed?.assets?.directory !== "./public") {
      failures.push(
        `wrangler.jsonc assets.directory "./public" olmalı (bulunan: ${parsed?.assets?.directory})`
      );
    }
    if (parsed?.assets?.binding !== "ASSETS") {
      failures.push(
        `wrangler.jsonc assets.binding "ASSETS" olmalı (bulunan: ${parsed?.assets?.binding})`
      );
    }
    if (parsed?.assets?.not_found_handling !== "none") {
      failures.push(
        `wrangler.jsonc assets.not_found_handling "none" olmalı (bulunan: ${parsed?.assets?.not_found_handling})`
      );
    }
    if (parsed?.preview_urls !== false) {
      failures.push(`wrangler.jsonc preview_urls false olmalı`);
    }
    if (parsed?.observability?.enabled !== true) {
      failures.push(`wrangler.jsonc observability.enabled true olmalı`);
    }
  } catch (err) {
    failures.push(`wrangler.jsonc ayrıştırılamadı: ${err.message}`);
  }

  // public/_headers doğrulaması
  try {
    const headers = await readFile(resolve(ROOT, "public/_headers"), "utf8");
    const requiredSnippets = [
      "Strict-Transport-Security:",
      "X-Frame-Options: DENY",
      "X-Content-Type-Options: nosniff",
      "Referrer-Policy:",
      "Permissions-Policy:",
      "Content-Security-Policy:",
      "/\n  Cache-Control: public, max-age=0, must-revalidate"
    ];
    for (const snippet of requiredSnippets) {
      if (!headers.replace(/\r\n/g, "\n").includes(snippet)) {
        failures.push(`public/_headers içinde eksik kural: ${snippet.replace(/\n/g, " ")}`);
      }
    }
    if (headers.includes("immutable")) {
      failures.push(`public/_headers içinde hash'siz /src/* için "immutable" kullanılmamalı`);
    }
    if (headers.includes("interest-cohort")) {
      failures.push(`public/_headers içinde kullanımdan kalkmış "interest-cohort" bulunmamalı`);
    }
    if (headers.includes("upgrade-insecure-requests")) {
      failures.push(`public/_headers içinde yerel dev ortamını bozan "upgrade-insecure-requests" bulunmamalı`);
    }
  } catch (err) {
    failures.push(`public/_headers okunamadı: ${err.message}`);
  }

  // JS sözdizimi doğrulaması
  for (const rel of JS_FILES) {
    if (!(await exists(rel))) continue;
    const full = resolve(ROOT, rel);
    const res = spawnSync(process.execPath, ["--check", full], {
      encoding: "utf8"
    });
    if (res.status !== 0) {
      failures.push(`JS sözdizimi hatası (${rel}): ${res.stderr.trim()}`);
    }
  }

  // Miel tasarım kuralları (değişmezler) doğrulaması
  try {
    const configContent = await readFile(resolve(ROOT, "public/src/config.js"), "utf8");
    const htmlContent = await readFile(resolve(ROOT, "public/index.html"), "utf8");
    const cssContent = await readFile(resolve(ROOT, "public/src/styles/main.css"), "utf8");

    if (/instagram/i.test(configContent) || /instagram/i.test(htmlContent)) {
      failures.push(`Tasarım kuralı ihlali: "instagram" public/src/config.js veya public/index.html içinde bulunmamalı`);
    }

    if (!/\.top-nav-bar\b/.test(cssContent)) {
      failures.push(`Tasarım kuralı ihlali: public/src/styles/main.css içinde .top-nav-bar kuralı bulunamadı`);
    }

    if (!/<meta\s+(?=[^>]*name=["']theme-color["'])(?=[^>]*content=["']#FFFFFF["'])[^>]*>/i.test(htmlContent)) {
      failures.push(`Tasarım kuralı ihlali: public/index.html içinde <meta name="theme-color" content="#FFFFFF"> bulunmalıdır`);
    }

    const htmlNoComments = htmlContent.replace(/<!--[\s\S]*?-->/g, "");
    const scriptTags = htmlNoComments.matchAll(/<script\b([^>]*)>/gi);
    for (const match of scriptTags) {
      const attrs = match[1] || "";
      const isLdJson = /\btype\s*=\s*["']application\/ld\+json["']/i.test(attrs);
      const hasSrc = /\bsrc\s*=\s*["'][^"']+["']/i.test(attrs);
      if (!isLdJson && !hasSrc) {
        failures.push(`CSP ihlali: public/index.html içinde src olmayan inline <script> bulunmamalı (yalnızca application/ld+json serbest)`);
        break;
      }
    }

    const htmlNoScriptStyle = htmlNoComments
      .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
      .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "");
    const htmlTags = htmlNoScriptStyle.matchAll(/<[a-zA-Z][a-zA-Z0-9-]*(\s+[^>]*)?>/g);
    for (const tagMatch of htmlTags) {
      const attrs = tagMatch[1] || "";
      const inlineHandler = attrs.match(/(?:^|\s)(on[a-z]+)\s*=/i);
      if (inlineHandler) {
        failures.push(`CSP ihlali: public/index.html içinde inline event handler (${inlineHandler[1]}=) bulunmamalı`);
        break;
      }
    }
  } catch (err) {
    failures.push(`Miel tasarım kuralları okunamadı: ${err.message}`);
  }

  if (failures.length > 0) {
    console.error("\n✗ Doğrulama başarısız:\n");
    for (const f of failures) {
      console.error(`  - ${f}`);
    }
    process.exit(1);
  }

  console.log("✓ Tüm public/ varlıkları ve worker/index.js mevcut; iç dosyalar izole.");
  console.log("✓ wrangler.jsonc Workers Static Assets + Edge Firewall yapılandırması geçerli.");
  console.log("✓ public/_headers güvenlik ve önbellek kuralları doğrulandı.");
  console.log(`✓ ${JS_FILES.length} JavaScript/ESM dosyası sözdizimi kontrolünden geçti.`);
}

main().catch((err) => {
  console.error(`✗ Beklenmeyen doğrulama hatası: ${err.message}`);
  process.exit(1);
});
