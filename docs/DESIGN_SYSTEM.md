# Miel — Tasarım Sistemi Spesifikasyonu (`docs/DESIGN_SYSTEM.md`)

**Sürüm:** 2.0 (Tam Yeniden Tasarım)  
**Hazırlayan:** UI/UX & Brand Designer  
**Referanslar:** `docs/REDESIGN_BRIEF.md`, `public/src/styles/main.css`, `public/src/config.js`  
**Hedef Ortam:** Sıfır harici CSS/JS bağımlılığı · Saf Vanilla CSS Custom Properties · `#FFFFFF` Tuval

---

## 1. Marka Estetiği ve Tasarım İlkeleri

Miel 2.0, iki dünyayı tek bir saf beyaz (`#FFFFFF`) yüzey üzerinde birleştirir: **sessiz bir 3D ışık heykeli galerisi** ve **Ege Yazgaç'ın teknik tasarım-mühendislik yayını (Journal)**.

1. **Saf Beyaz Tuval (`#FFFFFF`):** Sayfa zemini (`html`, `body`, `<meta name="theme-color">`) her zaman `#FFFFFF` (`rgb(255, 255, 255)`) kalır. Koyu tema veya sayfa geneli arka plan gradyanı kullanılmaz; derinlik yalnızca ince sınır çizgileri (*hairline*), buzlu cam yüzeyler ve 3D shader ışıklarından doğar.
2. **Editoryal Serif + Teknik Monospace İkiliği:** Anıtsal başlıklar ve alıntılar `Instrument Serif` ile nefes alırken, koordinatlar, telemetri, indeks sayaçları ve kod blokları `JetBrains Mono` ile bilimsel kesinlik kazanır; tüm uzun okuma gövdeleri `Plus Jakarta Sans` ile taşınır.
3. **Bölüm ve Eser Duyarlı Aksan Spektrumu:** Arayüz renkleri sabit kalmaz; aktif heykel veya okunan Journal yazısının ışık paletine göre `--accent` ve `--accent-rgb` token'ları yumuşakça evrilir.
4. **Sıfır Görsel Gürültü, Yüksek Dokunsallık:** Her etkileşimli eleman ya net bir *hairline* çerçeveye ya da buzlu cam derinliğine sahiptir; boşluk (*whitespace*) temel hiyerarşi aracıdır.

---

## 2. Renk Tokenları (CSS Custom Properties)

### 2.1 Temel Zemin, Yüzey ve Mürekkep Tokenları

```css
@property --accent {
  syntax: "<color>";
  inherits: true;
  initial-value: #3B7BFF;
}

:root {
  /* Zorunlu Saf Beyaz Tuval */
  --bg: #FFFFFF;

  /* Sınırlı Yüzeyler (yalnızca kart, kod bloğu, modal alt şeridi ve etiketlerde) */
  --surface-elevated: rgba(255, 255, 255, 0.92);
  --surface-frost: rgba(255, 255, 255, 0.80);
  --surface-frost-strong: rgba(255, 255, 255, 0.90);
  --surface-subtle: #F8F9FC;
  --surface-tint: #F2F4F9;
  --surface-code: #F6F8FC;

  /* Mürekkep Hiyerarşisi (WCAG AA/AAA doğrulamalı) */
  --ink: #09090D;           /* Ana başlık & birincil metin (~19.7:1 kontrast) */
  --ink-secondary: #343542; /* Gövde & makale metni (~11.8:1 kontrast) */
  --ink-muted: #585A69;     /* Yardımcı metadata, dipnotlar (~6.9:1 kontrast) */
  --ink-faint: rgba(9, 9, 14, 0.42); /* Yalnızca dekoratif ayırıcı / pasif indeks */

  /* İnce Sınır Çizgileri (Hairlines) */
  --hairline: rgba(9, 9, 14, 0.085);
  --hairline-hover: rgba(9, 9, 14, 0.17);
  --hairline-strong: rgba(9, 9, 14, 0.26);

  /* Cam Yüzey & Backdrop */
  --glass-blur: blur(20px) saturate(1.28);
  --glass-blur-pill: blur(16px) saturate(1.2);
  --glass-blur-modal: blur(26px) saturate(1.18);
  --glass-highlight: inset 0 1px 0 rgba(255, 255, 255, 0.98);
  --backdrop-scrim: rgba(9, 10, 16, 0.36);

  /* Gölgeler */
  --shadow-xs: 0 2px 10px rgba(9, 10, 18, 0.04);
  --shadow-sm: 0 10px 28px rgba(9, 10, 18, 0.06), 0 2px 8px rgba(9, 10, 18, 0.03);
  --shadow-md: 0 20px 48px rgba(9, 10, 18, 0.08), 0 4px 14px rgba(9, 10, 18, 0.04);
  --shadow-accent:
    inset 0 1px 0 #FFFFFF,
    0 16px 38px rgba(var(--accent-rgb), 0.13),
    0 4px 12px rgba(9, 9, 14, 0.05);
  --shadow-sheet:
    inset 0 1px 0 rgba(255, 255, 255, 0.98),
    0 44px 110px rgba(9, 11, 20, 0.22),
    0 14px 34px rgba(9, 11, 20, 0.08);

  /* Varsayılan Aktif Aksan (Kepler-442b) */
  --accent: #3B7BFF;
  --accent-rgb: 59, 123, 255;
  --accent-ink: #1D57D6; /* #FFFFFF üzerinde metin/link kullanımı için >= 4.5:1 */
  --accent-gradient: linear-gradient(90deg, #3B7BFF 0%, #8E7BFF 100%);
  --scroll-spectrum: linear-gradient(
    90deg,
    #3B7BFF 0%,
    #FF3B52 36%,
    #FFC83D 62%,
    #14C8A8 82%,
    #EA6AB4 100%
  );

  /* Semantik Durum Renkleri */
  --status-success: #065F4E;
  --status-success-bg: rgba(15, 169, 143, 0.11);
  --status-success-border: rgba(6, 95, 78, 0.34);
  --status-error: #B42318;
  --status-error-bg: rgba(180, 35, 24, 0.08);
}
```

