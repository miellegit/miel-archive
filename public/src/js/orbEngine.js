/**
 * MIEL — Yüksek Hassasiyetli Gerçek Zamanlı 3D WebGL Heykel ve Üretken Kapak Motoru
 *
 * Tek paylaşımlı 720×720 offscreen WebGL context üzerinden çalışan sıfır-bağımlılıklı
 * prosedürel GLSL raymarching / SDF ve analitik ışık motoru. Görünür `<canvas>` hedefleri
 * `engine.register(canvas, options)` ile kaydedilir ve 2D `drawImage` ile aktarılır.
 *
 * Desteklenen Modlar (`SHAPE_MODE` / `OrbEngine.MODES`):
 *  - `mode: 0` | `shape: "crown"`                 — Kepler-442b (Porselen Kemer)
 *  - `mode: 1` | `shape: "eclipse-horizon"`       — Aurelia IX (Tutulma Ufku)
 *  - `mode: 2` | `shape: "orbital-constellation"` — Nyx-901 (Işık Yörüngesi)
 *  - `mode: 3` | `shape: "prism-ring"`            — Lyra-7c (Kıvrımlı Prizma Halkası)
 *  - `mode: 4` | `shape: "journal-cover"`         — Parametrik Üretken 3D Journal Kapağı
 *
 * @typedef {[number, number, number]} RgbTuple  0..1 aralığında RGB renk üçlüsü
 *
 * @typedef {Object} OrbRegisterOptions
 * @property {number}   [mode]                  Açık shader mod numarası (0..4). Belirtilirse `shape` değerini geçersiz kılar.
 * @property {string}   [shape="crown"]         Semantik şekil adı: `"crown" | "eclipse-horizon" | "orbital-constellation" | "prism-ring" | "journal-cover"`.
 * @property {RgbTuple[]} [colors]              4 adet `0..1` aralığında RGB vektörü (`uColor0..uColor3`).
 * @property {number|string} [seed=1.5]         Deterministik form ve doku tohumu (sayı veya otomatik hashlenen metin).
 * @property {number}   [grain=0.016]           Mikro analog film greni yoğunluğu (`0..0.12`).
 * @property {number}   [speed=0.34]            Zaman çarpanı (`0` verilirse hareket durur).
 * @property {number}   [fps]                   Hedef kare hızı (`journal-cover` için varsayılan `24`, heykeller için `60`).
 * @property {boolean}  [adaptiveDpr]           CSS kutu boyutuna göre uyarlanabilir DPR ölçekleme (`journal-cover` için varsayılan `true`, açık `width`/`height` HTML özniteliği taşıyan heykeller için `false`).
 * @property {number}   [maxDpr]                Uyarlanabilir DPR üst sınırı (`journal-cover` için `1.35`, heykeller için donanıma göre `1.25–1.75`).
 * @property {boolean}  [interactive=true]      İşaretçi (`pointermove`) ile `uTilt` ışık/açı tepkisi.
 * @property {Element}  [hoverTarget]           İşaretçi olaylarının dinleneceği kapsayıcı (varsayılan: `canvas`).
 * @property {boolean}  [static=false]          `true` ise yalnızca tek statik kare çizer (döngüye katılmaz).
 *
 * @typedef {Object} OrbRegistration
 * @property {HTMLCanvasElement} canvas
 * @property {number} mode
 * @property {number} seed
 * @property {number} fps
 * @property {boolean} visible
 * @property {boolean} rendered
 *
 * Performans & Yaşam Döngüsü Sözleşmesi:
 * - Tek WebGL context (`720×720`) paylaşılır; ekstra WebGL context açılmaz.
 * - `IntersectionObserver` (`rootMargin: "160px"`) ile görünmeyen canvas'larda GPU işi durdurulur.
 * - `journal-cover` yalnız görünürken ve düşük kare hızında (`~24 fps`), `prefers-reduced-motion: reduce` aktifken tüm sahneler tek statik kare olarak çizilir.
 * - `webglcontextlost` / `webglcontextrestored` olayları otomatik kurtarılır.
 * - SPA rota değişimlerinde `engine.unregister(canvas)` (veya DOM'dan ayrılan düğümler için otomatik temizlik) observer ve event dinleyicilerini serbest bırakır.
 */

export const SHAPE_MODE = Object.freeze({
  crown: 0,
  "eclipse-horizon": 1,
  "orbital-constellation": 2,
  "prism-ring": 3,
  "journal-cover": 4
});

const DEFAULT_COLORS = [
  [1.0, 1.0, 1.0],
  [0.8, 0.75, 1.0],
  [0.14, 0.46, 1.0],
  [0.54, 0.86, 1.0]
];

const VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;
  void main() {
    vUv = aPosition * 0.5 + 0.5;
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform float uTime;
  uniform float uSeed;
  uniform float uGrain;
  uniform float uMode;
  uniform vec2 uAspect;
  uniform vec2 uTilt;
  uniform vec2 uOrbit;
  uniform float uScroll;
  uniform float uHover;
  uniform vec3 uColor0;
  uniform vec3 uColor1;
  uniform vec3 uColor2;
  uniform vec3 uColor3;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 x) {
    vec3 i = floor(x);
    vec3 f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
        f.y
      ),
      mix(
        mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
        f.y
      ),
      f.z
    );
  }

  float fbm3(vec3 p) {
    float v = 0.0;
    float a = 0.54;
    for (int i = 0; i < 4; i++) {
      v += a * noise3(p);
      p = p * 1.92 + vec3(1.7, 2.3, 1.1);
      a *= 0.48;
    }
    return v;
  }

  float smin(float a, float b, float k) {
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
  }

  mat2 rot2(float a) {
    float c = cos(a);
    float s = sin(a);
    return mat2(c, -s, s, c);
  }

  float filmGrain(vec2 uv, float t) {
    return fract(sin(dot(uv * 520.0 + t * 0.04, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  }

  // =========================================================================
  // MODE 0: KOMPAKT, SADE ÜST KENAR 3D PORSELEN-SAFİR KEMERİ (Kepler-442b)
  // =========================================================================
  float mapSimpleCrown(vec3 p, float t) {
    p.xz = rot2(uTilt.x * 0.24 + uOrbit.x * 0.85 + uScroll * 0.28) * p.xz;
    p.yz = rot2(uTilt.y * 0.18 + uOrbit.y * 0.45 + uScroll * 0.16) * p.yz;

    float c0 = length((p - vec3(0.0, 0.92, 0.0)) * vec3(0.76, 1.08, 1.0)) - 0.72;
    float c1 = length((p - vec3(-0.44 + sin(t * 0.45) * 0.06, 0.48 + cos(t * 0.42) * 0.04, 0.12)) * vec3(0.95, 1.0, 1.0)) - 0.44;
    float c2 = length((p - vec3(0.42 + cos(t * 0.40) * 0.06, 0.44 + sin(t * 0.46) * 0.04, 0.14)) * vec3(0.95, 1.0, 1.0)) - 0.46;

    float d = smin(c0, c1, 0.42);
    return smin(d, c2, 0.42);
  }

  vec3 calcSimpleCrownNormal(vec3 p, float t) {
    vec2 e = vec2(0.012, -0.012);
    return normalize(
      e.xyy * mapSimpleCrown(p + e.xyy, t) +
      e.yyx * mapSimpleCrown(p + e.yyx, t) +
      e.yxy * mapSimpleCrown(p + e.yxy, t) +
      e.xxx * mapSimpleCrown(p + e.xxx, t)
    );
  }

  vec4 renderCrown(vec2 uv) {
    vec2 p = (uv - 0.5) * 2.0;
    p.x *= uAspect.x;
    float t = uTime;

    if (p.y < -0.78) return vec4(1.0, 1.0, 1.0, 0.0);

    vec3 ro = vec3(0.0, 0.18, 3.0);
    vec3 rd = normalize(vec3(p, -2.15));

    float dist = 0.0;
    float minD = 10.0;
    bool hit = false;
    vec3 pos = ro;

    for (int i = 0; i < 26; i++) {
      pos = ro + rd * dist;
      float d = mapSimpleCrown(pos, t);
      minD = min(minD, d);
      if (d < 0.008) { hit = true; break; }
      dist += d * 0.9;
      if (dist > 5.0) break;
    }

    if (!hit) {
      float aura = exp(-max(minD, 0.0) * 6.2) * 0.28 * smoothstep(-0.72, 0.15, p.y);
      return vec4(mix(uColor1, uColor3, 0.55), aura);
    }

    vec3 n = calcSimpleCrownNormal(pos, t);
    vec3 vd = -rd;
    float f1 = fbm3(pos * 1.05 + vec3(uSeed, -t * 0.12, t * 0.08));

    float band = smoothstep(0.16, 0.84, f1 * 0.72 + (0.65 - pos.y) * 0.44);
    vec3 col = mix(uColor0, uColor1, smoothstep(0.12, 0.84, f1) * 0.68);
    col = mix(col, uColor3, smoothstep(0.24, 0.80, band) * 0.78);
    col = mix(col, uColor2, smoothstep(0.46, 0.92, band) * 0.86);

    vec3 kl = normalize(vec3(-0.35 + uTilt.x * 0.24 + uOrbit.x * 0.18, 0.65 - uTilt.y * 0.22, 0.85));
    col = mix(col * 0.90, col * 1.06, clamp((dot(n, kl) + 0.55) / 1.55, 0.0, 1.0));
    float fresnel = pow(clamp(1.0 - dot(n, vd), 0.0, 1.0), 2.1);
    col = mix(col, vec3(1.0), fresnel * (0.68 + uHover * 0.12));
    col += vec3(1.0) * pow(max(dot(n, normalize(kl + vd)), 0.0), 24.0) * (0.24 + uHover * 0.10);
    col += vec3(filmGrain(uv, floor(t * 10.0)) * uGrain);

    float alpha = mix(0.84, 1.0, smoothstep(0.0, 0.26, dot(n, vd))) * smoothstep(-0.78, -0.35, p.y);
    return vec4(clamp(col, 0.0, 1.0), alpha);
  }

  // =========================================================================
  // MODE 1: YARI KESKİN / YARI SİS GRENLİ 3D GÜNEŞ TUTULMASI (Aurelia IX)
  // =========================================================================
  vec4 renderEclipseHorizon(vec2 uv) {
    vec2 p = (uv - 0.5) * 2.30;
    float t = uTime;

    float rot = sin(t * 0.42) * 0.10 + uTilt.x * 0.22 + uOrbit.x * 0.55 + uScroll * 0.30;
    vec2 pr = rot2(rot) * (p - uTilt * 0.045 - vec2(uOrbit.x * 0.03, uOrbit.y * 0.03));

    vec2 q = pr - vec2(0.04, -0.02);
    float r = length(q);
    float R = 0.62 + sin(t * 0.55) * 0.015;
    vec2 dirQ = q / max(r, 0.0001);

    float crispAlign = dot(dirQ, normalize(vec2(-0.92, 0.38)));
    float crispArc = smoothstep(0.08, 0.62, crispAlign) * smoothstep(-0.34, -0.10, q.y);

    float feather = mix(0.48, 0.012, crispArc);
    float bodyDensity = 1.0 - smoothstep(R - feather * 0.28, R + feather, r);

    float foldLine = q.y + 0.16 + (q.x + 0.52) * 0.52;
    float creaseBand = exp(-abs(foldLine) * 8.5) * smoothstep(0.28, -0.56, q.x) * smoothstep(R + 0.06, R - 0.04, r);
    float castTail = exp(-length((q - vec2(-0.38, -0.34)) * vec2(1.45, 1.35)) * 2.8) * 0.56 * smoothstep(0.12, -0.20, foldLine);

    float crestY = 0.20 + sin(t * 0.52) * 0.03 - 1.15 * pow(q.x - 0.04, 2.0) + sin(q.x * 2.4 - t * 0.45) * 0.025;
    float dCrest = q.y - crestY;

    float goldArc = exp(-abs(dCrest - 0.05) * 7.2) * smoothstep(0.62, -0.05, abs(q.x - 0.04));
    float crimsonHook = exp(-length((q - vec2(-0.28 + sin(t * 0.4) * 0.03, 0.02)) * vec2(1.35, 1.85)) * 3.8);
    float innerFlare = exp(-abs(dCrest + 0.03) * 11.5) * smoothstep(0.55, 0.0, abs(q.x - 0.02));

    float f1 = fbm3(vec3(q * 1.45, t * 0.16 + uSeed));
    float z3d = sqrt(max(0.0, 1.0 - min((r / R) * (r / R), 1.0)));
    vec3 n3d = normalize(vec3(q / max(R, 0.001), z3d + 0.25));
    float lighting = smoothstep(-0.35, 0.95, dot(n3d, normalize(vec3(-0.62 + uTilt.x * 0.25, 0.64 - uTilt.y * 0.25, 0.65))));

    vec3 col = mix(uColor3, uColor1, smoothstep(0.18, 0.85, bodyDensity * 0.92 + f1 * 0.16));
    float crimsonWeight = clamp(crimsonHook * 0.88 + creaseBand * 0.82 + smoothstep(0.15, -0.58, q.y) * smoothstep(0.35, -0.45, q.x) * 0.48, 0.0, 1.0);
    col = mix(col, uColor2, crimsonWeight * 0.90);
    col = mix(col, uColor0, clamp(goldArc * 0.96 + smoothstep(-0.1, 0.65, q.y) * smoothstep(-0.5, 0.4, q.x) * 0.42, 0.0, 1.0));
    col = mix(col, mix(uColor2, uColor1, 0.5), innerFlare * 0.42);
    col = mix(col, vec3(1.0, 0.91, 0.78), smoothstep(-0.1, 0.95, lighting) * crispArc * smoothstep(R * 0.35, R * 0.98, r) * 0.56);
    col = mix(col, mix(uColor3, uColor2, 0.38), castTail * (1.0 - bodyDensity * 0.7));

    float outerHalo = exp(-r * 2.15) * (0.52 + uHover * 0.14);
    float totalAlpha = clamp(bodyDensity * 0.96 + castTail * 0.85 + outerHalo * 0.62, 0.0, 1.0);
    vec3 mistColor = mix(vec3(1.0, 0.90, 0.92), vec3(1.0, 0.94, 0.82), smoothstep(-0.5, 0.6, q.x + q.y * 0.5));
    col = mix(mistColor, col, smoothstep(0.06, 0.68, bodyDensity + creaseBand * 0.5));

    float fineNoise = (hash21(floor(uv * 540.0) + floor(t * 4.0) * 0.03) - 0.5)
                    + (hash21(floor(uv * 270.0) + 17.3) - 0.5) * 0.55;
    float grainMask = smoothstep(0.05, 0.55, totalAlpha) * (0.45 + 0.55 * (1.0 - smoothstep(0.75, 1.0, bodyDensity)));
    float surfaceGrain = (hash21(floor(uv * 560.0)) - 0.5) * bodyDensity * 0.85;
    col += vec3((fineNoise * grainMask + surfaceGrain * 0.55) * uGrain);

    totalAlpha *= 1.0 - smoothstep(0.78, 1.08, length(p));
    if (totalAlpha <= 0.002) discard;
    return vec4(clamp(col, 0.0, 1.0), totalAlpha);
  }

  // =========================================================================
  // MODE 2: 8 MERMER DOKULU, PRİZMATİK HALELİ 3D YÖRÜNGE TAKIMYILDIZI (Nyx-901)
  // =========================================================================
  void getConstellationPalette(int idx, out vec3 cDark, out vec3 cMid, out vec3 cLight, out vec3 cHalo) {
    if (idx == 0) {
      cDark  = vec3(0.11, 0.36, 0.88);
      cMid   = vec3(0.36, 0.67, 1.00);
      cLight = vec3(0.95, 0.98, 1.00);
      cHalo  = vec3(0.45, 0.74, 1.00);
    } else if (idx == 1) {
      cDark  = vec3(0.84, 0.20, 0.08);
      cMid   = vec3(1.00, 0.42, 0.14);
      cLight = vec3(1.00, 0.84, 0.62);
      cHalo  = vec3(1.00, 0.48, 0.24);
    } else if (idx == 2) {
      cDark  = vec3(0.50, 0.46, 0.78);
      cMid   = vec3(1.00, 0.62, 0.26);
      cLight = vec3(0.92, 0.90, 1.00);
      cHalo  = vec3(0.82, 0.64, 0.94);
    } else if (idx == 3) {
      cDark  = vec3(0.88, 0.28, 0.09);
      cMid   = vec3(1.00, 0.52, 0.18);
      cLight = vec3(1.00, 0.92, 0.82);
      cHalo  = vec3(1.00, 0.58, 0.30);
    } else if (idx == 4) {
      cDark  = vec3(0.09, 0.24, 0.74);
      cMid   = vec3(0.22, 0.52, 0.98);
      cLight = vec3(1.00, 0.67, 0.54);
      cHalo  = vec3(0.34, 0.58, 1.00);
    } else if (idx == 5) {
      cDark  = vec3(0.50, 0.26, 0.72);
      cMid   = vec3(0.92, 0.44, 0.74);
      cLight = vec3(1.00, 0.85, 0.86);
      cHalo  = vec3(0.92, 0.52, 0.82);
    } else if (idx == 6) {
      cDark  = vec3(0.06, 0.11, 0.30);
      cMid   = vec3(0.18, 0.30, 0.84);
      cLight = vec3(0.54, 0.95, 0.86);
      cHalo  = vec3(0.36, 0.44, 0.96);
    } else {
      cDark  = vec3(0.04, 0.38, 0.42);
      cMid   = vec3(0.12, 0.82, 0.66);
      cLight = vec3(0.68, 1.00, 0.88);
      cHalo  = vec3(0.22, 0.88, 0.74);
    }
  }

  vec4 renderOrbitalConstellation(vec2 uv) {
    vec2 p = (uv - 0.5) * 2.0;
    p.x *= uAspect.x;
    float t = uTime;

    float orbitR = 0.685;
    float baseOrbR = 0.162;
    float orbitSpin = t * 0.14 + uTilt.x * 0.08 + uOrbit.x * 0.85 + uScroll * 0.34;
    vec2 ptr = vec2(uTilt.x, -uTilt.y) * 0.72;

    vec3 haloAccum = vec3(0.0);
    float haloWeight = 0.0;

    int hitIdx = -1;
    vec2 hitLocal = vec2(0.0);
    float hitR = baseOrbR;
    float hitEdge = 0.0;
    float hitProx = 0.0;

    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      float ang = fi * 0.78539816 + 0.39269908 + orbitSpin;
      float breathe = sin(t * 0.85 + fi * 1.15) * 0.010;
      vec2 center = vec2(cos(ang), sin(ang)) * (orbitR + breathe);
      center += vec2(uTilt.x, -uTilt.y) * (0.018 + 0.006 * sin(fi * 1.7));

      float prox = exp(-length(center - ptr) * 2.6);
      float r = baseOrbR * (1.0 + prox * 0.065);

      vec2 local = p - center;
      float d = length(local) - r;

      vec3 cD, cM, cL, cH;
      getConstellationPalette(i, cD, cM, cL, cH);

      float h = exp(-max(d, 0.0) * 12.5) * (0.34 + prox * 0.18);
      haloAccum += cH * h;
      haloWeight += h;

      if (d < 0.014) {
        hitIdx = i;
        hitLocal = local;
        hitR = r;
        hitEdge = d;
        hitProx = prox;
      }
    }

    vec3 bgHaloCol = haloWeight > 0.001 ? haloAccum / haloWeight : vec3(1.0);
    float bgHaloAlpha = clamp(haloWeight, 0.0, 0.62);

    if (hitIdx < 0) {
      float frameFade = 1.0 - smoothstep(0.86, 1.0, length(p));
      float a = bgHaloAlpha * frameFade;
      if (a <= 0.002) discard;
      return vec4(clamp(bgHaloCol, 0.0, 1.0), a);
    }

    vec2 u = hitLocal / hitR;
    float r2 = dot(u, u);
    float z = sqrt(max(0.0, 1.0 - min(r2, 1.0)));
    vec3 n = normalize(vec3(u, z));

    float fi = float(hitIdx);
    vec3 sp = n;
    sp.xz = rot2(t * (0.28 + 0.04 * mod(fi, 3.0)) + fi * 1.37 + uTilt.x * 0.35 + uOrbit.x * 0.7) * sp.xz;
    sp.yz = rot2(sin(t * 0.24 + fi) * 0.32 - uTilt.y * 0.35 + uOrbit.y * 0.5) * sp.yz;

    vec3 seedOff = vec3(fi * 3.17 + uSeed, fi * 1.93, -t * 0.14);
    float w1 = fbm3(sp * 1.18 + seedOff);
    float w2 = fbm3(sp * 1.38 + vec3(w1 * 1.55, -w1 * 1.25, t * 0.16 + fi * 2.1));
    float swirl = fbm3(sp * 1.48 + vec3(w2 * 1.45, w1 * 1.15, fi * 0.91));

    float ribbon = sin((sp.x * 2.1 + sp.y * 1.5) + w2 * 3.6 - t * 0.40) * 0.5 + 0.5;

    vec3 cDark, cMid, cLight, cHalo;
    getConstellationPalette(hitIdx, cDark, cMid, cLight, cHalo);

    vec3 col = mix(cDark, cMid, smoothstep(0.22, 0.78, swirl * 0.66 + ribbon * 0.42));
    col = mix(col, cLight, smoothstep(0.54, 0.88, w2 * 0.74 + ribbon * 0.34) * 0.90);

    vec3 keyL = normalize(vec3(-0.46 + uTilt.x * 0.25, 0.62 - uTilt.y * 0.25, 0.80));
    vec3 rimL = normalize(vec3(0.55, -0.45, 0.50));
    vec3 vd = vec3(0.0, 0.0, 1.0);

    float diff = clamp((dot(n, keyL) + 0.58) / 1.58, 0.0, 1.0);
    col = mix(col * 0.78, col * 1.12, smoothstep(0.0, 1.0, diff));

    float fresnel = pow(clamp(1.0 - z, 0.0, 1.0), 2.2);
    vec3 rimTint = mix(cHalo, vec3(1.0), 0.48);
    col = mix(col, rimTint, fresnel * (0.62 + hitProx * 0.16 + uHover * 0.10));

    col += cLight * max(dot(n, rimL), 0.0) * 0.14;
    float spec = pow(max(dot(n, normalize(keyL + vd)), 0.0), 34.0);
    float specSoft = pow(max(dot(n, normalize(keyL + vd)), 0.0), 10.0);
    col += vec3(1.0) * (spec * 0.42 + specSoft * 0.12);

    col += vec3(filmGrain(uv, floor(t * 8.0)) * uGrain);

    float sphereMask = 1.0 - smoothstep(-0.010, 0.012, hitEdge);
    vec3 finalCol = mix(bgHaloCol, col, sphereMask);
    float finalAlpha = clamp(mix(bgHaloAlpha, 1.0, sphereMask), 0.0, 1.0);

    return vec4(clamp(finalCol, 0.0, 1.0), finalAlpha);
  }

  // =========================================================================
  // MODE 3: KIVRIMLI 3D PRİZMA HALKASI & MERKEZ İNCİ (Lyra-7c)
  // =========================================================================
  float mapPrismRing(vec3 p, float t) {
    p.xz = rot2(t * 0.24 + uTilt.x * 0.34 + uOrbit.x * 0.95 + uScroll * 0.38) * p.xz;
    p.yz = rot2(0.46 + sin(t * 0.32) * 0.12 - uTilt.y * 0.28 + uOrbit.y * 0.65 - uScroll * 0.20) * p.yz;

    float theta = atan(p.z, p.x);
    vec2 q = vec2(length(p.xz) - 0.62, p.y);
    q = rot2(theta * 1.5 + t * 0.42) * q;

    vec2 aq = abs(q);
    float triPrism = max(aq.x * 0.866025 + q.y * 0.5, -q.y) - 0.145;
    float roundCore = length(max(aq - vec2(0.075, 0.075), 0.0)) - 0.095;
    float ring = mix(triPrism, roundCore, 0.52) + sin(theta * 3.0 - t * 0.65) * 0.014;

    float pearl = length(p - vec3(0.0, sin(t * 0.72) * 0.04, 0.0)) - (0.145 + sin(t * 0.9) * 0.008);
    return smin(ring, pearl, 0.06);
  }

  vec3 calcPrismRingNormal(vec3 p, float t) {
    vec2 e = vec2(0.009, -0.009);
    return normalize(
      e.xyy * mapPrismRing(p + e.xyy, t) +
      e.yyx * mapPrismRing(p + e.yyx, t) +
      e.yxy * mapPrismRing(p + e.yxy, t) +
      e.xxx * mapPrismRing(p + e.xxx, t)
    );
  }

  vec4 renderPrismRing(vec2 uv) {
    vec2 p = (uv - 0.5) * 2.0;
    p.x *= uAspect.x;
    float t = uTime;

    vec3 ro = vec3(0.0, 0.02, 3.05);
    vec3 rd = normalize(vec3(p, -2.25));

    float dist = 0.0;
    float minD = 10.0;
    bool hit = false;
    vec3 pos = ro;

    for (int i = 0; i < 30; i++) {
      pos = ro + rd * dist;
      float d = mapPrismRing(pos, t);
      minD = min(minD, d);
      if (d < 0.006) { hit = true; break; }
      dist += d * 0.78;
      if (dist > 5.0) break;
    }

    float frameFade = 1.0 - smoothstep(0.84, 1.05, length(p / vec2(max(uAspect.x, 1.0), 1.0)));

    if (!hit) {
      float aura = exp(-max(minD, 0.0) * 5.6) * 0.34 * frameFade;
      if (aura <= 0.002) discard;
      vec3 auraCol = mix(uColor1, uColor3, 0.5 + 0.5 * sin(p.x * 1.4 + p.y));
      return vec4(clamp(mix(auraCol, vec3(1.0), 0.25), 0.0, 1.0), aura);
    }

    vec3 n = calcPrismRingNormal(pos, t);
    vec3 vd = -rd;

    float f1 = fbm3(pos * 1.45 + vec3(uSeed, t * 0.14, -t * 0.10));
    float angleBand = sin(atan(pos.z, pos.x) * 2.0 + pos.y * 3.2 - t * 0.45) * 0.5 + 0.5;
    float ndv = clamp(dot(n, vd), 0.0, 1.0);

    vec3 col = mix(uColor0, uColor1, smoothstep(0.16, 0.82, f1 * 0.62 + angleBand * 0.46));
    col = mix(col, uColor2, smoothstep(0.38, 0.88, angleBand * 0.72 + (1.0 - ndv) * 0.36) * 0.84);
    col = mix(col, uColor3, smoothstep(0.45, 0.95, 1.0 - ndv) * 0.62);

    vec3 keyL = normalize(vec3(-0.44 + uTilt.x * 0.28, 0.68 - uTilt.y * 0.26, 0.82));
    vec3 rimL = normalize(vec3(0.58, -0.42, 0.52));

    float diff = clamp((dot(n, keyL) + 0.58) / 1.58, 0.0, 1.0);
    col = mix(col * 0.82, col * 1.12, diff);

    float fresnel = pow(1.0 - ndv, 2.15);
    col = mix(col, mix(uColor3, vec3(1.0), 0.56), fresnel * (0.74 + uHover * 0.14));
    col += uColor2 * max(dot(n, rimL), 0.0) * 0.16;

    float spec = pow(max(dot(n, normalize(keyL + vd)), 0.0), 38.0);
    float sheen = pow(max(dot(n, normalize(keyL + vd)), 0.0), 9.0);
    col += vec3(1.0) * (spec * (0.48 + uHover * 0.14) + sheen * 0.14);
    col += vec3(filmGrain(uv, floor(t * 9.0)) * uGrain);

    float alpha = mix(0.82, 1.0, smoothstep(0.0, 0.24, ndv)) * frameFade;
    return vec4(clamp(col, 0.0, 1.0), alpha);
  }

  // =========================================================================
  // MODE 4: JOURNAL ÜRETKEN 3D MESH & OPTİK KAPAK SİSTEMİ (6 ARKAİK STİL)
  // =========================================================================
  float sdTorusZ(vec3 p, vec2 t) {
    vec2 q = vec2(length(p.xy) - t.x, p.z);
    return length(q) - t.y;
  }

  float mapJournalSphere(vec3 p, float t, float s1, float s2) {
    p.xz = rot2(uTilt.x * 0.28 + t * 0.22) * p.xz;
    p.yz = rot2(uTilt.y * 0.22 + sin(t * 0.3) * 0.08) * p.yz;
    vec3 q = p - vec3((s1 - 0.5) * 0.24, (s2 - 0.5) * 0.16, 0.0);
    float d0 = length(q * vec3(0.92, 1.04, 1.0)) - 0.44;
    float d1 = length(p - vec3(-q.x * 0.9, -q.y * 0.8, 0.12)) - 0.26;
    return smin(d0, d1, 0.34);
  }

  vec3 calcJournalSphereNormal(vec3 p, float t, float s1, float s2) {
    vec2 e = vec2(0.014, -0.014);
    return normalize(
      e.xyy * mapJournalSphere(p + e.xyy, t, s1, s2) +
      e.yyx * mapJournalSphere(p + e.yyx, t, s1, s2) +
      e.yxy * mapJournalSphere(p + e.yxy, t, s1, s2) +
      e.xxx * mapJournalSphere(p + e.xxx, t, s1, s2)
    );
  }

  vec4 renderJournalCover(vec2 uv) {
    float s1 = fract(sin(uSeed * 12.9898 + 1.13) * 43758.5453);
    float s2 = fract(sin(uSeed * 78.2330 + 3.71) * 24634.6345);
    float s3 = fract(sin(uSeed * 39.4250 + 6.47) * 19532.4123);
    float s4 = fract(sin(uSeed * 91.1130 + 8.29) * 51234.8765);
    float arch = mod(floor(abs(uSeed - 0.6) / 1.42), 6.0);

    vec2 p = (uv - 0.5) * 2.0;
    p.x *= uAspect.x;
    float t = uTime;
    vec2 tiltP = p + uTilt * vec2(0.18, -0.15) + vec2(0.0, uScroll * 0.14);

    // Zengin tam-tuval (full-bleed) domain-warped mesh gradyan zemini
    float nA = fbm3(vec3(tiltP * 0.72 + vec2(s1 * 3.1, s2 * 2.7), t * 0.10 + uSeed * 0.4));
    float nB = fbm3(vec3(tiltP * 1.12 + vec2(nA * 0.85, s3 * 4.2), -t * 0.08 + 2.3));
    vec2 warp = tiltP + vec2(nA - 0.5, nB - 0.5) * 0.65;

    float g0 = smoothstep(-1.1, 1.0, warp.x * 0.62 + warp.y * 0.48);
    float g1 = smoothstep(-0.9, 1.0, length(warp - vec2((s2 - 0.5) * 0.9, (s1 - 0.5) * 0.7)));
    float g2 = smoothstep(0.18, 0.86, nB);

    vec3 lightPorcelain = mix(vec3(0.985, 0.988, 0.996), uColor0, 0.38);
    vec3 meshCol = mix(lightPorcelain, mix(uColor1, vec3(1.0), 0.24), g0 * 0.72);
    meshCol = mix(meshCol, mix(uColor2, vec3(1.0), 0.16), (1.0 - g1) * 0.58);
    meshCol = mix(meshCol, mix(uColor3, vec3(1.0), 0.22), g2 * 0.52);

    // Kenarlara dogru zarif aydınlık vinyet + mikro optik kontur çizgileri
    float vignette = smoothstep(0.35, 1.85, length(p / vec2(max(uAspect.x, 1.0), 1.0)));
    meshCol = mix(meshCol, vec3(0.975, 0.98, 0.992), vignette * 0.34);

    if (arch < 0.5) {
      // STİL 0: Liquid Silk Aurora & Chromatic Glass Lens
      vec2 sp = rot2(0.45) * warp;
      float ribbon = exp(-abs(sp.y - sin(sp.x * 2.2 + t * 0.28) * 0.28) * 2.4);
      meshCol = mix(meshCol, mix(uColor2, uColor3, 0.5 + 0.5 * sin(sp.x * 1.8)), ribbon * 0.32);

      vec3 ro = vec3(0.0, 0.0, 2.75);
      vec3 rd = normalize(vec3(p, -2.25));
      float dist = 0.0;
      float minD = 10.0;
      bool hit = false;
      vec3 pos = ro;
      for (int i = 0; i < 18; i++) {
        pos = ro + rd * dist;
        float d = mapJournalSphere(pos, t, s1, s2);
        minD = min(minD, d);
        if (d < 0.009) { hit = true; break; }
        dist += d * 0.88;
        if (dist > 4.2) break;
      }
      float aura = exp(-max(minD, 0.0) * 3.4) * 0.36;
      meshCol = mix(meshCol, mix(uColor2, vec3(1.0), 0.5), aura * 0.55);
      if (hit) {
        vec3 n = calcJournalSphereNormal(pos, t, s1, s2);
        vec3 vd = -rd;
        float ndv = clamp(dot(n, vd), 0.0, 1.0);
        float fresnel = pow(1.0 - ndv, 2.2);
        vec3 keyL = normalize(vec3(-0.45 + uTilt.x * 0.3, 0.65 - uTilt.y * 0.3, 0.82));
        float spec = pow(max(dot(n, normalize(keyL + vd)), 0.0), 34.0);
        vec3 glass = mix(meshCol * 0.96 + uColor1 * 0.14, mix(uColor2, uColor3, 0.55), 0.38);
        glass = mix(glass, mix(uColor3, vec3(1.0), 0.72), fresnel * 0.82);
        glass += vec3(1.0) * (spec * 0.58 + pow(max(dot(n, keyL), 0.0), 3.0) * 0.16);
        meshCol = mix(meshCol, glass, smoothstep(0.0, 0.18, ndv));
      }
    } else if (arch < 1.5) {
      // STİL 1: Folded Prismatic Light Ribbons
      vec2 rp = rot2(-0.52 + uTilt.x * 0.12) * (tiltP + vec2(0.0, nA * 0.24));
      float wave1 = sin(rp.y * 5.2 + sin(rp.x * 2.4 + t * 0.35) * 0.9);
      float wave2 = sin(rp.y * 8.6 - cos(rp.x * 3.1 - t * 0.26) * 0.7);
      float fold1 = smoothstep(-0.2, 0.9, wave1);
      float crest1 = pow(clamp(1.0 - abs(wave1), 0.0, 1.0), 5.0);
      float crest2 = pow(clamp(1.0 - abs(wave2), 0.0, 1.0), 6.0);
      meshCol = mix(meshCol, mix(uColor1, uColor2, 0.5 + 0.5 * sin(rp.x * 1.4)), fold1 * 0.42);
      meshCol += mix(uColor0, vec3(1.0), 0.45) * crest1 * 0.34;
      meshCol = mix(meshCol, mix(uColor3, vec3(1.0), 0.5), crest2 * 0.28);
      float bloom = exp(-length(tiltP - vec2(-0.28, 0.14)) * 1.65);
      meshCol += mix(uColor0, vec3(1.0), 0.35) * bloom * 0.24;
    } else if (arch < 2.5) {
      // STİL 2: Concentric Caustic Interference & Tilted Ring
      vec2 center = vec2(-0.18 + uTilt.x * 0.1, 0.06 - uTilt.y * 0.08);
      vec2 dp = p - center;
      float r = length(dp);
      float ripple = sin(r * 18.0 - t * 0.8 + nA * 2.2) * 0.5 + 0.5;
      float ringFade = exp(-r * 1.35);
      meshCol = mix(meshCol, mix(uColor2, vec3(1.0), 0.55), pow(ripple, 3.0) * ringFade * 0.36);

      vec3 ro = vec3(0.0, 0.0, 2.8);
      vec3 rd = normalize(vec3(p, -2.25));
      float dist = 0.0;
      float minD = 10.0;
      bool hit = false;
      vec3 pos = ro;
      for (int i = 0; i < 18; i++) {
        pos = ro + rd * dist;
        vec3 q = pos;
        q.xz = rot2(0.62 + uTilt.x * 0.3 + t * 0.18) * q.xz;
        q.yz = rot2(0.86 - uTilt.y * 0.24) * q.yz;
        float d = sdTorusZ(q, vec2(0.56, 0.105));
        minD = min(minD, d);
        if (d < 0.008) { hit = true; break; }
        dist += d * 0.88;
        if (dist > 4.2) break;
      }
      meshCol += mix(uColor2, uColor3, 0.5) * exp(-max(minD, 0.0) * 4.5) * 0.28;
      if (hit) {
        vec2 e = vec2(0.012, -0.012);
        vec3 q = pos;
        q.xz = rot2(0.62 + uTilt.x * 0.3 + t * 0.18) * q.xz;
        q.yz = rot2(0.86 - uTilt.y * 0.24) * q.yz;
        vec3 n = normalize(vec3(
          sdTorusZ(q + e.xyy, vec2(0.56, 0.105)) - sdTorusZ(q - e.xyy, vec2(0.56, 0.105)),
          sdTorusZ(q + e.yxy, vec2(0.56, 0.105)) - sdTorusZ(q - e.yxy, vec2(0.56, 0.105)),
          sdTorusZ(q + e.yyx, vec2(0.56, 0.105)) - sdTorusZ(q - e.yyx, vec2(0.56, 0.105))
        ));
        float ndv = clamp(abs(dot(n, -rd)), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 1.8);
        vec3 ringCol = mix(uColor1, uColor2, 0.5 + 0.5 * sin(pos.x * 3.0 + pos.y * 2.0));
        ringCol = mix(ringCol, vec3(1.0), fres * 0.65 + 0.18);
        meshCol = mix(meshCol, ringCol, 0.88);
      }
    } else if (arch < 3.5) {
      // STİL 3: Sculpted Liquid Glass Topography
      vec2 tp = rot2(0.32) * tiltP;
      float h = sin(tp.x * 3.8 + nA * 4.2 + t * 0.22) + cos(tp.y * 4.4 - nB * 3.6);
      float contour = smoothstep(0.86, 0.98, abs(sin(h * 3.14159)));
      float ridge = smoothstep(-0.3, 1.3, h);
      vec3 topoCol = mix(meshCol, mix(uColor1, uColor2, 0.55), ridge * 0.38);
      topoCol = mix(topoCol, vec3(1.0), contour * 0.42);
      float spec = pow(clamp(sin(h * 1.4 + 0.6), 0.0, 1.0), 6.0);
      meshCol = topoCol + mix(uColor3, vec3(1.0), 0.5) * spec * 0.24;
    } else if (arch < 4.5) {
      // STİL 4: Fluted Architectural Glass Columns
      float cols = 14.0;
      float cell = fract(uv.x * cols);
      float cellId = floor(uv.x * cols);
      float lens = (cell - 0.5) * 2.0;
      vec2 refrUv = vec2(clamp(uv.x + lens * 0.032 + uTilt.x * 0.02, 0.0, 1.0), uv.y);
      float rnA = fbm3(vec3((refrUv - 0.5) * 1.9 + vec2(s1 * 2.0, s2 * 2.0), t * 0.09));
      vec3 fluteCol = mix(uColor1, uColor2, smoothstep(0.15, 0.85, refrUv.y + (rnA - 0.5) * 0.45));
      fluteCol = mix(fluteCol, mix(uColor3, vec3(1.0), 0.35), smoothstep(0.2, 0.9, refrUv.x));
      float ribEdge = pow(abs(lens), 3.4);
      float ribCenter = pow(max(0.0, 1.0 - abs(lens)), 4.0);
      fluteCol = mix(fluteCol, vec3(1.0), ribCenter * 0.28 + ribEdge * 0.36);
      fluteCol *= 0.96 + 0.04 * sin(cellId * 1.7);
      meshCol = mix(meshCol, fluteCol, 0.68);
    } else {
      // STİL 5: Twin Sweeping Caustic Arcs & Luminous Pearl Core
      vec2 cp = tiltP;
      float arcA = exp(-abs(cp.y - (cp.x * cp.x * 0.42 - 0.22)) * 3.8);
      float arcB = exp(-abs(cp.y + (cp.x * cp.x * 0.36 - 0.18)) * 4.2);
      meshCol = mix(meshCol, mix(uColor1, uColor2, 0.5 + 0.5 * cp.x), arcA * 0.46);
      meshCol = mix(meshCol, mix(uColor2, uColor3, 0.5 - 0.5 * cp.x), arcB * 0.42);
      float coreDist = length(cp - vec2(0.0, 0.02));
      float halo = exp(-coreDist * 2.8);
      float pearl = 1.0 - smoothstep(0.22, 0.255, coreDist);
      vec3 pearlGrad = mix(uColor0, uColor3, smoothstep(-0.22, 0.22, cp.x - cp.y));
      pearlGrad += vec3(1.0) * pow(max(0.0, 1.0 - length(cp - vec2(-0.08, 0.09)) * 3.8), 2.5) * 0.62;
      meshCol += mix(uColor3, vec3(1.0), 0.45) * halo * 0.32;
      meshCol = mix(meshCol, clamp(pearlGrad, 0.0, 1.0), pearl * 0.92);
    }

    // Ince editoryal koordinat izgara aksani + film gren dokusu
    vec2 gridUv = abs(fract(uv * vec2(8.0, 5.0)) - 0.5);
    float fineGrid = step(0.492, max(gridUv.x, gridUv.y));
    meshCol = mix(meshCol, vec3(1.0), fineGrid * 0.14);
    meshCol += vec3(filmGrain(uv, floor(t * 7.0)) * uGrain * 0.85);

    return vec4(clamp(meshCol, 0.0, 1.0), 1.0);
  }

  void main() {
    if (uMode < 0.5) {
      gl_FragColor = renderCrown(vUv);
    } else if (uMode < 1.5) {
      gl_FragColor = renderEclipseHorizon(vUv);
    } else if (uMode < 2.5) {
      gl_FragColor = renderOrbitalConstellation(vUv);
    } else if (uMode < 3.5) {
      gl_FragColor = renderPrismRing(vUv);
    } else {
      gl_FragColor = renderJournalCover(vUv);
    }
  }
`;

function hashSeed(seed) {
  if (typeof seed === "number" && Number.isFinite(seed)) return seed;
  if (typeof seed === "string" && seed.length > 0) {
    let h = 2166136261;
    for (let i = 0; i < seed.length; i++) {
      h ^= seed.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 1000 + 1.0;
  }
  return 1.5;
}

function normalizeColors(colors) {
  const out = [];
  for (let i = 0; i < 4; i++) {
    const src = Array.isArray(colors) && Array.isArray(colors[i]) ? colors[i] : DEFAULT_COLORS[i];
    out.push([
      Math.max(0, Math.min(1, Number(src[0]) || 0)),
      Math.max(0, Math.min(1, Number(src[1]) || 0)),
      Math.max(0, Math.min(1, Number(src[2]) || 0))
    ]);
  }
  return out;
}

function resolveMode(opts) {
  if (typeof opts.mode === "number" && Number.isFinite(opts.mode)) {
    return opts.mode;
  }
  if (typeof opts.shape === "string" && opts.shape in SHAPE_MODE) {
    return SHAPE_MODE[opts.shape];
  }
  return 0;
}

export class OrbEngine {
  static MODES = SHAPE_MODE;

  constructor() {
    this.items = new Map();
    this.rafId = null;
    this.startTime = performance.now();
    this.motionQuery =
      typeof window !== "undefined" && typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    this.prefersReducedMotion = Boolean(this.motionQuery?.matches);
    this.glSupported = false;

    this.glCanvas = document.createElement("canvas");
    this.glCanvas.width = 720;
    this.glCanvas.height = 720;

    this.glCanvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.glSupported = false;
      this.stop();
    });

    this.glCanvas.addEventListener("webglcontextrestored", () => {
      this._initWebGL();
      this._renderVisibleStatic();
      if (!this.prefersReducedMotion) this.start();
    });

    if (this.motionQuery) {
      const onMotionChange = (e) => {
        this.prefersReducedMotion = e.matches;
        if (e.matches) {
          this.stop();
          this._renderVisibleStatic();
        } else {
          this.start();
        }
      };
      if (typeof this.motionQuery.addEventListener === "function") {
        this.motionQuery.addEventListener("change", onMotionChange);
      }
    }

    this._initWebGL();
    this._initObservers();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.stop();
      } else {
        this._renderVisibleStatic(true);
        this.start();
      }
    });
  }

  _initWebGL() {
    const offscreen = this.glCanvas;
    const gl = offscreen.getContext("webgl", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: false,
      preserveDrawingBuffer: true
    });
    if (!gl) return;

    const vs = this._compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = this._compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const loc = gl.getAttribLocation(program, "aPosition");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    gl.useProgram(program);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.enable(gl.SCISSOR_TEST);

    this.gl = gl;
    this.u = {
      uTime: gl.getUniformLocation(program, "uTime"),
      uSeed: gl.getUniformLocation(program, "uSeed"),
      uGrain: gl.getUniformLocation(program, "uGrain"),
      uMode: gl.getUniformLocation(program, "uMode"),
      uAspect: gl.getUniformLocation(program, "uAspect"),
      uTilt: gl.getUniformLocation(program, "uTilt"),
      uOrbit: gl.getUniformLocation(program, "uOrbit"),
      uScroll: gl.getUniformLocation(program, "uScroll"),
      uHover: gl.getUniformLocation(program, "uHover"),
      uColor0: gl.getUniformLocation(program, "uColor0"),
      uColor1: gl.getUniformLocation(program, "uColor1"),
      uColor2: gl.getUniformLocation(program, "uColor2"),
      uColor3: gl.getUniformLocation(program, "uColor3")
    };
    this.glSupported = true;
  }

  _compile(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      gl.deleteShader(s);
      return null;
    }
    return s;
  }

  _initObservers() {
    this.observer = new IntersectionObserver(
      (entries) => {
        let hasNewlyVisible = false;
        for (const e of entries) {
          const item = this.items.get(e.target);
          if (!item) continue;
          item.visible = e.isIntersecting;
          if (e.isIntersecting) {
            this._syncCanvasSize(item);
            hasNewlyVisible = true;
            if (!item.rendered || this.prefersReducedMotion || item.static) {
              this.renderSingle(item, (performance.now() - this.startTime) * 0.001);
            }
          }
        }
        if (hasNewlyVisible && !document.hidden) {
          this.start();
        }
      },
      { rootMargin: "160px" }
    );

    if (typeof ResizeObserver === "function") {
      this.resizeObserver = new ResizeObserver((entries) => {
        const elapsed = (performance.now() - this.startTime) * 0.001;
        for (const e of entries) {
          const item = this.items.get(e.target);
          if (!item) continue;
          const resized = this._syncCanvasSize(item);
          if (resized && item.visible && (this.prefersReducedMotion || item.static || !this.rafId)) {
            this.renderSingle(item, elapsed);
          }
        }
      });
    } else {
      this.resizeObserver = null;
    }
  }

  _syncCanvasSize(st) {
    if (!st.adaptiveDpr) return false;
    const rect = st.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;

    const rawDpr = window.devicePixelRatio || 1;
    const hwCap =
      typeof navigator !== "undefined" && navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4
        ? 1.25
        : 1.75;
    const modeCap = st.mode === 4 ? 1.35 : hwCap;
    const maxDpr = typeof st.maxDpr === "number" ? st.maxDpr : modeCap;
    const dpr = Math.max(1, Math.min(rawDpr, maxDpr));

    let targetW = Math.round(rect.width * dpr);
    let targetH = Math.round(rect.height * dpr);
    const maxDim = this.glCanvas.width;
    if (targetW > maxDim || targetH > maxDim) {
      const scale = Math.min(maxDim / targetW, maxDim / targetH);
      targetW = Math.max(1, Math.round(targetW * scale));
      targetH = Math.max(1, Math.round(targetH * scale));
    }

    if (
      Math.abs(st.canvas.width - targetW) > 1 ||
      Math.abs(st.canvas.height - targetH) > 1
    ) {
      st.canvas.width = targetW;
      st.canvas.height = targetH;
      return true;
    }
    return false;
  }

  _renderVisibleStatic(onlyUnrendered = false) {
    const elapsed = (performance.now() - this.startTime) * 0.001;
    for (const st of this.items.values()) {
      if (!st.visible) continue;
      if (onlyUnrendered && st.rendered) continue;
      this.renderSingle(st, elapsed);
    }
  }

  /**
   * Bir `<canvas>` öğesini WebGL motoruna kaydeder.
   * Aynı `<canvas>` yeniden kaydedilirse önceki kayıt otomatik temizlenir.
   *
   * @param {HTMLCanvasElement} canvas
   * @param {OrbRegisterOptions} [opts]
   * @returns {OrbRegistration | null}
   */
  register(canvas, opts = {}) {
    if (!canvas) return null;
    if (this.items.has(canvas)) {
      this.unregister(canvas);
    }

    const ctx = canvas.getContext("2d");
    const mode = resolveMode(opts);
    const isCover = mode === SHAPE_MODE["journal-cover"];
    const hasExplicitDims = canvas.hasAttribute("width") && canvas.hasAttribute("height");
    const adaptiveDpr = opts.adaptiveDpr ?? (isCover || !hasExplicitDims);

    const rect = canvas.getBoundingClientRect();
    const inView =
      rect.width > 0 &&
      rect.height > 0 &&
      rect.bottom >= -160 &&
      rect.top <= window.innerHeight + 160;

    const st = {
      canvas,
      ctx,
      mode,
      colors: normalizeColors(opts.colors),
      seed: hashSeed(opts.seed),
      grain: typeof opts.grain === "number" ? opts.grain : isCover ? 0.014 : 0.016,
      speed: typeof opts.speed === "number" ? opts.speed : isCover ? 0.24 : 0.34,
      fps: typeof opts.fps === "number" ? opts.fps : isCover ? 24 : 60,
      adaptiveDpr,
      maxDpr: typeof opts.maxDpr === "number" ? opts.maxDpr : undefined,
      static: Boolean(opts.static),
      tiltX: 0,
      tiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      orbitX: 0,
      orbitY: 0,
      velX: 0,
      velY: 0,
      scrollOffset: this._computeScrollOffset(rect),
      targetScroll: this._computeScrollOffset(rect),
      hover: 0,
      targetHover: 0,
      dragging: false,
      visible: inView,
      rendered: false,
      lastRenderTime: 0
    };

    if (adaptiveDpr) {
      if (rect.width > 0 && rect.height > 0) {
        this._syncCanvasSize(st);
      } else if (isCover && canvas.width === 300 && canvas.height === 150) {
        canvas.width = 640;
        canvas.height = 400;
      }
    }

    if (opts.interactive !== false) {
      const targetEl = opts.hoverTarget || canvas;
      const canDragOrbit = mode < 4;
      let dragStartX = 0;
      let dragStartY = 0;
      let dragLastX = 0;
      let dragLastY = 0;
      let dragMoved = false;
      let dragPointerId = null;

      const onEnter = () => {
        st.targetHover = 1;
      };

      const onMove = (e) => {
        const r = targetEl.getBoundingClientRect();
        st.targetTiltX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1));
        st.targetTiltY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1));
        st.targetHover = 1;
      };

      const onWindowDragMove = (e) => {
        if (!st.dragging || e.pointerId !== dragPointerId) return;
        const dx = e.clientX - dragLastX;
        const dy = e.clientY - dragLastY;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        if (!dragMoved && Math.hypot(e.clientX - dragStartX, e.clientY - dragStartY) > 6) {
          dragMoved = true;
          targetEl.dataset.orbDragged = "1";
          targetEl.classList.add("is-dragging");
        }
        if (dragMoved && !this.prefersReducedMotion) {
          st.orbitX += dx * 0.0085;
          st.orbitY = Math.max(-0.8, Math.min(0.8, st.orbitY + dy * 0.006));
          st.velX = dx * 0.0045;
          st.velY = dy * 0.003;
        }
      };

      const onWindowDragEnd = (e) => {
        if (!st.dragging || e.pointerId !== dragPointerId) return;
        st.dragging = false;
        dragPointerId = null;
        targetEl.classList.remove("is-dragging");
        window.removeEventListener("pointermove", onWindowDragMove);
        window.removeEventListener("pointerup", onWindowDragEnd);
        window.removeEventListener("pointercancel", onWindowDragEnd);
        if (dragMoved) {
          setTimeout(() => {
            delete targetEl.dataset.orbDragged;
          }, 80);
        }
      };

      const onDown = (e) => {
        if (!canDragOrbit || this.prefersReducedMotion) return;
        if (e.pointerType === "mouse" && e.button !== 0) return;
        dragPointerId = e.pointerId;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        dragLastX = e.clientX;
        dragLastY = e.clientY;
        dragMoved = false;
        st.dragging = true;
        delete targetEl.dataset.orbDragged;
        window.addEventListener("pointermove", onWindowDragMove, { passive: true });
        window.addEventListener("pointerup", onWindowDragEnd, { passive: true });
        window.addEventListener("pointercancel", onWindowDragEnd, { passive: true });
      };

      const onReset = () => {
        st.targetTiltX = 0;
        st.targetTiltY = 0;
        st.targetHover = 0;
      };

      targetEl.addEventListener("pointerenter", onEnter, { passive: true });
      targetEl.addEventListener("pointermove", onMove, { passive: true });
      targetEl.addEventListener("pointerleave", onReset, { passive: true });
      targetEl.addEventListener("pointercancel", onReset, { passive: true });
      if (canDragOrbit) {
        targetEl.addEventListener("pointerdown", onDown, { passive: true });
      }
      st._clean = () => {
        targetEl.removeEventListener("pointerenter", onEnter);
        targetEl.removeEventListener("pointermove", onMove);
        targetEl.removeEventListener("pointerleave", onReset);
        targetEl.removeEventListener("pointercancel", onReset);
        if (canDragOrbit) {
          targetEl.removeEventListener("pointerdown", onDown);
        }
        window.removeEventListener("pointermove", onWindowDragMove);
        window.removeEventListener("pointerup", onWindowDragEnd);
        window.removeEventListener("pointercancel", onWindowDragEnd);
        targetEl.classList.remove("is-dragging");
        delete targetEl.dataset.orbDragged;
      };
    }

    this.items.set(canvas, st);
    this.observer.observe(canvas);
    this.resizeObserver?.observe(canvas);

    if (inView) {
      this.renderSingle(st, (performance.now() - this.startTime) * 0.001);
      if (!st.static) this.start();
    } else {
      const renderIdle = () => {
        if (this.items.get(canvas) === st && !st.visible && !st.rendered) {
          this._syncCanvasSize(st);
          this.renderSingle(st, (performance.now() - this.startTime) * 0.001);
        }
      };
      if (typeof requestIdleCallback === "function") {
        requestIdleCallback(renderIdle, { timeout: 600 });
      } else {
        setTimeout(renderIdle, 180);
      }
    }

    return st;
  }

  /**
   * Bir `<canvas>` kaydını temizler; observer ve işaretçi dinleyicilerini kaldırır.
   * SPA rota değişimlerinde eski görünümden kalan sahneler için çağrılır.
   *
   * @param {HTMLCanvasElement} canvas
   * @returns {boolean}
   */
  unregister(canvas) {
    const st = this.items.get(canvas);
    if (!st) return false;

    this.observer.unobserve(canvas);
    this.resizeObserver?.unobserve(canvas);
    st._clean?.();
    this.items.delete(canvas);

    let anyActive = false;
    for (const item of this.items.values()) {
      if (item.visible && !item.static) {
        anyActive = true;
        break;
      }
    }
    if (!anyActive) {
      this.stop();
    }

    return true;
  }

  _computeScrollOffset(rect) {
    if (typeof window === "undefined" || !rect || rect.height === 0) return 0;
    const vh = Math.max(window.innerHeight || 800, 1);
    const norm = (rect.top + rect.height * 0.5 - vh * 0.5) / (vh * 0.75);
    return Math.max(-1, Math.min(1, norm));
  }

  /**
   * Kayıtlı ve görünür sahneler için viewport scroll derinliğini günceller.
   */
  updateScrollProgress() {
    if (this.prefersReducedMotion) return;
    for (const st of this.items.values()) {
      if (!st.visible || st.static) continue;
      st.targetScroll = this._computeScrollOffset(st.canvas.getBoundingClientRect());
    }
  }

  start() {
    if (this.rafId !== null || this.prefersReducedMotion || document.hidden) return;

    const loop = (now) => {
      const elapsed = (now - this.startTime) * 0.001;
      let anyActive = false;

      for (const st of this.items.values()) {
        if (!st.canvas.isConnected) {
          this.unregister(st.canvas);
          continue;
        }
        if (!st.visible || st.static) continue;
        anyActive = true;

        const tiltDelta = Math.abs(st.targetTiltX - st.tiltX) + Math.abs(st.targetTiltY - st.tiltY);
        st.tiltX += (st.targetTiltX - st.tiltX) * 0.08;
        st.tiltY += (st.targetTiltY - st.tiltY) * 0.08;
        st.hover += (st.targetHover - st.hover) * 0.1;
        st.scrollOffset += (st.targetScroll - st.scrollOffset) * 0.08;

        if (!st.dragging) {
          st.orbitX += st.velX;
          st.orbitY = Math.max(-0.8, Math.min(0.8, st.orbitY + st.velY));
          st.velX *= 0.93;
          st.velY *= 0.90;
          st.orbitY *= 0.992;
        }

        const motionActive =
          tiltDelta > 0.01 ||
          Math.abs(st.velX) + Math.abs(st.velY) > 0.0008 ||
          Math.abs(st.targetHover - st.hover) > 0.01;
        const effectiveFps = motionActive && st.fps < 36 ? 36 : st.fps;
        if (effectiveFps > 0 && effectiveFps < 58 && st.rendered) {
          const minInterval = 1000 / effectiveFps;
          if (now - st.lastRenderTime < minInterval) {
            continue;
          }
        }

        st.lastRenderTime = now;
        this.renderSingle(st, elapsed);
      }

      if (!anyActive) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(loop);
    };

    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  renderSingle(st, elapsed) {
    const { canvas, ctx } = st;
    if (!ctx || canvas.width === 0 || canvas.height === 0) return;
    st.rendered = true;
    st.lastRenderTime = performance.now();

    if (this.glSupported && this.gl && !this.gl.isContextLost()) {
      const gl = this.gl;
      const glW = this.glCanvas.width;
      const glH = this.glCanvas.height;
      const scale = Math.min(1, glW / canvas.width, glH / canvas.height);
      const w = Math.max(1, Math.round(canvas.width * scale));
      const h = Math.max(1, Math.round(canvas.height * scale));

      gl.viewport(0, 0, w, h);
      gl.scissor(0, 0, w, h);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.uniform1f(this.u.uTime, elapsed * st.speed);
      gl.uniform1f(this.u.uSeed, st.seed);
      gl.uniform1f(this.u.uGrain, st.grain);
      gl.uniform1f(this.u.uMode, st.mode);
      gl.uniform2f(this.u.uAspect, w / Math.max(h, 1), 1.0);
      gl.uniform2f(this.u.uTilt, st.tiltX, st.tiltY);
      gl.uniform2f(this.u.uOrbit, st.orbitX, st.orbitY);
      gl.uniform1f(this.u.uScroll, st.scrollOffset);
      gl.uniform1f(this.u.uHover, st.hover);
      gl.uniform3fv(this.u.uColor0, st.colors[0]);
      gl.uniform3fv(this.u.uColor1, st.colors[1]);
      gl.uniform3fv(this.u.uColor2, st.colors[2]);
      gl.uniform3fv(this.u.uColor3, st.colors[3]);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(
        this.glCanvas,
        0,
        this.glCanvas.height - h,
        w,
        h,
        0,
        0,
        canvas.width,
        canvas.height
      );
    } else {
      const w = canvas.width;
      const h = canvas.height;
      const rgba = (c, a) =>
        `rgba(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)},${a})`;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(
        w * 0.42,
        h * 0.36,
        w * 0.04,
        w * 0.5,
        h * 0.5,
        Math.max(w, h) * 0.48
      );
      grad.addColorStop(0, rgba(st.colors[0], 0.9));
      grad.addColorStop(0.5, rgba(st.colors[1], 0.65));
      grad.addColorStop(0.85, rgba(st.colors[2], 0.25));
      grad.addColorStop(1, rgba(st.colors[3], 0.0));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
