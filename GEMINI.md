# Miel — Otonom Geliştirme Anayasası (`GEMINI.md`)

Bu depo **Miel** projesidir: saf beyaz (`#FFFFFF`) tuval üzerinde çalışan, sıfır harici çalışma zamanı bağımlılığına sahip gerçek zamanlı **3D WebGL ışık ve gezegen heykel galerisi**. Cloudflare Workers Static Assets + Edge Firewall (`miel-archive`) üzerinde yayınlanır.

---

## 1. Dokunulmaz Tasarım ve Mimari Kurallar

Her otonom geliştirme turunda aşağıdaki kurallar **istisnasız** korunmalıdır:

1. **Saf Beyaz Tuval (`#FFFFFF`):** `body` ve ana sayfa arka planı her zaman `#FFFFFF` (`rgb(255, 255, 255)`) kalmalıdır. Koyu tema, arka plan gradyan oluşturucu, ana sayfada kutulu kart ızgarası (boxed card grid) veya sayfa altı arşiv ızgarası **ekleme**.
2. **Konumlu Üst Gezinti (`.top-nav-bar`):** `.top-nav-bar` her zaman `position: absolute` kalmalıdır. Asla `fixed` veya `sticky` yapma.
3. **Minimal Alt Bilgi (Footer):** Alt bilgi tek satırlı ve minimal kalmalı, yalnızca **GitHub** ve **E-posta** bağlantılarını içermelidir. **Instagram** veya başka sosyal ağ bağlantıları **kesinlikle ekleme**.
4. **Sıfır Harici Çalışma Zamanı Bağımlılığı:** Three.js, GSAP, Tailwind veya harici CDN kütüphanesi **ekleme** (mevcut Google Fonts bağlantıları hariç). Tüm 3D heykeller `public/src/js/orbEngine.js` içinde saf prosedürel WebGL (GLSL fragment/SDF) shader'ları ile çizilir.
5. **Mevcut 3 Eseri Koru:** `mode 0` (**Kepler-442b**), `mode 1` (**Aurelia IX**) ve `mode 2` (**Nyx-901**) formlarını bozma veya silme. Yeni 3D tasarımları temiz biçimde sıradaki modlar (`mode 3`, `mode 4`, ...) olarak ekle.
6. **Dil, Erişilebilirlik ve Mobil Kusursuzluğu:** Tüm görünen metinler rafine, editoryal **Türkçe** olmalıdır. `prefers-reduced-motion`, `forced-colors`, klavye gezintisi, WCAG dokunma alanları (`>= 42px`), `390px` mobilde sıfır yatay taşma (`scrollWidth <= 390`) ve tüm dosyalarda **LF (`\n`)** satır sonları korunmalıdır.

---

## 2. Yeni 3D Heykel / Tasarım Ekleme Haritası

Yeni bir 3D WebGL eseri eklerken ilgili 5 dosyayı tutarlı biçimde güncelle:

1. `public/src/js/orbEngine.js`
   - `FRAGMENT_SHADER` içine yeni 3D raymarching / SDF / prosedürel ışık fonksiyonunu ekle ve `main()` içindeki `uMode` dallanmasına bağla.
   - `SHAPE_MODE` (veya şekil → mod eşlemesi) içine yeni şekil adını (`mode 3`, `mode 4`, ...) ekle.
2. `public/src/config.js`
   - `SCULPTURES` dizisinin sonuna yeni nesneyi ekle (`id`, `index`, `name`, `subtitle`, `shortCoords`, `footnote`, `category`, `coords`, `accentColor`, `accentRgb`, `accentGradient`, `glowTint`, `shape`, `colors`, `grain`, `speed`, `title`, `date`, `specs`, `quote`, `body`).
3. `public/index.html`
   - `.index-nav` içine yeni `.index-link` öğesini (`data-section-link="<id>"`) ekle.
   - Edisyon ve `side-rail-index` toplam sayacını güncelle.
   - Yeni semantik `<section>` bloğunu (tıklanabilir sahne `[data-open-note="<id>"]`, `<canvas>`, `"İncele ↗"` ipucu kapsülü, dipnot ve `.sr-only` `<h2>`) diğer bölümlerle aynı editoryal ritimde ekle.
4. `public/src/styles/main.css`
   - `body[data-active-section="<id>"]` için `--accent`, `--accent-rgb` değişkenlerini ve gerekiyorsa sahne/bölüm yüksekliği ile mobil responsive stillerini ekle.
5. `public/src/js/app.js`
   - Yeni `<canvas>` öğesini `engine.register(...)` ile motora kaydet; scroll takibi, paralaks, dipnot ve modal geçişlerinin yeni eseri kapsadığından emin ol.

---

## 3. Korunan Dosyalar (ASLA DÜZENLEME)

Otonom agent aşağıdaki altyapı ve güvenlik dosyalarına **dokunmamalıdır** (değiştirilse bile CI adımı bunları geri alır):

- `.github/`
- `scripts/verify-site.mjs`
- `scripts/qa-browser.mjs`
- `worker/index.js`
- `public/_headers`
- `wrangler.jsonc`

---

## 4. Tek Görev Disiplini

Her otonom çalışma turunda yalnızca **tek bir görev** yap:

1. Eğer kullanıcı tarafından özel bir görev (`CUSTOM_TASK`) verilmemişse `AUTONOMOUS_ROADMAP.md` dosyasındaki ilk işaretlenmemiş `[ ]` maddeyi seç.
2. Tasarımı temiz ve minimalist biçimde uygula; satır sonlarını LF (`\n`) olarak koru.
3. Yerelde `npm run verify` çalıştırıp sıfır hatayla geçtiğini doğrula.
4. Tamamlanan maddeyi `AUTONOMOUS_ROADMAP.md` içinde `[x]` olarak işaretle ve en alttaki **Çalışma Günlüğü** tablosuna yeni bir satır ekle.