### 2.2 Heykel ve Bölüm Başına Aksan Tokenları

Sayfa kaydırma gözlemcisi `body[data-active-section="..."]` özniteliğini güncellediğinde aşağıdaki token setleri devreye girer. Her Journal kartı ve makale görünümü de kendi yerel kapsamı içinde `--post-accent` ve `--post-accent-rgb` değişkenlerini kullanır.

| Kapsam / Seçici | Eser / Bölüm | `--accent` | `--accent-rgb` | `--accent-ink` (Metin) | `--accent-gradient` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `kepler-442b` (varsayılan) | **01 · Kepler-442b** *(Porselen Kemer)* | `#3B7BFF` | `59, 123, 255` | `#1D57D6` | `linear-gradient(90deg, #3B7BFF 0%, #8E7BFF 100%)` |
| `body[data-active-section="aurelia-ix"]` | **02 · Aurelia IX** *(Tutulma Ufku)* | `#F25C3B` | `242, 92, 59` | `#C53A1C` | `linear-gradient(90deg, #FF3B52 0%, #FF7E26 52%, #FFC83D 100%)` |
| `body[data-active-section="nyx-901"]` | **03 · Nyx-901** *(Işık Yörüngesi)* | `#0FA98F` | `15, 169, 143` | `#087865` | `linear-gradient(90deg, #2563EB 0%, #14C8A8 38%, #EA6AB4 72%, #FF6B2B 100%)` |
| `body[data-active-section="lyra-7c"]` | **04 · Lyra-7c** *(Prizma Halkası, opsiyonel)* | `#7C5CFF` | `124, 92, 255` | `#5A38E0` | `linear-gradient(90deg, #7C5CFF 0%, #EC5FA7 55%, #3B7BFF 100%)` |
| `body[data-active-section="journal"]` | **Journal Bölümü / `/blog`** | `#245BFF` | `36, 91, 255` | `#1B47CC` | `linear-gradient(90deg, #245BFF 0%, #0FA98F 100%)` |
| `body[data-active-section="hakkinda"]` | **Ege Yazgaç Tanıtımı** | `#09090D` | `9, 9, 13` | `#09090D` | `linear-gradient(90deg, #09090D 0%, #4A4C5E 100%)` |

> **Kontrast Kuralı:** `#3B7BFF`, `#F25C3B`, `#0FA98F` ve `#7C5CFF` canlı aksan renkleri nokta, çizgi, odak halkası, gölge ve 3D parlama içindir; `#FFFFFF` zemin üzerinde küçük metin rengi olarak kullanıldığında mutlaka `--accent-ink` karşılığı kullanılmalıdır.

---

## 3. Tipografi Ölçeği

### 3.1 Font Aileleri (Google Fonts — Türkçe `latin-ext` Desteği)

Mevcut üçlü, Türkçe karakter seti (`ç, ğ, ı, İ, ö, ş, ü`) ve ağırlık çeşitliliği tam olacak şekilde korunur ve genişletilir:

```css
/* Google Fonts URL:
   https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap */

:root {
  --font-serif: "Instrument Serif", Georgia, "Times New Roman", serif;
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}
```

### 3.2 Tipografik Ölçek Tokenları

| Token | Değer | Aile & Ağırlık | Satır Yüksekliği | Harf Aralığı | Kullanım Alanı |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `--text-display` | `clamp(4.5rem, 14.5vw, 9.25rem)` | `--font-serif`, `400` | `0.86` | `-0.048em` | Hero anıtsal `Miel` başlığı |
| `--text-h1` | `clamp(2.25rem, 5vw, 3.65rem)` | `--font-serif`, `400` | `1.02` | `-0.03em` | `/blog` dizin başlığı, `[data-journal-article-title]` |
| `--text-h2` | `clamp(1.65rem, 3.1vw, 2.35rem)` | `--font-serif`, `400` | `1.12` | `-0.022em` | Hero alt başlığı, `#journal` / `#hakkinda` başlıkları, `#reader-title` |
| `--text-h3` | `clamp(1.16rem, 1.9vw, 1.38rem)` | `--font-sans`, `600` | `1.28` | `-0.018em` | Journal kart başlıkları, makale içi `<h2>` alt başlıkları |
| `--text-quote` | `clamp(1.16rem, 2.4vw, 1.36rem)` | `--font-serif`, `italic 400` | `1.44` | `-0.008em` | Dossier ve makale blok alıntıları |
| `--text-lead` | `clamp(1rem, 1.35vw, 1.125rem)` | `--font-sans`, `400` | `1.65` | `-0.008em` | Bölüm giriş paragrafları, makale `dek` metni |
| `--text-article` | `clamp(1rem, 1.08vw, 1.0625rem)` | `--font-sans`, `400` | `1.82` | `-0.004em` | Makale gövde paragrafları ve listeler (`max-width: 65ch`) |
| `--text-body` | `0.9375rem` (`15px`) | `--font-sans`, `400` | `1.65` | `-0.005em` | Genel arayüz metni, tanıtım gövdesi |
| `--text-sm` | `0.84rem` (`13.4px`) | `--font-sans`, `500` | `1.55` | `-0.004em` | Kart özeti (`dek`), buton metinleri, footer linkleri |
| `--text-code` | `0.84rem` (`13.4px`) | `--font-mono`, `400` | `1.68` | `0` | Journal `code` blokları (`tabular-nums`) |
| `--text-mono-meta` | `0.6875rem` (`11px`) | `--font-mono`, `500` | `1.25` | `0.14em` | Uppercase metadata, tarih, koordinatlar, indeks (`tabular-nums`) |
| `--text-mono-xs` | `0.625rem` (`10px`) | `--font-mono`, `500` | `1.2` | `0.12em` | İpucu kapsülleri, kbd rozeti, yan ray etiketi |

