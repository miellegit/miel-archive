# Miel — Otonom Geliştirme Anayasası (`GEMINI.md`)

Bu depo **Miel** projesidir: saf beyaz (`#FFFFFF`) tuval üzerinde çalışan, sıfır harici çalışma zamanı bağımlılığına sahip gerçek zamanlı **3D WebGL ışık/gezegen heykel galerisi** ve **Ege Yazgaç**'ın kişisel teknik tasarım günlüğü (**Journal**). Cloudflare Workers Static Assets + Edge Firewall (`miel-archive`) üzerinde yayınlanır. Canlı adres: `https://miel-archive.egeyazgac2006.workers.dev`.

---

## 1. Korunan Kimlik ve Temel İlkeler

Her geliştirme turunda aşağıdaki kimlik öğeleri **istisnasız** korunmalıdır:

1. **Saf Beyaz Tuval (`#FFFFFF`):** `body` arka planı tüm rotalarda (`/` , `/blog`, `/blog/<slug>`, 404 görünümü) `#FFFFFF` (`rgb(255, 255, 255)`) kalmalı ve `<meta name="theme-color" content="#FFFFFF">` korunmalıdır.
2. **Miel Markası ve Yazarlık:** Marka adı **Miel**, site sahibi ve Journal yazarı **Ege Yazgaç**'tır. Tüm görünen arayüz metinleri rafine, editoryal **Türkçe** olmalıdır (Journal yazı gövdesinde güncel İngilizce teknik terimler doğal akışla kullanılabilir).
3. **Mevcut 3D WebGL Heykeller:** `mode 0` (**Kepler-442b**), `mode 1` (**Aurelia IX**), `mode 2` (**Nyx-901**) ve `mode 3` (**Lyra-7c**) formları silinmez ve bozulmaz (görsel/performans iyileştirmesi yapılabilir). `mode 4` (`"journal-cover"`) üretken Journal kapaklarına ayrılmıştır. Yeni heykeller `mode 5`, `mode 6`, ... olarak eklenir.
4. **Gerçek Bağlantılar ve Sosyal Kuralı:** Sosyal hesap uydurulmaz; **Instagram** veya sahte sosyal ağ bağlantıları kesinlikle eklenmez. Gerçek iletişim/profil bağlantıları `https://github.com/miellegit` ve `mailto:merhaba@miel.design` adresleridir (Web Share API, bağlantı kopyalama ve X/LinkedIn share-intent URL'leri serbesttir).

---

## 2. Çalışma Koşulları (Güvenlik, Altyapı, Performans)

1. **CSP (`public/_headers`):**
   - `script-src 'self'` → `index.html` içinde `src` özniteliği olmayan inline `<script>` ve `onclick=` gibi `on*=` inline event handler **kesinlikle yok** (yalnızca `<script type="application/ld+json">` veri bloğu serbesttir).
   - `style-src 'self' 'unsafe-inline' https://fonts.googleapis.com`; `font-src 'self' https://fonts.gstatic.com`; `img-src 'self' data:`; `connect-src 'self'`.
2. **Worker Yönlendirmesi (`worker/index.js`):**
   - `public/` altında karşılığı bulunan statik varlıklar doğrudan servis edilir.
   - Uzantısız her yol (`/blog`, `/blog/<slug>`) `public/index.html` döner; Journal sayfaları ayrı HTML dosyası değildir, History API (`pushState` / `popstate`) ile istemci tarafında yönlendirilir.
   - Uzantılı ama `public/` içinde bulunmayan dosya `404`, engellenen yollar (`/wp-admin`, `.env`, `.php`, vb.) `403` döner.
   - Tüm dahili asset yolları mutlak (`/src/...`, `/favicon.svg`) yazılır.
3. **Sıfır Harici Çalışma Zamanı Bağımlılığı:** Three.js, GSAP, Tailwind veya harici CDN kütüphanesi **eklenmez** (mevcut Google Fonts bağlantıları hariç). Tüm görsel, 3D WebGL, SVG ve yönlendirme mantığı vanilla JS/CSS/GLSL ile yazılır.
4. **Erişilebilirlik ve Mobil Kusursuzluğu:** Semantik HTML, tam klavye desteği, görünür odak halkası, `prefers-reduced-motion`, `forced-colors`, dokunma hedefleri `>= 44px` ve tüm rotalarda `390px` mobilde sıfır yatay taşma (`scrollWidth <= 390`) korunur.
5. **Performans:** Hafif ilk yükleme, `IntersectionObserver` ile görünmeyen WebGL sahnelerinin durdurulması, `journal-cover` kapakları için düşük kare hızı (`~24 fps`) ve uyarlanabilir DPR, sıfır layout shift (CLS).
6. **Satır Sonları:** Tüm metin dosyalarında **LF (`\n`)** satır sonu korunur; CRLF bırakılmaz.

7. **Minimalist Görsel Bütçe ve Sadelik Kuralları (Kalıcı):**
   - **Saf Beyaz Yüzey Bütünlüğü:** `#FFFFFF` üzerinde tam koyu/obsidyen kart blokları, arka plan aurora/mesh katmanları, SVG teknik ızgara süsleri ve çok renkli spektrum ayırıcı çizgileri eklenmez; derinlik yalnızca cömert boşluk (`whitespace`) ve `1px` nötr *hairline* çizgileriyle kurulur.
   - **Temiz Görsel Yüzey:** 3D WebGL sahneleri ve Journal kapak `<canvas>` öğeleri üzerine yüzen rozet, sayaç, renk boncuğu, filigran veya alt etiket şeridi yerleştirilmez.
   - **Metadata ve Aksiyon Üst Sınırı:** Her heykel bloğu ve Journal kartında tek bir meta satırı (en fazla 3 öğe) ve tek bir ana aksiyon bulunur; aynı veri (koordinat, sıra numarası, başlık, etiket yığını) aynı blok içinde iki kez tekrarlanmaz.
   - **Tek Tip Bileşen Dili:** Aynı listede/ızgarada birden fazla dekoratif kart varyantı (`tinted`, `featured` split, filigran, çok renkli gradyan border, ağır gölge) üretilmez; tüm kartlar tek, tutarlı ve yalın bir tasarım dilini izler.
   - **Hareket Disiplini:** 3D WebGL hareketine ek olarak sürekli döngüsel CSS animasyonları (`float`, `pulse`, renk kayması), dekoratif kaydırma paralaksı ve manyetik imleç takibi eklenmez.

---

## 3. Ekip & Mimari Sözleşmeleri (A–E)

### A) `public/src/data/blog.js` Veri Sözleşmesi
- `export const JOURNAL_META = { title: "Journal", author: "Ege Yazgaç", description: "<Türkçe kısa açıklama>" };`
- `export const JOURNAL_POSTS = [ ... ]` daima **yeni → eski** (`date` azalan) sıralı olmalıdır.
- Her yazı nesnesi:
  - `slug`, `title`, `dek`, `date` (`"YYYY-MM-DD"`), `readingMinutes`, `tags` (`["Creative Coding", ...]`)
  - `cover: { seed: <number>, colors: [[r, g, b], [r, g, b], [r, g, b], [r, g, b]] }` (`0..1` aralığında 4 RGB üçlüsü)
  - `accentColor: "#RRGGBB"`, `accentRgb: "r, g, b"`
  - `body`: `{ type: "p" | "h2" | "quote" | "list" | "code", text?: string, items?: string[], lang?: string }[]`

### B) İstemci Tarafı Rotalar & Yönlendirme Modülü
- Rotalar: `/` (ana sayfa), `/blog` (Journal dizini), `/blog/<slug>` (tekil yazı), bilinmeyen `/blog/<slug>` için zarif **"Yazı bulunamadı"** görünümü.
- Yönlendirme modülü: `public/src/js/journal.js` (`public/src/js/app.js` tarafından import edilir; `history.pushState` + `popstate`, meta/canonical güncellemesi ve `OrbEngine` kapak yaşam döngüsü).

### C) QA DOM Kancaları ve Korunan Arayüz
- **Journal:** `#journal` (ana sayfa bölümü) · `[data-journal-card]` (`href="/blog/<slug>"`) · `[data-journal-view="index"]` · `[data-journal-view="article"]` · `[data-journal-article-title]` · `[data-journal-notfound]`.
- **Dossier Okuyucu:** `[data-open-note="<id>"]` tetikleyiciler · `#reader-modal` (açıkken `hidden === false` ve `.is-open`) · `#reader-title` · `Escape` tuşu ile kapanır.
- **Kabuk:** `body` arka planı `rgb(255, 255, 255)`, `<meta name="theme-color" content="#FFFFFF">`, `.top-nav-bar` sınıfı korunur (sticky/frosted davranış serbesttir).

### D) WebGL API (`public/src/js/orbEngine.js`)
- Tek paylaşımlı `720×720` offscreen WebGL context kullanılır; görünür `<canvas>` öğelerine 2D `drawImage` ile kopyalanır.
- `SHAPE_MODE` eşlemesi:
  - `0` (`"crown"`) — Kepler-442b
  - `1` (`"eclipse-horizon"`) — Aurelia IX
  - `2` (`"orbital-constellation"`) — Nyx-901
  - `3` (`"prism-ring"`) — Lyra-7c
  - `4` (`"journal-cover"`) — Parametrik üretken Journal kapakları
- Kayıt & temizlik: `engine.register(canvas, { shape, mode?, seed, colors, grain?, speed?, fps?, adaptiveDpr?, maxDpr?, interactive?, hoverTarget?, static? })` ve `engine.unregister(canvas)`.

### E) Dosya Haritası
- `public/index.html` — Semantik kabuk, `<head>` SEO/OG/JSON-LD, hero, heykel vitrini, `#journal`, hakkinda, footer, `#reader-modal`
- `public/src/styles/main.css` — Saf beyaz tasarım sistemi, tipografi, sticky frosted navigasyon, heykel ve Journal stilleri, erişilebilirlik/mobil kuralları
- `public/src/config.js` — `SITE_CONFIG` ve `SCULPTURES` dizisi (`01..04+`)
- `public/src/data/posts.js` — Heykel dossier başlangıç notları (`INITIAL_NOTES`)
- `public/src/data/blog.js` — `JOURNAL_META` ve `JOURNAL_POSTS`
- `public/src/js/orbEngine.js` — Tek paylaşımlı WebGL/GLSL motoru (`mode 0..4+`)
- `public/src/js/app.js` — Heykel kayıtları, scroll/paralaks, dossier okuyucu modalı, Journal router başlatma
- `public/src/js/journal.js` — SPA rota yönetimi (`/`, `/blog`, `/blog/<slug>`, 404 görünümü) ve kapak canvas yönetimi
- `public/src/js/route-boot.js` — İlk boyama öncesi rota durumu boot betiği
- `public/sitemap.xml`, `public/robots.txt`, `public/favicon.svg`, `public/og-image.png` — SEO ve statik varlıklar

---

## 4. Yeni İçerik ve Heykel Ekleme Rehberleri

### A) Yeni 3D Heykel Ekleme Adımları (`mode 5` ve sonrası)
1. `public/src/js/orbEngine.js`: `FRAGMENT_SHADER` içine yeni 3D raymarching/SDF fonksiyonunu ekle, `main()` içindeki `uMode` dallanmasına bağla ve `SHAPE_MODE` (ve JSDoc mod listesi) içine yeni şekil adını (`mode: 5`, `6`, ...) tanımla.
2. `public/src/config.js`: `SCULPTURES` dizisinin sonuna yeni eseri (`id`, `index`, `name`, `subtitle`, `shortCoords`, `footnote`, `category`, `coords`, `accentColor`, `accentRgb`, `accentGradient`, `glowTint`, `shape`, `colors`, `grain`, `speed`, `seed`, `title`, `date`, `specs`, `quote`, `body`) ekle.
3. `public/index.html`: Heykel vitrini (`#vitrin`) içine yeni `<section class="sculpture-band ...">` bloğunu (tıklanabilir sahne `[data-open-note="<id>"]`, `<canvas>`, tek meta satırı, başlık, tek cümle dipnot ve sade `Detayları incele` butonu) ekle; vitrin üst başlığındaki toplam eser sayacını güncelle.
4. `public/src/styles/main.css`: `body[data-active-section="<id>"]` için `--accent` / `--accent-rgb` ve gerekiyorsa sahne/band responsive stillerini ekle.
5. `public/src/js/app.js`: `SCULPTURE_DOM_BINDINGS` dizisine yeni heykeli (`id`, `canvasId`, `hoverId`, `mode`, `fallbackSeed`) ekleyerek `engine.register(...)`, scroll takibi ve modal geçişlerine bağla.

### B) Yeni Journal Yazısı Ekleme Adımları & Ege Yazgaç Yazı Sesi Rehberi
1. `public/src/data/blog.js`: `JOURNAL_POSTS` dizisinin **en başına** (yeni → eski sırayı bozmadan) Sözleşme A şemasına uygun yeni makale nesnesini ekle. Her yazı için benzersiz `slug`, yüksek kontrastlı `accentColor` + `accentRgb` ve `#FFFFFF` zeminle uyumlu `cover: { seed, colors }` tanımla.
2. `public/sitemap.xml`: Yeni `/blog/<slug>` URL'sini `<url>` bloğu olarak ekle.
3. **Ege Yazgaç Yazı Sesi Rehberi:**
   - **Anlatım Tonu:** Birinci tekil şahıs ("ben" dili), sakin, doğrudan ve mühendis-tasarımcı gözlemi taşıyan samimi üslup. Yapay övgü, abartılı pazarlama dili veya boş dolgu cümleler kullanılmaz.
   - **Dil Kullanımı:** Duru ve akıcı editoryal Türkçe gövde içinde güncel İngilizce teknik kavramlar (*creative coding, shader, design system, motion design, edge computing, developer experience, negative space, premultiplied alpha* vb.) zorlamadan, doğal biçimde yer alır.
   - **Yapı:** Somut bir tasarım/kod problemiyle başla, teknik nedeni ve ödünleşimi `h2` bölümleri, `quote` vurgusu ve gerektiğinde `list` veya `code` bloğuyla derinleştir.

---

## 5. Korunan Dosyalar (ASLA DÜZENLEME)

Otonom agent aşağıdaki altyapı, QA ve güvenlik dosyalarına **dokunmamalıdır** (değiştirilse bile CI adımı bunları geri alır):

- `.github/`
- `scripts/`
- `worker/index.js`
- `public/_headers`
- `wrangler.jsonc`

---

## 6. Tek Görev Disiplini ve Doğrulama

Her otonom çalışma turunda yalnızca **tek bir görev** yap:

1. Eğer kullanıcı tarafından özel bir görev (`CUSTOM_TASK`) verilmemişse `AUTONOMOUS_ROADMAP.md` dosyasındaki ilk işaretlenmemiş `[ ]` maddeyi seç.
2. Değişiklikleri sade, erişilebilir ve sözleşmelere tam uyumlu biçimde uygula; tüm dosyalarda LF (`\n`) satır sonlarını koru.
3. Yerelde sırasıyla `npm run verify` ve `npm run qa` (gerektiğinde `npm run deploy:dry-run`) komutlarını çalıştırıp **sıfır hata** ile geçtiğini doğrula.
4. Tamamlanan maddeyi `AUTONOMOUS_ROADMAP.md` içinde `[x]` olarak işaretle ve **Çalışma Günlüğü** tablosuna yeni bir satır ekle.
