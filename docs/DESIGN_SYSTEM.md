# Miel — Tasarım Sistemi Spesifikasyonu (`docs/DESIGN_SYSTEM.md`)

**Sürüm:** 2.3 (Dengeli Mimari Yerleşim & Etkileşimli 3D Fizik)  
**Hazırlayan:** UI/UX & Brand Designer  
**Referanslar:** `GEMINI.md`, `public/src/styles/main.css`, `public/src/config.js`  
**Hedef Ortam:** Sıfır harici CSS/JS bağımlılığı · Saf Vanilla CSS Custom Properties · `#FFFFFF` Tuval

---

## 1. Marka Estetiği ve Minimalist Görsel Bütçe Kuralları

Miel 2.2, iki dünyayı tek bir saf beyaz (`#FFFFFF`) yüzey üzerinde sade ve gürültüsüz biçimde birleştirir: **sessiz bir 3D ışık heykeli galerisi** ve **Ege Yazgaç'ın teknik tasarım-mühendislik yayını (Journal)**.

1. **Saf Beyaz Tuval (`#FFFFFF`) ve Yüzey Bütünlüğü:** Sayfa zemini (`html`, `body`, `<meta name="theme-color">`) her zaman `#FFFFFF` (`rgb(255, 255, 255)`) kalır. Koyu/obsidyen kart blokları, arka plan aurora/mesh katmanları, SVG teknik ızgaraları ve çok renkli spektrum ayırıcıları kullanılmaz; derinlik yalnızca cömert boşluk (*whitespace*) ve `1px` nötr *hairline* çizgilerle kurulur.
2. **Temiz Görsel Yüzey:** 3D WebGL sahneleri ve Journal kapak `<canvas>` öğeleri üzerine yüzen rozet, okuma süresi kapsülü, renk boncuğu veya sayı filigranı yerleştirilmez.
3. **Metadata ve Aksiyon Üst Sınırı:** Her heykel bloğu ve Journal kartında tek bir meta satırı (`<= 3` öğe) ve tek bir ana aksiyon bulunur; aynı veri (koordinat, sıra numarası, başlık) aynı blok içinde iki kez tekrarlanmaz.
4. **Tek Tip Bileşen Dili:** Aynı listede/ızgarada birden fazla dekoratif kart varyantı (`tinted`, *bento split*, filigran, renkli gradyan çerçeve, ağır gölge) yerine tek, tutarlı ve yalın bir kart yapısı uygulanır.
5. **Hareket Disiplini:** 3D WebGL hareketine ek sürekli döngüsel CSS animasyonları (`float`, `pulse`, renk kayması), dekoratif kaydırma paralaksı ve manyetik imleç takibi eklenmez; yalnızca sakin hover, odak ve reveal geçişleri yer alır.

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
  --container-max: 1120px;
  --container-pad: clamp(16px, 4vw, 32px);
  --nav-height: 72px;
}