---

## 4. Boşluk Ölçeği, Grid/Container ve Kırılım Noktaları

### 4.1 Boşluk ve Yarıçap Tokenları

```css
:root {
  /* 4px Modüler Boşluk Ölçeği */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
  --space-32: 128px;

  /* Dikey Bölüm Ritmi */
  --section-py: clamp(64px, 9.5vh, 118px);
  --section-gap: clamp(32px, 5vw, 56px);

  /* Köşe Yarıçapları */
  --radius-sm: 10px;
  --radius-md: 14px;
  --radius-lg: 20px;
  --radius-xl: 28px;
  --radius-pill: 999px;
}
```

### 4.2 Container ve Izgara (Grid) Sistemi

```css
:root {
  --container-max: 1160px;
  --container-reading: 720px;
  --container-pad: clamp(16px, 4vw, 32px);
  --nav-height: 76px;
}

.container {
  width: min(100% - (var(--container-pad) * 2), var(--container-max));
  margin-inline: auto;
}
```

- **Ana Vitrin Akışı:** Tam genişlikli (`.container` içinde merkezlenmiş) heykel sahneleri + altlarında/yanlarında bilgi şeritleri. `390px` mobilde iç genişlik `358px` olarak sabitlenir (`scrollWidth <= 390`).
- **Journal Kart Izgarası (`.journal-grid`):**
  - Mobil (`< 768px`): `1fr`, `gap: 20px`.
  - Tablet (`768px–1023px`): `repeat(2, minmax(0, 1fr))`, `gap: 24px`.
  - Desktop (`>= 1024px`): `repeat(3, minmax(0, 1fr))`, `gap: 24px`. (`/blog` dizininde en güncel ilk yazı opsiyonel olarak `is-featured` sınıfıyla `grid-column: span 2` kaplayabilir ve yatay split kart görünümü alabilir.)
- **Makale Düzeni Izgarası (`.article-layout`):**
  - Mobil & Tablet (`< 1024px`): Tek sütun (`1fr`); gövde `max-width: 68ch; margin-inline: auto;`, üstte katlanabilir `<details>` TOC.
  - Desktop (`>= 1024px`): `grid-template-columns: minmax(0, 1fr) 240px; gap: 56px; align-items: start;`. Sol sütunda okuma gövdesi (`max-width: 68ch`), sağ sütunda yapışkan `.article-toc`.
- **Ege Yazgaç Tanıtım Izgarası (`.about-grid`):**
  - Mobil (`< 768px`): `1fr`, `gap: 28px`.
  - Tablet+ (`>= 768px`): `grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr); gap: clamp(28px, 4vw, 56px);`.

### 4.3 Kırılım Noktaları (Breakpoints)

Mobil öncelikli (`mobile-first`) yaklaşım esastır:

| İsim | Genişlik | Medya Sorgusu | Temel Davranış Değişiklikleri |
| :--- | :--- | :--- | :--- |
| **Mobile Base** | `390px` *(ve altı)* | Varsayılan (`0–767px`) | Tek sütunlu tüm gridler; `.container` `16px` yan boşluk; tüm dokunma hedefleri `>= 44x44px`; TOC akordeon; yan raylar (`.side-rail`) gizli. |
| **Tablet** | `768px` | `@media (min-width: 768px)` | `.journal-grid` 2 sütun; `.about-grid` 2 sütun; `.hero-actions` yatay yan yana; `.article-pager` 2 sütun; modal kenar boşlukları genişler. |
| **Desktop** | `1024px` | `@media (min-width: 1024px)` | `.journal-grid` 3 sütun; `.article-layout` 2 sütun (gövde + sticky TOC); nav içi etiketler ve okuma süresi tam görünür. |
| **Wide Studio** | `1440px` | `@media (min-width: 1440px)` | `.side-rail` dikey editoryal kenar hatları (`1240px+` veya `1440px+` güvenli kenar boşluğunda) görünür; sahne ve tipografi maksimum nefes alanına ulaşır. |

---

## 5. Bileşen Spesifikasyonları

### 5.1 Üst Navigasyon (`.top-nav-bar`) ve İlerleme Şeridi

