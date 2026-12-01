const SECURITY_HEADERS = {
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "X-Permitted-Cross-Domain-Policies": "none",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  "Cross-Origin-Opener-Policy": "same-origin",
  "Cross-Origin-Resource-Policy": "same-origin",
  "Content-Security-Policy":
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'"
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

const BLOCKED_EXTENSION_RE = /\.(php|sql|bak|env|ini|log|yml|yaml|toml|jsonc|sh|asp|aspx|jsp)$/;
const ASSET_EXTENSION_RE = /\.(js|mjs|css|map|svg|png|jpe?g|webp|gif|ico|woff2?|ttf|eot|json|xml|txt|pdf|mp4|webm)$/;

function applySecurityHeaders(headers, cacheControl) {
  for (const [key, value] of Object.entries(SECURITY_HEADERS)) {
    headers.set(key, value);
  }
  headers.set("Cache-Control", cacheControl);
  return headers;
}

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      const headers = applySecurityHeaders(new Headers(), "no-store");
      headers.set("Allow", "GET, HEAD, OPTIONS");
      return new Response(null, { status: 204, headers });
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      const headers = applySecurityHeaders(new Headers(), "no-store");
      headers.set("Allow", "GET, HEAD, OPTIONS");
      headers.set("Content-Type", "text/plain; charset=utf-8");
      return new Response("Method Not Allowed", { status: 405, headers });
    }

    const pathname = new URL(request.url).pathname.toLowerCase();

    if (pathname === "/_health") {
      const headers = applySecurityHeaders(new Headers(), "no-store");
      headers.set("Content-Type", "application/json; charset=utf-8");
      return new Response(
        JSON.stringify({ ok: true, service: "miel-archive" }),
        { status: 200, headers }
      );
    }

    if (
      BLOCKED_PATH_SEGMENTS.some((seg) => pathname.includes(seg)) ||
      BLOCKED_EXTENSION_RE.test(pathname)
    ) {
      const headers = applySecurityHeaders(new Headers(), "no-store");
      headers.set("Content-Type", "text/plain; charset=utf-8");
      return new Response("Forbidden", { status: 403, headers });
    }

    if (ASSET_EXTENSION_RE.test(pathname)) {
      const headers = applySecurityHeaders(new Headers(), "no-store");
      headers.set("Content-Type", "text/plain; charset=utf-8");
      return new Response("Not Found", { status: 404, headers });
    }

    const indexUrl = new URL("/index.html", request.url);
    const assetResp = await env.ASSETS.fetch(
      new Request(indexUrl, { method: request.method, headers: request.headers })
    );
    const headers = applySecurityHeaders(
      new Headers(assetResp.headers),
      "public, max-age=0, must-revalidate"
    );

    return new Response(assetResp.body, {
      status: assetResp.status,
      statusText: assetResp.statusText,
      headers
    });
  }
};