.container {
  width: min(100% - (var(--container-pad) * 2), var(--container-max));
  margin-inline: auto;
}
```

- **Ana Vitrin Akışı:** `.container` içinde merkezlenmiş veya masaüstünde sol/sağ *split* düzeninde 3D heykel sahneleri + yalın künye. `390px` mobilde iç genişlik `358px` olarak sabitlenir (`scrollWidth <= 390`).
- **Journal Kart Izgarası (`.journal-grid`):**
  - Mobil (`< 768px`): `1fr`.
  - Tablet (`768px–1023px`): `repeat(2, minmax(0, 1fr))`.
  - Desktop (`>= 1024px`): `repeat(3, minmax(0, 1fr))`, `gap: clamp(22px, 3vw, 32px)`. Tüm kartlar eşit boyutlu ve tek tip yapıdadır.
- **Makale Düzeni Izgarası (`.article-layout`):**
  - Mobil & Tablet (`< 1024px`): Tek sütun (`1fr`); gövde `max-width: 65ch`, üstte katlanabilir `<details>` TOC.
  - Desktop (`>= 1024px`): `grid-template-columns: minmax(0, 1fr) 232px; gap: 64px; align-items: start;`.
- **Ege Yazgaç Tanıtım Izgarası (`.about-grid`):**
  - Mobil (`< 768px`): `1fr`, `gap: clamp(32px, 5vw, 64px)`.
  - Tablet+ (`>= 768px`): `grid-template-columns: minmax(0, 1.05fr) minmax(0, 0.95fr);`.

### 4.3 Kırılım Noktaları (Breakpoints)

Mobil öncelikli (`mobile-first`) yaklaşım esastır:

| İsim | Genişlik | Medya Sorgusu | Temel Davranış Değişiklikleri |
| :--- | :--- | :--- | :--- |
| **Mobile Base** | `390px` *(ve altı)* | Varsayılan (`0–767px`) | Tek sütunlu tüm gridler; `.container` `16px` yan boşluk; tüm dokunma hedefleri `>= 44x44px`; TOC akordeon. |
| **Tablet** | `768px` | `@media (min-width: 768px)` | `.journal-grid` 2 sütun; `.about-grid` 2 sütun; `.article-pager` 2 sütun; modal kenar boşlukları genişler. |
| **Desktop** | `1024px` | `@media (min-width: 1024px)` | `.journal-grid` 3 sütun; heykel vitrini alternatif *split* ızgarası; `.article-layout` 2 sütun (gövde + sticky TOC). |

---

## 5. Bileşen Spesifikasyonları

### 5.1 Üst Navigasyon (`.top-nav-bar`) ve Okuma Çizgisi

- **Konum ve Davranış:** `position: sticky; top: 0; z-index: 60; height: var(--nav-height); background: rgba(255, 255, 255, 0.92); border-bottom: 1px solid transparent;`.
  - Kaydırma başladığında (`body.is-scrolled`, eşik `24px`) `backdrop-filter: blur(12px)` ve `border-bottom-color: var(--hairline)` devreye girer (ek gölge veya çok renkli alt çizgi kullanılmaz).
- **Makale Okuma Çizgisi:** `.scroll-spectrum-track` varsayılan olarak gizlidir; yalnızca tekil makale (`/blog/<slug>`, `.is-article`) görünümünde `2px` ince çizgi olarak `--post-accent` renginde okuma ilerlemesini gösterir.
- **İçerik Yerleşimi (`.nav-inner`):**
  - **Sol — Marka İmi (`.brand-mark`):** `href="/"` SPA linki. 4 köşeli yıldız `.brand-glyph` (`13×13px`) + `Miel` serif wordmark. Dokunma hedefi `min-height: 44px; min-width: 44px;`.
  - **Sağ — Düz Tipografik Nav (`.index-nav`):** Kutu/kapsül çerçeve olmadan **Vitrin** (`/#vitrin`), **Journal** (`/blog`), **Hakkında** (`/#hakkinda`) bağlantıları (`min-height: 44px`). Aktif rota koyu `--ink` metin ve ince `1.5px` alt çizgi ile gösterilir.

### 5.2 Anıtsal Hero (`#kepler-442b`) ve Galeri Dizin Şeridi

- **Yapı:** `min-height: clamp(600px, calc(100svh - var(--nav-height)), 820px); justify-content: space-between; background: var(--bg);` — ilk ekranı tam doldurur, alt bölüm kesilmez.
- **3D Porselen Kemer Sahnesi (`.crown-canvas-stage`):** Üst kenarda konumlanan, sürüklenebilir/scroll tepkili `<canvas>` konteyneri (`[data-open-note="kepler-442b"]`).
- **Tipografi & Aksiyonlar (`.hero-overlay-copy`):**
  1. `<h1>` (`.miel-hero-wordmark`): Yalın `Miel` başlığı.
  2. Alt başlık (`.hero-serif-subtitle`): *"Işık, form ve sessizlik."*
  3. Bağlam metni (`.hero-lead`): Tek kısa cümle.
  4. Çift Sade Aksiyon (`.hero-actions`): `Kepler-442b ↗` (`.hero-action-btn`) ve `Journal →` (`.text-action-link`).