- **Konum ve Davranış:** `position: sticky; top: 0; z-index: 60; height: var(--nav-height);`.
  - Sayfa en üstündeyken arka plan `transparent`, alt kenarlık `1px solid transparent`.
  - Kaydırma başladığında (`body.is-scrolled`, eşik `24px`) *frosted-glass* durumuna geçer: `background: var(--surface-frost); backdrop-filter: var(--glass-blur); border-bottom: 1px solid var(--hairline);`.
- **Canlı Spektrum / Okuma Çizgisi:** `.top-nav-bar` en üst kenarında (`top: 0; height: 2px; position: fixed; z-index: 80;`) `.scroll-spectrum-track` yer alır. Ana sayfada ve dizinde `--scroll-spectrum` gradyanını `--scroll-progress` ile ölçekler; tekil makale görünümünde ise aktif yazının `--post-accent` renginde okuma ilerlemesi gösterir.
- **İçerik Yerleşimi (`.nav-inner`):**
  - **Sol — Marka İmi (`.brand-mark`):** `href="/"` SPA linki. 4 köşeli yıldız `.brand-glyph` (`14x14px`) + `Miel` serif wordmark (`1.25rem`). Dokunma hedefi `min-height: 44px; padding-inline: 8px;`.
  - **Sağ — Buzlu Cam Kapsül Nav (`.index-nav`):** `background: var(--surface-frost-strong); border: 1px solid var(--hairline); border-radius: var(--radius-pill); padding: 4px; box-shadow: var(--glass-highlight), var(--shadow-xs);`.
    - Bağlantılar (`.index-link`): **Vitrin** (`/#vitrin`), **Journal** (`/blog`), **Hakkında** (`/#hakkinda`).
    - Her bağlantı `min-height: 38px` (`::before` sanal dokunma katmanıyla `>= 44px`), `font-family: var(--font-mono)`, `font-size: 0.68rem`, `letter-spacing: 0.08em`.
    - Aktif rota `.index-link.active` (`aria-current="page"` veya `"location"`): `background: var(--ink); color: #FFFFFF; box-shadow: 0 4px 14px rgba(9, 9, 14, 0.16);`.
  - **390px Mobil Uyumu:** `.brand-wordmark` kompakt (`1.12rem`), `.index-link` `padding: 6px 10px; font-size: 0.625rem;` — toplam genişlik `<= 358px`, asla satır kırmaz veya taşmaz.

### 5.2 Anıtsal Hero (`#hero` / `#kepler-442b`)

- **Yapı:** `min-height: clamp(580px, 78vh, 800px); padding-top: clamp(96px, 14vh, 136px); padding-bottom: clamp(48px, 7vh, 72px); background: var(--bg);`.
- **3D Porselen Kemer Sahnesi (`.crown-canvas-stage`):** Üst kenarda konumlanan, `aspect-ratio: 13 / 8` (`width: min(460px, 88vw)`) boyutlu `<canvas>` konteyneri (`[data-open-note="kepler-442b"]`, `role="button"`, `tabindex="0"`). Çevresinde yumuşak `.hero-ambient-veil` radyal safir halesi.
- **Tipografi & Aksiyonlar (`.hero-overlay-copy`):**
  1. Eyebrow: `EDİSYON · 01 — 03 · EGE YAZGAÇ` (`--text-mono-meta`, iki yanında `24px` incelen çizgi). *(Opsiyonel `Lyra-7c` eklenirse toplam sayaç dinamik `04` olur.)*
  2. `<h1>` (`.miel-hero-wordmark`): `Miel` (`--text-display`, dikey koyu mürekkep gradyanı) + sağ üstünde dönen `miel-hero-star` SVG imi.
  3. Alt başlık (`.hero-serif-subtitle`): *"Işık, form ve sessizlik."* (`--text-h2`, `"sessizlik."` `.serif-italic`).
  4. Bağlam metni (`.hero-lead`): Tek kısa cümle (`max-width: 42ch`, `--ink-muted`) — Miel galerisi ve Journal birleşimini özetler.
  5. Çift Aksiyon Grubu (`.hero-actions`, mobilde `flex-wrap: wrap; justify-content: center; gap: 12px;`):
     - **Birincil Kapsül (`.sculpture-caption-btn.accent-01`, `[data-open-note="kepler-442b"]`):** Işık noktası + `01 · KEPLER-442b` + `Porselen Kemer` + çift-ok dairesi (`min-height: 44px`).
     - **İkincil Hayalet Buton (`.btn-ghost`, `href="/blog"`):** `Journal'ı Keşfet →` (`min-height: 44px; padding: 0 20px; border-radius: var(--radius-pill); border: 1px solid var(--hairline); background: var(--bg);`).

### 5.3 3D Heykel Vitrini (`#vitrin`)

