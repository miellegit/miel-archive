/**
 * MIEL — Yüksek Hassasiyetli Gerçek Zamanlı 3D WebGL Heykel Motoru
 *
 * Tek paylaşımlı WebGL context üzerinden 3 tamamen özgün 3D heykel çizer:
 *  mode 0: Kompakt, sade üst kenar 3D porselen-safir kemeri (Kepler-442b)
 *  mode 1: Yarı keskin / yarı sis grenli 3D güneş tutulması ufku (Aurelia IX)
 *  mode 2: 8 mermer dokulu, prizmatik haleli 3D yörünge takımyıldızı (Nyx-901)
 */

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
  // MODE 0: KOMPAKT, SADE ÜST KENAR 3D PORSELEN-SAFİR KEMERİ
  // =========================================================================
  float mapSimpleCrown(vec3 p, float t) {
    p.xz = rot2(uTilt.x * 0.22) * p.xz;
    p.yz = rot2(uTilt.y * 0.16) * p.yz;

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

    vec3 kl = normalize(vec3(-0.35 + uTilt.x * 0.22, 0.65 - uTilt.y * 0.22, 0.85));
    col = mix(col * 0.90, col * 1.06, clamp((dot(n, kl) + 0.55) / 1.55, 0.0, 1.0));
    float fresnel = pow(clamp(1.0 - dot(n, vd), 0.0, 1.0), 2.1);
    col = mix(col, vec3(1.0), fresnel * 0.68);
    col += vec3(1.0) * pow(max(dot(n, normalize(kl + vd)), 0.0), 24.0) * 0.24;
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

    float rot = sin(t * 0.42) * 0.10 + uTilt.x * 0.22;
    vec2 pr = rot2(rot) * (p - uTilt * 0.045);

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

    float outerHalo = exp(-r * 2.15) * 0.52;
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
  // Eşmerkezli yörünge düzeni, yumuşak prizmatik hale ve sıvı mermer 3D küreler
  // =========================================================================
  void getConstellationPalette(int idx, out vec3 cDark, out vec3 cMid, out vec3 cLight, out vec3 cHalo) {
    if (idx == 0) {
      // Buzul Safir & Bulut Beyazı
      cDark  = vec3(0.11, 0.36, 0.88);
      cMid   = vec3(0.36, 0.67, 1.00);
      cLight = vec3(0.95, 0.98, 1.00);
      cHalo  = vec3(0.45, 0.74, 1.00);
    } else if (idx == 1) {
      // Solar Mercan & Erimiş Kehribar
      cDark  = vec3(0.84, 0.20, 0.08);
      cMid   = vec3(1.00, 0.42, 0.14);
      cLight = vec3(1.00, 0.84, 0.62);
      cHalo  = vec3(1.00, 0.48, 0.24);
    } else if (idx == 2) {
      // Lavanta Alacakaranlık & Şeftali Altın
      cDark  = vec3(0.50, 0.46, 0.78);
      cMid   = vec3(1.00, 0.62, 0.26);
      cLight = vec3(0.92, 0.90, 1.00);
      cHalo  = vec3(0.82, 0.64, 0.94);
    } else if (idx == 3) {
      // Mandalina İnci & Sıcak Kalsit
      cDark  = vec3(0.88, 0.28, 0.09);
      cMid   = vec3(1.00, 0.52, 0.18);
      cLight = vec3(1.00, 0.92, 0.82);
      cHalo  = vec3(1.00, 0.58, 0.30);
    } else if (idx == 4) {
      // Derin Kobalt & Şeftali Kıvılcım
      cDark  = vec3(0.09, 0.24, 0.74);
      cMid   = vec3(0.22, 0.52, 0.98);
      cLight = vec3(1.00, 0.67, 0.54);
      cHalo  = vec3(0.34, 0.58, 1.00);
    } else if (idx == 5) {
      // Orkide Gül & İnci Şampanya
      cDark  = vec3(0.50, 0.26, 0.72);
      cMid   = vec3(0.92, 0.44, 0.74);
      cLight = vec3(1.00, 0.85, 0.86);
      cHalo  = vec3(0.92, 0.52, 0.82);
    } else if (idx == 6) {
      // Kadife Gece-Çivit & Nane Prizma
      cDark  = vec3(0.06, 0.11, 0.30);
      cMid   = vec3(0.18, 0.30, 0.84);
      cLight = vec3(0.54, 0.95, 0.86);
      cHalo  = vec3(0.36, 0.44, 0.96);
    } else {
      // Biyolüminesans Yeşim & Deniz Köpüğü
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

    // Tüm küreler için tek geçişte yörünge konumu ve yumuşak prizmatik dış hale
    float orbitR = 0.685;
    float baseOrbR = 0.162;
    float orbitSpin = t * 0.14 + uTilt.x * 0.08;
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

      // Saf beyaza yumuşak dağılan prizmatik hale
      float h = exp(-max(d, 0.0) * 12.5) * (0.34 + prox * 0.18);
      haloAccum += cH * h;
      haloWeight += h;

      // Yumuşak kenar anti-aliasing için hafif dış eşik (0.014)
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

    // 3D Analitik Küre Yüzeyi & Sıvı Mermer Shader
    vec2 u = hitLocal / hitR;
    float r2 = dot(u, u);
    float z = sqrt(max(0.0, 1.0 - min(r2, 1.0)));
    vec3 n = normalize(vec3(u, z));

    float fi = float(hitIdx);
    vec3 sp = n;
    sp.xz = rot2(t * (0.28 + 0.04 * mod(fi, 3.0)) + fi * 1.37 + uTilt.x * 0.35) * sp.xz;
    sp.yz = rot2(sin(t * 0.24 + fi) * 0.32 - uTilt.y * 0.35) * sp.yz;

    // İki katmanlı pürüzsüz sıvı mermer ve ipek kırılım girdabı
    vec3 seedOff = vec3(fi * 3.17 + uSeed, fi * 1.93, -t * 0.14);
    float w1 = fbm3(sp * 1.18 + seedOff);
    float w2 = fbm3(sp * 1.38 + vec3(w1 * 1.55, -w1 * 1.25, t * 0.16 + fi * 2.1));
    float swirl = fbm3(sp * 1.48 + vec3(w2 * 1.45, w1 * 1.15, fi * 0.91));

    // İpeksi iç kırılım şeridi
    float ribbon = sin((sp.x * 2.1 + sp.y * 1.5) + w2 * 3.6 - t * 0.40) * 0.5 + 0.5;

    vec3 cDark, cMid, cLight, cHalo;
    getConstellationPalette(hitIdx, cDark, cMid, cLight, cHalo);

    vec3 col = mix(cDark, cMid, smoothstep(0.22, 0.78, swirl * 0.66 + ribbon * 0.42));
    col = mix(col, cLight, smoothstep(0.54, 0.88, w2 * 0.74 + ribbon * 0.34) * 0.90);

    // 3D Stüdyo Aydınlatması: kadife hacim + optik cam Fresnel + parlak specular
    vec3 keyL = normalize(vec3(-0.46 + uTilt.x * 0.25, 0.62 - uTilt.y * 0.25, 0.80));
    vec3 rimL = normalize(vec3(0.55, -0.45, 0.50));
    vec3 vd = vec3(0.0, 0.0, 1.0);

    float diff = clamp((dot(n, keyL) + 0.58) / 1.58, 0.0, 1.0);
    col = mix(col * 0.78, col * 1.12, smoothstep(0.0, 1.0, diff));

    // Prizmatik kenar ışıması
    float fresnel = pow(clamp(1.0 - z, 0.0, 1.0), 2.2);
    vec3 rimTint = mix(cHalo, vec3(1.0), 0.48);
    col = mix(col, rimTint, fresnel * (0.62 + hitProx * 0.16));

    // Alt-sağ yumuşak dolgu yansıması + keskin stüdyo cam parlaması
    col += cLight * max(dot(n, rimL), 0.0) * 0.14;
    float spec = pow(max(dot(n, normalize(keyL + vd)), 0.0), 34.0);
    float specSoft = pow(max(dot(n, normalize(keyL + vd)), 0.0), 10.0);
    col += vec3(1.0) * (spec * 0.42 + specSoft * 0.12);

    // İnce analog mikro-gren
    col += vec3(filmGrain(uv, floor(t * 8.0)) * uGrain);

    // Küre ile dış prizmatik hale arasında pürüzsüz geçiş (anti-aliased ve kadife kenar)
    float sphereMask = 1.0 - smoothstep(-0.010, 0.012, hitEdge);
    vec3 finalCol = mix(bgHaloCol, col, sphereMask);
    float finalAlpha = clamp(mix(bgHaloAlpha, 1.0, sphereMask), 0.0, 1.0);

    return vec4(clamp(finalCol, 0.0, 1.0), finalAlpha);
  }

  void main() {
    if (uMode < 0.5) {
      gl_FragColor = renderCrown(vUv);
    } else if (uMode < 1.5) {
      gl_FragColor = renderEclipseHorizon(vUv);
    } else {
      gl_FragColor = renderOrbitalConstellation(vUv);
    }
  }
`;

export class OrbEngine {
  constructor() {
    this.items = new Map();
    this.rafId = null;
    this.startTime = performance.now();
    this.prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      this._renderAllStatic();
      this.start();
    });

    this._initWebGL();
    this._initObserver();

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) this.stop();
      else this.start();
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

  _initObserver() {
    this.observer = new IntersectionObserver(
      (entries) => {
        let hasNewlyVisible = false;
        for (const e of entries) {
          const item = this.items.get(e.target);
          if (!item) continue;
          item.visible = e.isIntersecting;
          if (e.isIntersecting) {
            hasNewlyVisible = true;
            if (this.prefersReducedMotion && !item.rendered) {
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
  }

  _renderAllStatic() {
    const elapsed = (performance.now() - this.startTime) * 0.001;
    for (const st of this.items.values()) {
      this.renderSingle(st, elapsed);
    }
  }

  register(canvas, opts) {
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    const rect = canvas.getBoundingClientRect();
    const inView = rect.bottom >= -160 && rect.top <= window.innerHeight + 160;
    const st = {
      canvas,
      ctx,
      mode: opts.mode ?? 0,
      colors: opts.colors.map((c) => [...c]),
      seed: opts.seed ?? 1.5,
      grain: opts.grain ?? 0.016,
      speed: opts.speed ?? 0.34,
      tiltX: 0,
      tiltY: 0,
      targetTiltX: 0,
      targetTiltY: 0,
      visible: inView,
      rendered: false
    };

    if (opts.interactive !== false) {
      const targetEl = opts.hoverTarget || canvas;
      const onMove = (e) => {
        const r = targetEl.getBoundingClientRect();
        st.targetTiltX = Math.max(-1, Math.min(1, ((e.clientX - r.left) / Math.max(r.width, 1)) * 2 - 1));
        st.targetTiltY = Math.max(-1, Math.min(1, ((e.clientY - r.top) / Math.max(r.height, 1)) * 2 - 1));
      };
      const onReset = () => {
        st.targetTiltX = 0;
        st.targetTiltY = 0;
      };
      targetEl.addEventListener("pointermove", onMove, { passive: true });
      targetEl.addEventListener("pointerleave", onReset, { passive: true });
      targetEl.addEventListener("pointercancel", onReset, { passive: true });
      st._clean = () => {
        targetEl.removeEventListener("pointermove", onMove);
        targetEl.removeEventListener("pointerleave", onReset);
        targetEl.removeEventListener("pointercancel", onReset);
      };
    }

    this.items.set(canvas, st);
    this.observer.observe(canvas);
    if (inView) {
      this.renderSingle(st, (performance.now() - this.startTime) * 0.001);
      this.start();
    } else {
      const renderIdle = () => {
        if (!st.visible) {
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

  start() {
    if (this.rafId !== null || this.prefersReducedMotion || document.hidden) return;
    const loop = (now) => {
      const elapsed = (now - this.startTime) * 0.001;
      let anyVisible = false;
      for (const st of this.items.values()) {
        if (!st.visible) continue;
        anyVisible = true;
        st.tiltX += (st.targetTiltX - st.tiltX) * 0.07;
        st.tiltY += (st.targetTiltY - st.tiltY) * 0.07;
        this.renderSingle(st, elapsed);
      }
      if (!anyVisible) {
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

    if (this.glSupported && this.gl && !this.gl.isContextLost()) {
      const gl = this.gl;
      const w = Math.min(this.glCanvas.width, canvas.width);
      const h = Math.min(this.glCanvas.height, canvas.height);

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
      const rgb = (c) => `rgb(${Math.round(c[0] * 255)},${Math.round(c[1] * 255)},${Math.round(c[2] * 255)})`;
      ctx.clearRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.4, h * 0.35, w * 0.05, w * 0.5, h * 0.5, Math.max(w, h) * 0.5);
      grad.addColorStop(0, rgb(st.colors[0]));
      grad.addColorStop(0.5, rgb(st.colors[1]));
      grad.addColorStop(1, rgb(st.colors[2]));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
  }
}