- **Mimari Dizin Şeridi (`.hero-index-bar`):** İlk ekran tabanında yer alan 4 sütunlu (mobilde 2×2) `1px` hairline ızgara; 4 esere (`01..04`) hızlı geçiş sağlar.

### 5.3 3D Heykel Vitrini (`#vitrin`)

- **Vitrin Başlık Şeridi (`.showcase-header`):** Sol tarafta `VİTRİN · 04 ESER` + `3D ışık formları` başlığı, sağ tarafta kısa GLSL/etkileşim açıklaması (`.showcase-lead`).
- **Her Heykel Sahnesi (`.sculpture-band`):** `#aurelia-ix` (sahne sol), `#nyx-901` (sahne sağ) ve `#lyra-7c` (sahne sol) alternatif 2 sütunlu *split* düzeninde `1px solid var(--hairline)` üst çizgiyle ayrılır; mobilde sahne daima üstte yer alır.
  - **Porselen Galeri Nişi (`.sculpture-stage-surface`):** `--surface-plinth` (`#FAFBFD`) zemin, `1px solid var(--hairline)` çerçeve; işaretçi sürüklemesi (drag + momentum eylemsizliği) ve viewport scroll derinliği doğrudan `OrbEngine` WebGL uniform'larına (`uOrbit`, `uScroll`, `uHover`) bağlanır.
  - **Künye Sütunu (`.sculpture-editorial-col`):** Tek meta satırı (`02 / 04 · TUTULMA UFKU`), eser başlığı (`<h3>`), zenginleştirilmiş tek cümle anlatım, `1px` hairline çizgili 3 sütunlu `.sculpture-specs` teknik şeridi ve tek `Detayları incele ↗` (`.sculpture-open-link`) düğmesi.
  - Nyx-901'de ince yörünge çemberleri (`.orbital-rings-svg`) ve merkezdeki `Sessiz / Yörünge` tipografisi korunur.

### 5.4 Journal Kartı + Üretken 3D Kapak (`[data-journal-card]`)

Ana sayfa `#journal` teaser'ında ve `/blog` dizininde kullanılan tek tip kart sözleşmesi:

- **Kök Eleman:** `<a href="/blog/<slug>" class="journal-card" data-journal-card>`
- **Üretken 3D Kapak Alanı (`.journal-card-media`):** `aspect-ratio: 16 / 10`; içinde **yalnızca** `<canvas class="journal-cover-canvas" aria-hidden="true">` yer alır (üzerinde rozet, sayı veya renk boncuğu bulunmaz).
- **İçerik Alanı (`.journal-card-body`):**
  - Tek meta satırı: `Ana Etiket · Tarih · X dk` (`mono-meta muted`).
  - Başlık: `h3.journal-card-title`.
  - Özet (`dek`): `p.journal-card-dek` (2 satır `-webkit-line-clamp: 2`).

### 5.5 Journal Teaser (`#journal`) ve Journal Dizini (`/blog`, `[data-journal-view="index"]`)

- **Izgara (`.journal-grid`):** Mobilde `1` sütun, tablette `2` sütun, masaüstünde (`>= 1024px`) `3` eşit sütun (Bento/tinted/filigran varyantları kullanılmaz).
- **Journal Dizini (`/blog`):** Çerçevesiz 2 sütunlu dengeli üst başlık (sol `JOURNAL · EGE YAZGAÇ` + `<h1>Journal</h1>`, sağ açıklama), alt çizgili yatay editoryal sekme tipi `.tag-filter-bar` (`.tag-pill`, `min-height: 44px`, mobilde yatay kaydırmalı) ve ekran okuyucu canlı durumu (`aria-live="polite"`).

### 5.6 Makale Düzeni (`/blog/<slug>`, `[data-journal-view="article"]`)