- **Bölüm Çerçevesi:** `#vitrin` kapsayıcısı içinde editoryal ayırıcı çizgiler (`.editorial-thread`) ile ayrılan heykel bantları (`#kepler-442b` hero'da veya vitrin başlangıcında indeksli, `#aurelia-ix`, `#nyx-901`, opsiyonel `#lyra-7c`).
- **Vitrin Başlık Şeridi (`.showcase-header`):** `#vitrin` girişinde kompakt başlık + eser hızlı atlama indeks rozetleri (`01 Kepler-442b`, `02 Aurelia IX`, `03 Nyx-901`, ...). Her rozet `min-height: 44px`.
- **Her Heykel Sahnesi (`.sculpture-band`):**
  - Üst mikro-başlık (`.section-micro-header`): Aksan noktası + `02 / 03` (`tabular-nums`) + `24px` çizgi + eser alt adı + sağda kompakt koordinat rozeti (`RA 06h 42m · -18°`).
  - **Sabit Oranlı 3D Sahne Konteyneri:** `aspect-ratio: 1 / 1; width: min(460px, 90vw);` (CLS = 0 garantisi). `role="button"`, `tabindex="0"`, `data-open-note="<id>"`. Hover/odak anında altta `.stage-cue-pill` (`İncele ↗`) belirir.
  - **Nyx-901 Özel Katmanı:** Mevcut eşmerkezli ince SVG yörünge halkaları (`.orbital-rings-svg`) ve merkezdeki `Sessiz / Yörünge` serif tipografisi korunur.
  - **Alt Bilgi & Etkileşim (`.sculpture-meta-row`):** `.sculpture-caption-btn` (manyetik kapsül, `data-open-note="<id>"`) + tek satırlık editoryal `.sculpture-footnote` + kategori/ölçüm mikro etiketleri (`1.206 Işık Yılı · 112,3 Gün`).

### 5.4 Journal Kartı + Üretken 3D Kapak (`[data-journal-card]`)

Ana sayfa `#journal` teaser'ında ve `/blog` dizininde kullanılan ortak kart sözleşmesi:

- **Kök Eleman:** `<a href="/blog/<slug>" class="journal-card" data-journal-card style="--post-accent: <accentColor>; --post-accent-rgb: <accentRgb>;">`
- **Kutu Modeli:**
  - `display: flex; flex-direction: column; background: var(--bg); border: 1px solid var(--hairline); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-xs);`
- **Üretken 3D Kapak Alanı (`.journal-card-media`):**
  - `position: relative; aspect-ratio: 16 / 10; width: 100%; background: var(--surface-subtle); overflow: hidden; border-bottom: 1px solid var(--hairline);`
  - İçinde `<canvas class="journal-cover-canvas" aria-hidden="true">` (`engine.register(canvas, { shape: "journal-cover", seed: post.cover.seed, colors: post.cover.colors })`).
  - Sağ üst köşede okuma süresi rozeti (`.journal-reading-badge`): `position: absolute; top: 12px; right: 12px; padding: 5px 10px; border-radius: var(--radius-pill); background: rgba(255, 255, 255, 0.88); backdrop-filter: var(--glass-blur-pill); border: 1px solid rgba(9, 9, 14, 0.08); font: var(--text-mono-xs) var(--font-mono); color: var(--ink);`.
- **İçerik Alanı (`.journal-card-body`):**
  - `padding: 20px 22px 22px; display: flex; flex-direction: column; gap: 10px; flex: 1;`
  - Üst meta satırı: 1–2 kompakt etiket + tarih (`YYYY-MM-DD`, `.mono-meta.muted`).
  - Başlık: `h3.journal-card-title` (`--text-h3`, `color: var(--ink)`).
  - Özet (`dek`): `p.journal-card-dek` (`--text-sm`, `color: var(--ink-muted)`, 2–3 satır `-webkit-line-clamp: 3`).
  - Kart alt aksiyonu (`.journal-card-cta`): `margin-top: auto; padding-top: 8px; display: inline-flex; align-items: center; gap: 6px; font-family: var(--font-mono); font-size: 0.72rem; color: var(--ink);` (`"Yazıyı oku →"`).
- **Hover / Focus Durumu:**
  - `transform: translateY(-4px); border-color: rgba(var(--post-accent-rgb), 0.34); box-shadow: 0 18px 40px rgba(var(--post-accent-rgb), 0.10), 0 4px 12px rgba(9, 9, 14, 0.04);`
  - Alt ok `translateX(4px)` kayar.

### 5.5 Journal Teaser (`#journal`) ve Journal Dizini (`[data-journal-view="index"]`)

- **Ana Sayfa Bölümü (`#journal`):**
  - Üst şerit (`.section-head`): Sol tarafta mikro başlık (`JOURNAL · EGE YAZGAÇ`) + `<h2>` (*"Tasarım, shader ve web mühendisliği notları"*); sağ tarafta `/blog` dizinine giden `Tüm yazılar →` butonu (`min-height: 44px`).
  - Altında en güncel **3** `[data-journal-card]` öğesini barındıran `.journal-grid`.
- **Journal Dizini (`/blog`, `[data-journal-view="index"]`):**
  - **Üst Başlık Bloğu (`.journal-index-header`):** `<h1>Journal</h1>` (`--text-h1`), yazar imza rozeti (`Ege Yazgaç`), `JOURNAL_META.description`, ve dinamik yazı sayacı (`05 YAZI`).
  - **Etiket Filtresi Çubuğu (`.tag-filter-bar`, `role="group"`, `aria-label="Konu filtreleri"`):**
    - İlk buton: `Tümü`, ardından `JOURNAL_POSTS` içinden türetilen benzersiz etiketler (`Creative Coding`, `Shader`, `Design System`, `Edge Computing` vb.).
    - Her buton `.tag-pill`: `min-height: 44px; padding: 8px 16px; border-radius: var(--radius-pill); border: 1px solid var(--hairline); background: var(--bg); font-family: var(--font-mono); font-size: 0.72rem; color: var(--ink-muted);`.
    - Seçili durum (`aria-pressed="true"` / `.is-active`): `background: var(--ink); border-color: var(--ink); color: #FFFFFF;`.
    - Mobilde `flex-wrap: wrap; gap: 8px;` ile yatay taşma olmadan satırlara sarılır.
    - Filtre değişiminde ekran okuyucular için `aria-live="polite"` bölgesi güncellenen yazı sayısını bildirir.

### 5.6 Makale Düzeni (`/blog/<slug>`, `[data-journal-view="article"]`)

- **Okuma İlerleme Çubuğu (`.reading-progress-track` / `.reading-progress-bar`):**
  - Sayfanın en üstünde (`position: fixed; top: 0; left: 0; right: 0; height: 2.5px; z-index: 85; pointer-events: none;`).
  - Makalenin `--post-accent` rengiyle doldurulur; kaydırmaya bağlı `transform: scaleX(var(--reading-progress, 0)); transform-origin: left center;`.
- **Makale Üst Alanı (`.article-hero`):**
  - Geri dönüş linki: `<a href="/blog" class="back-link">` (`← Journal'a dön`, `min-height: 44px`).
  - Etiketler + Meta satırı: `Ege Yazgaç · YYYY-MM-DD · X dk okuma` (`tabular-nums`).
  - Başlık: `<h1 class="article-title" data-journal-article-title>` (`--text-h1`, `text-wrap: balance`).
  - Giriş özeti (`dek`): `--text-lead`, `color: var(--ink-secondary); max-width: 60ch;`.
  - **Geniş Üretken 3D Kapak Sahnesi (`.article-cover-stage`):** `aspect-ratio: 21 / 9` (mobilde `16 / 10`), `border-radius: var(--radius-xl)`, `border: 1px solid var(--hairline)`, `overflow: hidden`. İçinde `engine.register(canvas, { shape: "journal-cover", seed: post.cover.seed, colors: post.cover.colors })`.
- **İki Sütunlu Gövde + TOC (`.article-layout`):**
  - **TOC (İçindekiler, `.article-toc`):**
    - `JOURNAL_POSTS[].body` içindeki tüm `type: "h2"` bloklarından otomatik `id` ve link listesi üretilir.
    - **Desktop (`>= 1024px`):** Sağ sütunda `position: sticky; top: calc(var(--nav-height) + 28px);` olarak sabitlenir. Başlık `İÇİNDEKİLER` (`--text-mono-xs`), altında solunda `2px` ince çizgi bulunan bağlantılar (`padding: 7px 0 7px 14px; min-height: 36px;`). Aktif bölüm linki `color: var(--ink); font-weight: 600; border-left: 2px solid var(--post-accent);`.
    - **Mobil/Tablet (`< 1024px`):** Gövde üstünde `<details class="article-toc-mobile">` akordeonu (`summary` `min-height: 44px`).
  - **Gövde Blokları (`.article-body`, `max-width: 65ch`):**
    - `p`: `--text-article`, `color: var(--ink-secondary)`, `margin-bottom: 1.45em`.
    - `h2`: `font-family: var(--font-sans); font-weight: 600; font-size: clamp(1.32rem, 2.2vw, 1.6rem); letter-spacing: -0.02em; color: var(--ink); margin: 2.2em 0 0.75em; scroll-margin-top: calc(var(--nav-height) + 24px);`.
    - `quote`: `padding: 18px 22px 18px 26px; background: linear-gradient(135deg, rgba(var(--post-accent-rgb), 0.05) 0%, #FFFFFF 100%); border: 1px solid rgba(var(--post-accent-rgb), 0.16); border-left: 3px solid var(--post-accent); border-radius: var(--radius-md); font-family: var(--font-serif); font-style: italic; font-size: var(--text-quote);`.
    - `list`: `padding-left: 1.25rem; display: grid; gap: 10px;` — özel `--post-accent` renkli marker.
    - `code`: `background: var(--surface-code); border: 1px solid var(--hairline); border-radius: var(--radius-md); overflow: hidden; margin: 1.75em 0;`. Üst başlık çubuğu (`.code-header`): sol tarafta dil etiketi (`GLSL`, `JS`, `CSS`), sağda `"Kopyala"` butonu (`min-height: 36px` / sanal `44px` dokunma alanı). `<pre>` içinde `overflow-x: auto; padding: 18px 20px; font-family: var(--font-mono); font-size: var(--text-code);`.
- **Paylaşım Çubuğu (`.share-bar`):**
  - Gövde altında `padding: 20px 24px; border: 1px solid var(--hairline); border-radius: var(--radius-lg); background: var(--surface-subtle); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 14px;`.
  - Aksiyonlar (`min-height: 44px; padding: 0 16px; border-radius: var(--radius-pill); border: 1px solid var(--hairline); background: var(--bg);`):
    1. **Paylaş** (yalnızca `navigator.share` desteklendiğinde görünür)
    2. **Bağlantıyı kopyala** (tıklandığında `is-copied` + `"Kopyalandı ✓"`, `aria-live="polite"`)
    3. **X'te paylaş** (`https://twitter.com/intent/tweet?text=...&url=...`, `target="_blank" rel="noopener noreferrer"`)
    4. **LinkedIn'de paylaş** (`https://www.linkedin.com/sharing/share-offsite/?url=...`, `target="_blank" rel="noopener noreferrer"`)
- **Önceki / Sonraki Yazı Gezintisi (`.article-pager`):**
  - `display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; margin-top: 40px;` (mobilde `1fr`).
  - Her iki kart (`<a href="/blog/<slug>" class="pager-card">`) `min-height: 88px; padding: 18px 20px; border: 1px solid var(--hairline); border-radius: var(--radius-lg);` — üstte `← Önceki Yazı` / `Sonraki Yazı →` (`--text-mono-xs`), altta yazı başlığı (`font-weight: 600`). İlk/son yazıda tek kart veya pasif boşluk simetrisi.
- **Yazı Bulunamadı Görünümü (`[data-journal-notfound]`):**
  - Merkezi kart (`max-width: 540px; margin: 72px auto; padding: 40px 28px; text-align: center; border: 1px solid var(--hairline); border-radius: var(--radius-xl);`): `404 · KAYIT BULUNAMADI` mono rozeti, `<h1>Aradığınız yazı bulunamadı</h1>`, kısa yönlendirici açıklama ve yan yana `Journal'a dön` (`/blog`) + `Ana sayfaya git` (`/`) butonları (`min-height: 44px`).

### 5.7 Ege Yazgaç Tanıtım Bölümü (`#hakkinda`)

- **Düzen (`.about-section`):** `#journal` sonrasında ince `.editorial-thread` ile ayrılır.
- **Sol Sütun:** Bölüm mikro başlığı (`YAZAR & TASARIM MÜHENDİSİ`), `<h2>Ege Yazgaç</h2>`, *creative coding*, WebGL shader'ları ve sıfır bağımlılıklı *design system* yaklaşımını özetleyen 2 kısa paragraf, ve yetkinlik kapsülleri (`.skill-tags`: `Creative Coding`, `GLSL Shaders`, `Design Systems`, `Motion Design`, `Edge Computing`).
- **Sağ Sütun (`.studio-principles-card`):** `border: 1px solid var(--hairline); border-radius: var(--radius-xl); padding: 28px; background: linear-gradient(180deg, #FFFFFF 0%, var(--surface-subtle) 100%);`.
  - 3 temel mimari ilke (`01 · Tek Offscreen WebGL Context`, `02 · Saf #FFFFFF Tipografik Tuval`, `03 · Sıfır Harici Bağımlılık`) + doğrudan iletişim aksiyonları (`GitHub ↗` -> `https://github.com/miellegit`, `E-posta Gönder ↗` -> `mailto:merhaba@miel.design`, her ikisi `min-height: 44px`).

### 5.8 Footer (`.site-footer`)

- **Yapı:** `border-top: 1px solid var(--hairline); padding: 48px 0 60px; margin-top: var(--space-16); background: var(--bg);`.
- **İçerik:**
  - **Sol:** Miel yıldız imi + `Miel` wordmark + `Ege Yazgaç · 2026`.
  - **Orta:** Dahili rota linkleri (`Ana Sayfa`, `Vitrin`, `Journal`, `Hakkında`).
  - **Sağ:** Yalnızca gerçek bağlantılar (**GitHub** `https://github.com/miellegit` ve **E-posta** `mailto:merhaba@miel.design`). Sahte sosyal ağ ikonu veya bağlantısı bulunmaz. Tüm linkler `min-height: 44px`.

### 5.9 Dossier Okuyucu Modalı (`#reader-modal`)

Mevcut sözleşme eksiksiz korunur ve görsel hiyerarşi güçlendirilir:
- **Durum Sınıfları:** Açıkken `hidden === false` + `.is-open`, kapanış `Escape` tuşu, backdrop tıklaması veya `#reader-close` ile gerçekleşir.
- **Katmanlar (`.reader-sheet`):**
  1. `.reader-accent-strip` (`2.5px` üst aksan gradyan şeridi) + `.reader-hero-glow` (üst radyal parlama).
  2. `.reader-top-bar` (`position: sticky` modal içi başlık: heykel noktası, `01 · KEPLER-442b`, tıklanıp kopyalanabilen `.reader-coords-btn`, `ESC` klavye ipucu ve `44x44px` `#reader-close` butonu).
  3. `.reader-scroll-area` (`.reader-article`): Kategori + renk spektrum boncukları (`.reader-spectrum`) + keşif rozeti, `#reader-title` (`--text-h2`), sol aksan çubuklu `.reader-quote` italik alıntı, 3 sütunlu `.reader-telemetry` veri kartları, ve `.reader-body` gövdesi.
  4. `.reader-nav`: `Önceki` / `Sonraki` butonları (`min-height: 44px`), ortada aktif heykeli gösteren genişleyen nokta göstergesi (`.reader-pager-dot.is-active`, `::before` ile `>= 44px` dokunma alanı) ve `01 / 03` sayacı.

---

## 6. Hareket Sistemi (Motion Design)

### 6.1 Süreler ve Easing Tokenları

```css
:root {
  --dur-instant: 140ms;
  --dur-fast: 240ms;
  --dur-base: 380ms;
  --dur-slow: 680ms;
  --dur-reveal: 860ms;

  --ease-expo: cubic-bezier(0.16, 1, 0.3, 1);     /* Ana editoryal çıkış */
  --ease-spring: cubic-bezier(0.22, 1, 0.36, 1); /* Mikro etkileşim & press */
  --ease-linear: linear;                         /* Scroll-driven çubuklar */
}
```

### 6.2 Animasyon Kuralları ve Performans

- **Yalnızca GPU Kompozit Özellikler:** Hareketlerde yalnızca `transform` ve `opacity` animasyonu kullanılır. Büyük listelerde/kart ızgaralarında pahalı `filter: blur()` reveal'dan kaçınılır:
  ```css
  [data-reveal] {
    opacity: 0;
    transform: translateY(16px);
    transition:
      opacity var(--dur-reveal) var(--ease-expo),
      transform var(--dur-reveal) var(--ease-expo);
  }
  [data-reveal].is-visible {
    opacity: 1;
    transform: translateY(0);
  }
  ```
- **Stagger Gecikmeleri:** `[data-reveal-delay="1"]` (`70ms`), `"2"` (`140ms`), `"3"` (`210ms`).
- **View Transitions API (Progressive Enhancement):** SPA rota geçişlerinde (`/` ↔ `/blog` ↔ `/blog/<slug>`) tarayıcı destekliyorsa ve `prefers-reduced-motion: reduce` aktif değilse `document.startViewTransition(...)` kullanılır:
  ```css
  ::view-transition-old(root) {
    animation: mielViewOut 220ms var(--ease-expo) both;
  }
  ::view-transition-new(root) {
    animation: mielViewIn 320ms var(--ease-expo) both;
  }
  @keyframes mielViewOut {
    to { opacity: 0; transform: translateY(-4px); }
  }
  @keyframes mielViewIn {
    from { opacity: 0; transform: translateY(8px); }
  }
  ```
- **Hover / Press Mikro Etkileşimleri:**
  - `.journal-card`: Hover'da `translateY(-4px)`, aktif basmada (`:active`) `scale(0.99)`.
  - `.sculpture-caption-btn` ve `.tag-pill`: Hover'da `translateY(-2px)` (manyetik imleç offset'i `--mx`/`--my`), aktif basmada `scale(0.965)` (`var(--dur-instant)`).
  - `.arrow-circle`: Çift ok kayma animasyonu (`translate(11px, -11px)` / `translate(0, 0)`).
  - `.brand-glyph`: Hover'da `rotate(90deg) scale(1.16)`.
