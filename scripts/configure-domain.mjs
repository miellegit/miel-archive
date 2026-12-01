import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");

function printHelp() {
  console.log(`Kullanım:
  npm run set-domain -- <domain> [--strict] [--keep-email]

Seçenekler:
  --strict      wrangler.jsonc içinde workers_dev: false yapar ve custom_domain rotalarını etkinleştirir.
  --keep-email  public/src/config.js içindeki mailto: adresini değiştirmez.
  --help        Bu yardım mesajını gösterir.

Örnekler:
  npm run set-domain -- miel.art
  npm run set-domain -- miel.art --strict`);
}

function normalizeDomain(raw) {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/\/.*$/, "")
    .replace(/\.$/, "")
    .replace(/^www\./, "");

  const hostnameRegex =
    /^(?=.{1,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;
  if (!hostnameRegex.test(cleaned)) {
    throw new Error(
      `Geçersiz domain biçimi: "${raw}". Örnek: miel.art veya studyo.example.com`
    );
  }
  return cleaned;
}

async function updateFile(relPath, replacer) {
  const fullPath = resolve(ROOT, relPath);
  const before = await readFile(fullPath, "utf8");
  const after = replacer(before);
  if (after !== before) {
    await writeFile(fullPath, after, "utf8");
    return true;
  }
  return false;
}

async function main() {
  const args = process.argv.slice(2);
  if (args.length === 0 || args.includes("--help") || args.includes("-h")) {
    printHelp();
    process.exit(args.length === 0 ? 1 : 0);
  }

  const strict = args.includes("--strict");
  const keepEmail = args.includes("--keep-email");
  const rawDomain = args.find((a) => !a.startsWith("--"));

  if (!rawDomain) {
    console.error("Hata: Bir domain adı belirtmelisin.");
    printHelp();
    process.exit(1);
  }

  const domain = normalizeDomain(rawDomain);
  const today = new Date().toISOString().slice(0, 10);
  const changed = [];

  if (
    await updateFile("public/robots.txt", (src) =>
      src.replace(
        /^Sitemap:\s*https?:\/\/[^\s]+/m,
        `Sitemap: https://${domain}/sitemap.xml`
      )
    )
  ) {
    changed.push("public/robots.txt");
  }

  if (
    await updateFile("public/sitemap.xml", (src) =>
      src
        .replace(/<loc>https?:\/\/[^<]+<\/loc>/, `<loc>https://${domain}/</loc>`)
        .replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${today}</lastmod>`)
    )
  ) {
    changed.push("public/sitemap.xml");
  }

  if (
    await updateFile("public/index.html", (src) =>
      src
        .replace(
          /<link rel="canonical" href="https?:\/\/[^"]+" \/>/,
          `<link rel="canonical" href="https://${domain}/" />`
        )
        .replace(
          /<meta property="og:url" content="https?:\/\/[^"]+" \/>/,
          `<meta property="og:url" content="https://${domain}/" />`
        )
    )
  ) {
    changed.push("public/index.html");
  }

  if (!keepEmail) {
    if (
      await updateFile("public/src/config.js", (src) =>
        src.replace(
          /(href:\s*"mailto:[^@"]+@)([^"]+)(")/,
          `$1${domain}$3`
        )
      )
    ) {
      changed.push("public/src/config.js");
    }
  }

  if (
    await updateFile("wrangler.jsonc", (src) => {
      if (strict) {
        const cleaned = src
          .replace(
            /"workers_dev":\s*(true|false)/,
            `"workers_dev": false`
          )
          .replace(
            /\n\s*\/\/\s*Kendi domainini Cloudflare[\s\S]*?(?=\n\})/,
            ""
          )
          .replace(
            /,\s*"routes":\s*\[[\s\S]*?\]/,
            ""
          )
          .replace(
            /("observability":\s*\{\s*"enabled":\s*(?:true|false)\s*\})\s*\n\}/,
            `$1,\n  "routes": [\n    { "pattern": "${domain}", "custom_domain": true },\n    { "pattern": "www.${domain}", "custom_domain": true }\n  ]\n}`
          );
        return cleaned;
      }

      return src
        .replace(
          /\{\s*"pattern":\s*"[^"]+",\s*"custom_domain":\s*true\s*\},\s*\n\s*\/\/\s*\{\s*"pattern":\s*"www\.[^"]+",\s*"custom_domain":\s*true\s*\}/,
          `{ "pattern": "${domain}", "custom_domain": true },\n  //   { "pattern": "www.${domain}", "custom_domain": true }`
        )
        .replace(
          /"pattern":\s*"(?!www\.)[^"]+"/g,
          `"pattern": "${domain}"`
        )
        .replace(
          /"pattern":\s*"www\.[^"]+"/g,
          `"pattern": "www.${domain}"`
        );
    })
  ) {
    changed.push("wrangler.jsonc");
  }

  console.log(`\n✓ Domain "${domain}" olarak yapılandırıldı.`);
  if (changed.length > 0) {
    console.log("Güncellenen dosyalar:");
    for (const file of changed) {
      console.log(`  - ${file}`);
    }
  } else {
    console.log("Tüm dosyalar zaten bu domain ile güncel.");
  }

  if (strict) {
    console.log(
      "\n[Strict Mod] workers_dev kapatıldı ve custom_domain rotaları aktif edildi."
    );
  } else {
    console.log(
      `\nNot: Cloudflare panelinde zone aktif olduktan sonra WAF bypass'ı kapatmak için:\n  npm run set-domain -- ${domain} --strict`
    );
  }

  console.log("\nSonraki adım:\n  npm run verify && npm run deploy\n");
}

main().catch((err) => {
  console.error(`\n✗ Hata: ${err.message}`);
  process.exit(1);
});