- **Okuma İlerleme Çubuğu:** Yalnızca makale görünümünde `.is-article` sınıfı ile `--post-accent` renginde aktifleşir.
- **Üst Alan (`.article-hero`):** `← Journal'a dön` linki, etiketler ve meta satırı, `<h1>` başlık, `dek` özeti ve temiz `1px solid var(--hairline)` çerçeveli `.article-cover-stage` `<canvas>` (üzerinde alt şerit rozeti bulunmaz).
- **Gövde (`.article-body`, `max-width: 65ch`):**
  - Düz `p`, `h2` (ek numara rozeti yok), ince sol çizgili `quote` (kutu/arka plan yok), `list` ve açık kâğıt zeminli (`--surface-code: #F6F7FA`) minimal `code` bloğu (`dil + Kopyala`).
  - Sağ sütunda sticky `.article-toc` (mobilde `<details class="article-toc-mobile">` akordeonu).
- **Alt Şeritler:** İnce üst ayırıcı çizgilerle ayrılmış yalın `.share-bar`, monogramsız `.article-author-box` ve `.article-pager` (`Önceki / Sonraki`).

### 5.7 Ege Yazgaç Tanıtım Bölümü (`#hakkinda`)

- **Düzen (`.about-section`):** `#journal` sonrasında `border-top: 1px solid var(--hairline)` ile ayrılır.
- **Sol Sütun:** `HAKKINDA`, `<h2>Ege Yazgaç</h2>`, 2 kısa biyografi paragrafı ve gerçek iletişim bağlantıları (`GitHub ↗` -> `https://github.com/miellegit`, `E-posta ↗` -> `mailto:merhaba@miel.design`).
- **Sağ Sütun (`.studio-principles-card`):** Saf beyaz (`#FFFFFF`) çerçevesiz düzen; `1px solid var(--hairline)` yatay çizgilerle ayrılmış 3 mimari ilke (`01`, `02`, `03`).

### 5.8 Footer (`.site-footer`)

- Düz `1px solid var(--hairline)` üst kenarlık üzerinde 3 yalın grup: `Miel · Ege Yazgaç · 2026`, dahili rota bağlantıları (`Ana Sayfa`, `Vitrin`, `Journal`, `Hakkında`) ve gerçek dış bağlantılar (**GitHub**, **E-posta**). Tüm hedefler `min-height: 44px`.

### 5.9 Dossier Okuyucu Modalı (`#reader-modal`)

- Saf `#FFFFFF` kâğıt sheet: sade `.reader-top-bar` (`01 · KEPLER-442b`, çerçevesiz kopyalanabilir koordinat, `44×44px` `#reader-close`), kategori + düz tipografik tarih, `#reader-title`, sol ince aksan çizgili `.reader-quote`, tek yatay hairline şeritli 3 sütun `.reader-telemetry`, `.reader-body` ve `Önceki / Sonraki` gezintisi.

---

## 6. Hareket Sistemi (Motion Design)

- **Etkileşimli 3D WebGL Fiziği (`OrbEngine`):** `mode 0..3` heykellerinde işaretçi sürükleme (`uOrbit`) + sönümlü eylemsizlik, hover optik derinliği (`uHover`) ve viewport kaydırma açısı (`uScroll`) doğrudan GPU shader'ında akıcı biçimde işlenir; ek sürekli döngüsel CSS animasyonu veya DOM paralaksı kullanılmaz.
- **Sakin Giriş ve Hover:** Yalnızca `transform` ve `opacity` kullanılır (`[data-reveal]`, kart hover'da `translateY(-3px)`).
- **View Transitions API:** SPA geçişlerinde destekleyen tarayıcılarda kısa opaklık geçişi (`180ms` / `260ms`) uygulanır.
- **`prefers-reduced-motion: reduce`:** Tüm CSS transition, 3D sürükleme/scroll döngüsü ve View Transitions devre dışı bırakılır; `OrbEngine` tek statik kare çizer.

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