- **`prefers-reduced-motion: reduce` Karşılıkları:**
  - `[data-reveal]`, `.editorial-thread`: `opacity: 1 !important; transform: none !important; transition: none !important;`.
  - `gentleFloat`, `railDotPulse`, `scrollLineBreathe` animasyonları: `animation: none !important;`.
  - View Transitions: JS katmanında `prefersReducedMotion` true ise atlanır (`::view-transition-*` `animation: none`).
  - `html { scroll-behavior: auto; }`.
  - `OrbEngine`: Tek statik kare çizip `requestAnimationFrame` döngüsünü durdurur.

---

## 7. Erişilebilirlik Standartları (WCAG 2.1 AA+)

1. **Kontrast Doğrulaması:**
   - Saf `#FFFFFF` üzerinde `--ink` (`19.7:1`), `--ink-secondary` (`11.8:1`) ve `--ink-muted` (`6.9:1`) tüm metin boyutlarında AA/AAA barajını geçer.
   - Aksan renkli metinler ve linkler `#FFFFFF` üzerinde yalnızca koyulaştırılmış `--accent-ink` tonuyla (`>= 4.5:1`) yazılır.
2. **Dokunma Hedefleri (`>= 44x44px`):**
   - Tüm butonlar, nav bağlantıları, etiket filtreleri, pager noktaları (`::before` sanal alan genişletmesiyle), paylaşım butonları ve kapatma ikonları en az `44x44px` etkileşim alanına sahiptir.
3. **Klavye Gezintisi ve Odak Halkası:**
   - `:focus-visible { outline: 2px solid rgba(var(--accent-rgb), 0.85); outline-offset: 3px; border-radius: 8px; }` (kapsül ve yuvarlak butonlarda `border-radius: 999px`).
   - `.skip-link` (`İçeriğe geç`) sayfa başında ilk odaklanan öğedir.
   - SPA rota değişimlerinde odak yeni görünümün ana başlığına veya görünüm köküne (`tabindex="-1"`, `focus({ preventScroll: true })`) taşınır.
   - `#reader-modal` açıldığında son odaklanan eleman saklanır, `Escape` ile kapanır ve odak geri iade edilir; `ArrowLeft`/`ArrowRight` ile heykeller arası geçiş yapılır.
4. **Semantik Yapı ve Canlı Bölgeler:**
   - Her görünümden (`/` veya `/blog` veya `/blog/<slug>`) ekranda yalnızca **tek bir görünür `<h1>`** bulunur; diğer bölüm başlıkları `<h2>`/`<h3>` hiyerarşisini izler.
   - Etiket filtrelerinde `aria-pressed`, aktif navigasyonda `aria-current`, koordinat/link/kod kopyalama ve filtre sonuçlarında `aria-live="polite"` bildirimleri kullanılır.
5. **Yüksek Kontrast Modu (`@media (forced-colors: active)`):**
   - Gradient metinler (`background-clip: text`) `color: CanvasText; background: none;` olarak sıfırlanır.
   - Buzlu cam kartlar, kapsül nav, telemetri hücreleri, etiketler ve aksan noktaları `1px solid CanvasText` kenarlık alır (`forced-color-adjust: none` yalnızca renkli spektrum noktaları için).
