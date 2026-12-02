# Miel — Yeniden Tasarım Ürün & Mimari Brifi (`docs/REDESIGN_BRIEF.md`)

**Sürüm:** 2.0 (Tam Yeniden Tasarım)  
**Sahip / Yazar:** Ege Yazgaç (`https://miel-archive.egeyazgac2006.workers.dev`)  
**Hazırlayan:** CEO / Product Lead  
**Kapsam:** Tüm ürün, tasarım, içerik, 3D/WebGL, frontend, SEO, DevOps ve QA ekibi için tek bağlayıcı referans belgesi.

---

## 1. Vizyon ve Konumlandırma

**Miel**, Ege Yazgaç'ın gerçek zamanlı 3D WebGL grafik programlama (`creative coding`, GLSL shader), tipografik arayüz zanaatı (`design system`) ve uçtan uca modern web mühendisliğini (`edge computing`) bir araya getirdiği kişisel dijital stüdyosu, heykel galerisi ve teknik yayın alanıdır.

### Marka Dengesi: Miel + Ege Yazgaç
- **Miel (Sanat ve Işık Markası):** Saf beyaz (`#FFFFFF`) tuval üzerinde nefes alan, sıfır harici çalışma zamanı bağımlılığına sahip, sessiz ama yüksek kontrastlı bir dijital galeri kimliği.
- **Ege Yazgaç (Mimar ve Yazar):** Miel'in arkasındaki üretici, *design engineer* ve **Journal**'ın tek yazarı. Galeri eserleri *"ne ürettiğini"*, Journal ise *"nasıl düşündüğünü, hangi matematik ve mühendislik kararlarıyla inşa ettiğini"* ortaya koyar.
- **Konumlandırma Cümlesi:** *"Saf beyaz üzerinde gerçek zamanlı 3D ışık heykelleri ve Ege Yazgaç'ın tasarım-mühendislik günlüğü."*

### Değişmez Kimlik Çekirdeği
1. **Saf Beyaz Zemin (`#FFFFFF`):** `body` arka planı her zaman `rgb(255, 255, 255)` ve `<meta name="theme-color" content="#FFFFFF">` kalır.
2. **Miel Markası ve Yıldız İmgesi:** Minimalist editoryal serif + monospace ikiliği korunur ve daha olgun bir tipografik hiyerarşiye taşınır.
3. **Mevcut 3D WebGL Heykeller Korunur:** `mode 0` (**Kepler-442b**), `mode 1` (**Aurelia IX**) ve `mode 2` (**Nyx-901**) silinmez veya bozulmaz; mevcut görsel kaliteleri korunarak geliştirilebilir ve istenirse `mode 3` (**Lyra-7c**) ile genişletilir.
4. **Sıfır Harici Bağımlılık & Katı Güvenlik:** Three.js, GSAP, Tailwind veya harici JS CDN yoktur. Her şey vanilla ES Modules, CSS, SVG ve saf GLSL shader'larla çalışır.

---

## 2. Hedef Kitle

| Segment | Kimler? | Sitede Ne Arar? | Dönüşüm / Çıktı |
| :--- | :--- | :--- | :--- |
| **1. Design Engineer & Creative Developer'lar** | WebGL/GLSL, shader sanatı, sıfır-bağımlılıklı frontend mimarisi ile ilgilenen mühendisler | Paylaşımlı WebGL motorunun nasıl çalıştığı, performans teknikleri, Journal kod örnekleri | Journal yazılarını okuma, paylaşma, GitHub reposunu inceleme |
| **2. Tasarım & Teknoloji Liderleri / İş Verenler** | Stüdyo kurucuları, ürün direktörleri, potansiyel müşteriler ve ekip liderleri | Estetik tutarlılık, mikro-etkileşim kalitesi, erişilebilirlik ve üretim mühendisliği disiplini | Ege Yazgaç profilini inceleme, e-posta ile iletişime geçme |
| **3. Edge & Web Performans Topluluğu** | Cloudflare Workers, katı CSP ve hafif SPA mimarileri üzerine çalışan geliştiriciler | Sıkı güvenlik başlıkları altında çalışan Client-Side Routing, hızlı ilk boyama, sıfır layout shift | Teknik yazıları inceleme ve referans alma |

---

## 3. Bilgi Mimarisi (Information Architecture)

Site **Client-Side History API** (`pushState` + `popstate`) tabanlı tekil bir uygulama kabuğu (`public/index.html`) olarak çalışır. `worker/index.js` uzantısız tüm yolları (`/blog`, `/blog/<slug>`) doğrudan `index.html`'e yönlendirir; bu nedenle tüm asset yolları mutlak (`/src/...`) olmalıdır.

### Sayfa ve Rota Haritası

```text
/                       → Ana Sayfa (Galeri + Journal Teaser + Ege Yazgaç + Footer)
/blog                   → Journal Dizini (Tüm yazılar, etiket filtresi, üretken 3D kapaklar)
/blog/<slug>            → Journal Yazı Sayfası (Tam makale, üretken 3D kapak, paylaşım, önceki/sonraki)
/blog/<bilinmeyen>      → Zarif "Yazı bulunamadı" durumu ([data-journal-notfound])
#reader-modal (overlay) → Mevcut Heykel Dossier Okuyucu (her heykel tetikleyicisiyle açılır)
```

### A) Ana Sayfa (`/`) — Bölümler Sırasıyla

1. **Üst Navigasyon (`.top-nav-bar`):**
   - Marka imi (Miel yıldız ikonu + wordmark, `/` ana sayfaya döner), ana rota bağlantıları (**Vitrin**, **Journal**, **Hakkında**) ve sayfa içi durum/aksan göstergesi.
   - Yeni tasarımda `sticky` veya kaydırma duyarlı *frosted-glass* davranış kullanılabilir (IT/DevOps doğrulama betikleri buna göre güncellenecektir); `.top-nav-bar` sınıf adı mutlaka korunur.
2. **Bölüm 1 — Anıtsal Hero (`#hero` / `#kepler-442b` taç sahnesi):**
   - Üst kenarda süzülen `mode 0` **Kepler-442b (Porselen Kemer)** 3D WebGL sahnesi, anıtsal `Miel` başlığı, editoryal alt başlık (*"Işık, form ve sessizlik"* yaklaşımının yenilenmiş yorumu), kısa bağlamsal tanıtım ve çift aksiyon alanı (Kepler-442b dossier'ini açma `[data-open-note="kepler-442b"]` + Journal'a/Vitrine akış).
3. **Bölüm 2 — 3D Heykel Vitrini (`#vitrin` / `#kepler-442b`, `#aurelia-ix`, `#nyx-901`, opsiyonel `#lyra-7c`):**
   - Mevcut 3 heykeli (`Kepler-442b`, `Aurelia IX`, `Nyx-901`) ve opsiyonel `mode 3` (`Lyra-7c`) eserini öne çıkaran modern galeri vitrini.
   - Sahne + editoryal indeks + interaktif bilgi kartları/telemetri önizlemesi ile ziyaretçi her esere dokunabilir; her eserde `[data-open-note="<id>"]` tetikleyicisi yer alır ve tıklandığında zenginleştirilmiş `#reader-modal` açılır.
4. **Bölüm 3 — Journal Teaser (`#journal`):**
   - Ege Yazgaç'ın **Journal**'ından en güncel 3 yazıyı sergileyen editoryal/asimetrik kart ızgarası.
   - Her kart `[data-journal-card]` (`<a href="/blog/<slug>">`) olarak render edilir; üzerinde `orbEngine` tarafından `shape: "journal-cover"` ile çizilmiş üretken 3D kapak `<canvas>`'ı, tarih, okuma süresi, etiket, başlık ve `dek` yer alır.
   - Alt kısmında `/blog` dizinine giden `"Tüm yazıları keşfet →"` aksiyonu bulunur.
5. **Bölüm 4 — Kısa 'Ege Yazgaç' Tanıtımı (`#hakkinda`):**
   - Miel'in arkasındaki yaratıcı Ege Yazgaç'ın kısa, net ve özgün portre bölümü: tasarım ve shader mühendisliği yaklaşımı, temel ilkeler (*sıfır bağımlılık, saf tipografi, paylaşımlı WebGL*), kısa yetkinlik etiketleri (`Creative Coding`, `GLSL Shaders`, `Design Systems`, `Edge Architecture`) ve doğrudan iletişim/GitHub bağlantıları.
6. **Bölüm 5 — Footer (`.site-footer`):**
   - Saf beyaz zeminle uyumlu, havadar kapanış bölümü.
   - İçerik: Miel marka imi, dahili rota linkleri (Ana Sayfa, Heykeller, Journal, Hakkında), gerçek dış bağlantılar (**GitHub**: `https://github.com/miellegit`, **E-posta**: `mailto:merhaba@miel.design`) ve telif/yıl satırı. Sahte sosyal medya hesabı kesinlikle bulunmaz.

### B) Journal Dizini (`/blog`) — `[data-journal-view="index"]`
- Üstte editoryal başlık (`Journal`), yazar alt satırı (*Ege Yazgaç*), `JOURNAL_META.description` ve toplam yazı sayacı.
- İstemci tarafı **etiket (tag) filtresi** ("Tümü", "Creative Coding", "Shader", "Design System" vb. — URL query veya erişilebilir `aria-pressed` buton durumu ile).
- Yeniden eskiye sıralı `[data-journal-card]` kart ızgarası; her kartta `orbEngine` üretken 3D kapak canvas'ı, okuma süresi (`dk okuma`), tarih ve özet yer alır.

### C) Journal Yazı Sayfası (`/blog/<slug>`) — `[data-journal-view="article"]`
- Üst şerit: `"← Journal'a dön"` (`/blog`), okuma ilerleme göstergesi, etiketler, yayın tarihi ve okuma süresi.
- Başlık alanı: `[data-journal-article-title]` (`<h1>`), `dek`, yazar bilgisi (**Ege Yazgaç**), ve geniş en-boy oranlı `orbEngine` üretken 3D kapak sahnesi (`shape: "journal-cover"`).
- Makale gövdesi: `JOURNAL_POSTS[].body` içindeki `p`, `h2`, `quote`, `list` ve `code` bloklarını rafine editoryal tipografiyle render eder (`code` bloklarında dil etiketi ve tek tıkla kopyala desteği önerilir).
- Yazı sonu: **Paylaşım çubuğu** (Web Share API desteği varsa yerel paylaşım, bağlantıyı kopyala butonu, X ve LinkedIn *share-intent* URL'leri), yazar kartı ve **Önceki / Sonraki Yazı** gezintisi.
- Bilinmeyen `<slug>` durumunda `[data-journal-notfound]` görünümü: Türkçe açıklayıcı mesaj (*"Aradığınız yazı bulunamadı"*), `/blog` dizinine ve `/` ana sayfaya yönlendiren butonlar.

---

## 4. Her Bölümün Amacı

| Bölüm / Görünüm | Stratejik Amaç | Kullanıcıya Bıraktığı His |
| :--- | :--- | :--- |
| **Üst Navigasyon** | Galeri, Journal ve Ege Yazgaç arasında tek tıkla yön bulma | Hafif, kontrolü elinde tutan, kaydırmada bile okunaklı |
| **Hero & Kepler-442b** | İlk saniyede Miel'in beyaz tuval + 3D ışık estetiğini kanıtlama | Müze sessizliği, anıtsal tipografi, davetkâr derinlik |
| **Heykel Vitrini** | Gerçek zamanlı WebGL heykelleri etkileşimli ve dossier bağlantılı sunma | Merak uyandıran, dokunsal, bilimsel ama şiirsel |
| **Dossier Modalı (`#reader-modal`)** | Her heykelin hikâyesini, spektrumunu ve telemetrisini derinleştirme | Odaklı, dergi sayfası kalitesinde inceleme deneyimi |
| **Journal Teaser (`#journal`)** | Sitenin aktif bir teknik/tasarım yayınına sahip olduğunu gösterme | Güncel, entelektüel, üretken 3D kapaklarla bütünleşik |
| **Ege Yazgaç Tanıtımı** | Eserleri kişisel marka ve iş birliği niyetiyle ilişkilendirme | Samimi, kendinden emin, mühendislik ve tasarım dengesi |
| **Journal Dizini (`/blog`)** | Arşivi etiketlere göre keşfetme ve okuma seçimi yapma | Düzenli, nefes alan, kolay taranabilir yayın kataloğu |
| **Yazı Sayfası (`/blog/<slug>`)** | Derin teknik Türkçe içeriği sürtünmesiz okutma ve paylaşmayı kolaylaştırma | Yayıncılık standardında okuma konforu |
| **Footer** | Temiz kapanış, gerçek iletişim ve yasal/telif bütünlüğü | Net, güvenilir, gereksiz kalabalıktan arındırılmış |

---

## 5. 'Wow' Anları ve Hareket Konsepti

### Temel 'Wow' Anları
1. **Tek Motor, İki Dünya (Heykeller + Üretken Blog Kapakları):** Aynı `OrbEngine` offscreen WebGL context'i hem gezegen heykellerini hem de Journal kartlarının ve makale üstlerinin benzersiz `seed` + `colors` parametreli 3D kapaklarını çizer. Ziyaretçi hiçbir statik stok görsel görmez; tüm kapaklar canlı matematikten doğar.
2. **Bölüm Duyarlı Aksan Spektrumu:** Sayfa kaydırıldıkça ve yeni heykellere/yazılara geçildikçe `--accent` ve `--accent-rgb` token'ları yumuşakça evrilir; kenar göstergeleri, odak halkaları ve kart vurguları aktif formun ışık paletine uyum sağlar.
3. **Eylemsiz İşaretçi Fiziği (Pointer Inertia) & Paralaks:** Masaüstünde fare hareketleri heykellerin ve kapakların `uTilt` ışık açısını yumuşak eylemsizlikle büker; etiket kapsülleri hafif manyetik çekimle tepki verir.
4. **Sıfır-Yenilemeli SPA Rota Akışı:** `/` → `/blog` → `/blog/<slug>` geçişleri `pushState` ile anlık gerçekleşir; görünüm değişirken WebGL döngüsü yalnızca görünür canvas'ları aktif tutarak akıcılığı korur.

### Hareket Konsepti ve Kurallar
- **Zamanlama:** Editoryal `cubic-bezier(0.16, 1, 0.3, 1)` (expo out) ve yaylı mikro-tepkiler (`cubic-bezier(0.22, 1, 0.36, 1)`).
- **Performans Bütçesi:** Yalnızca `transform` ve `opacity` animasyonları (mümkün olduğunda `filter: blur()` yalnızca kısa girişlerde). Offscreen WebGL `IntersectionObserver` ile görünmeyen canvas'larda çizimi durdurur; sayfa arka plandayken `document.hidden` ile `rAF` tamamen durur.
- **Erişilebilir Hareket:** `prefers-reduced-motion: reduce` aktifken tüm `[data-reveal]` elemanları anında görünür, float/pulse animasyonları durur ve WebGL tek statik kare render eder.

---

## 6. Başarı Kriterleri (Ölçülebilir)

| Kategori | Ölçüt | Hedef Değer |
| :--- | :--- | :--- |
| **Güvenlik & Altyapı** | `npm run verify` ve `npm run deploy:dry-run` | 0 hata, CSP ihlali yok (inline `<script>` / `onclick` = 0) |
| **Tarayıcı QA (Desktop & Mobil)** | `npm run qa` (`1280x800` ve `390x844`) | 0 console error, 0 page error, 0 HTTP >= 400 |
| **Görsel Kimlik** | `body` arka planı ve tema rengi | `rgb(255, 255, 255)` ve `#FFFFFF` |
| **Mobil Uyum** | `390px` genişlikte yatay taşma | `scrollWidth <= 390` (0px taşma) |
| **Rota Kapsamı** | `/`, `/blog`, `/blog/<slug>`, `/blog/olmayan` | Tümü istemci tarafı + doğrudan URL yüklemesinde 200 & doğru DOM kancası |
| **WebGL Kalitesi** | Görünür tüm `<canvas>` elemanları | `width > 0`, `height > 0`, non-zero piksel çizimi |
| **Erişilebilirlik** | Dokunma hedefi & klavye | Etkileşimli hedefler `>= 44x44px`, `#reader-modal` `Escape` ile kapanır, görünür `:focus-visible` |
| **Performans** | Harici runtime bağımlılığı & CLS | Harici JS/CSS framework = `0 KB`; stabil boyutlu canvas konteynerları |
| **Dosya Hijyeni** | Satır sonları & korunan dosyalar | %100 LF (`\n`); `public/_headers`, `worker/index.js`, `wrangler.jsonc` değişmemiş |

---

## 7. Riskler ve Önlemler

1. **Mevcut Doğrulama Betikleri (`verify-site.mjs`, `qa-browser.mjs`) ile Uyumsuzluk:**  
   *Risk:* Eski `verify-site.mjs` ve `qa-browser.mjs` dosyaları `.top-nav-bar` için `position: absolute` zorunluluğu aramakta ve `qa-browser.mjs` yerel test sunucusu `/blog` gibi uzantısız rotaları `index.html`'e yönlendirmemektedir.  
   *Önlem:* IT/DevOps, `scripts/verify-site.mjs` ve `scripts/qa-browser.mjs` dosyalarını yeni tasarım özgürlüğü (sticky/frosted nav dahil) ve `/blog` SPA rotaları ile uyumlu hale getirir.
2. **Çoklu Üretken 3D Kapak Canvas'ının GPU/CPU Maliyeti:**  
   *Risk:* Ana sayfada heykellere ek 3 Journal kartı ve `/blog` dizininde daha fazla kart aynı anda WebGL kopyalaması isterse düşük güçlü cihazlarda kare hızı düşebilir.  
   *Önlem:* `orbEngine.js`, `IntersectionObserver` ile görünür olmayan canvas'ları çizmez; `journal-cover` modu düşük raymarch/hesaplama adımı kullanır ve `journal.js` görünüm değiştiğinde eski görünümden kalan canvas kayıtlarını `unregister` ile temizler.
3. **Katı CSP (`script-src 'self'`) İhlali:**  
   *Risk:* HTML içine yazılacak herhangi bir inline `<script>` veya `onclick=""` tarayıcıda engellenir.  
   *Önlem:* Yalnızca `type="application/ld+json"` veri bloğu kullanılabilir; tüm olay dinleyicileri modüler JS içinde `addEventListener` ile bağlanır.
4. **Alt Rotada (`/blog/<slug>`) Göreli Yol Kırılması:**  
   *Risk:* `/blog/yazi-adi` URL'sinde tarayıcı doğrudan yenilendiğinde `./src/...` yolları `/blog/src/...` olarak çözümlenir ve 404 alır (`worker/index.js` uzantılı olmayan dosyalar için 404 döner).  
   *Önlem:* HTML, CSS ve JS içindeki tüm kaynak referansları `/` ile başlayan mutlak yollar (`/src/...`, `/favicon.svg`, `/og-image.png`) olmalıdır.
5. **Eski `GEMINI.md` Kurallarının Sonraki Otonom Turlarda Yeni Tasarımı Bozması:**  
   *Risk:* `.github/workflows/autonomous-miel.yml` sonraki otonom turlarda `GEMINI.md` kurallarını okur.  
   *Önlem:* IT/DevOps, `GEMINI.md` ve `AUTONOMOUS_ROADMAP.md` belgelerini bu yeni mimariye (Journal, Ege Yazgaç kimliği, güncellenmiş nav/footer kuralları) göre günceller.
6. **GitHub Bağlantısı Tutarsızlığı:**  
   *Risk:* Mevcut `config.js` içinde `https://github.com` yer almaktadır.  
   *Önlem:* Frontend Engineer `config.js` içindeki GitHub adresini kesin sözleşme olan `https://github.com/miellegit` ile değiştirir.

---

## 8. Rol Bazlı Görev Listesi

| Rol | Sorumlu Olduğu Dosya(lar) | Ana Teslimatlar |
| :--- | :--- | :--- |
| **CEO / Product Lead** | `docs/REDESIGN_BRIEF.md` | Vizyon, bilgi mimarisi, sözleşmeler (A–E), başarı kriterleri, risk analizi ve ekip koordinasyonu. |
| **Designer** | `docs/DESIGN_SYSTEM.md` | Saf beyaz `#FFFFFF` üzerinde tipografi ölçeği, renk/aksan token'ları, layout & grid sistemi, nav/hero/vitrin/Journal/Ege Yazgaç/footer/modal/article/not-found bileşen spesifikasyonları, hareket ve erişilebilirlik standartları. |
| **Content** | `public/src/data/blog.js` | `JOURNAL_META` ve 4–5 özgün, derin, Türkçe gövde içinde doğal İngilizce teknik terimler (*creative coding, shader, design system, motion design, edge computing, developer experience*) kullanan Ege Yazgaç yazısı (`JOURNAL_POSTS`, yeni → eski sıralı). |
| **3D / WebGL Engineer** | `public/src/js/orbEngine.js` | Mevcut `mode 0..2` heykellerinin korunması/inceltilmesi, opsiyonel `mode 3` (`Lyra-7c`) ve `shape: "journal-cover"` üretken kapak shader'ının yazılması, dinamik `unregister`/tembel başlatma/performans optimizasyonu, API'nin `orbEngine.js` başına ve `## WebGL API` başlığı altına yazılması. |
| **Frontend Engineer** | `public/index.html`, `public/src/styles/main.css`, `public/src/js/app.js`, `public/src/js/journal.js`, `public/src/config.js`, `public/src/data/posts.js`, `public/favicon.svg`, yeni `public/src/**` | Yeni ana sayfa + `/blog` + `/blog/<slug>` + `[data-journal-notfound]` SPA yönlendirmesi, tüm QA kancalarının uygulanması, `#reader-modal` korunumu, `https://github.com/miellegit` ve `mailto:merhaba@miel.design` bağlantıları, paylaşım aksiyonları, `44px+` dokunma hedefleri ve `390px` sıfır taşma. |
| **SEO** | `public/index.html` (`<head>`), `public/sitemap.xml`, `public/robots.txt`, `public/og-image.png` | Title/description, Open Graph & Twitter meta etiketleri, `public/og-image.png` üretimi, `application/ld+json` (WebSite, Person: Ege Yazgaç, Blog), `/blog` ve yazı URL'lerini kapsayan `sitemap.xml`, `robots.txt`. |
| **IT / DevOps** | `scripts/*`, `package.json`, `.github/workflows/*`, `GEMINI.md`, `AUTONOMOUS_ROADMAP.md`, `.gitignore` | `verify-site.mjs` ve `qa-browser.mjs` betiklerini yeni tasarım ve SPA rotalarına göre güncelleme (extensionless fallback sunucusu + tüm QA DOM kancaları + nav esnekliği + `blog.js`/`journal.js` kontrolleri), `GEMINI.md` ve yol haritasını senkronize etme. |
| **Social** | `docs/LAUNCH_KIT.md` | Miel 2.0 + Journal lansman metinleri (X, LinkedIn, GitHub README duyuru taslağı, Ege Yazgaç kişisel marka kopyaları — sahte sosyal hesap olmadan). |
| **QA / SPV** | `docs/qa/*` (yalnızca okur + QA raporu yazar) | `npm run verify`, `npm run qa`, Desktop/Mobile ekran görüntüsü ve erişilebilirlik/performans/sözleşme denetim raporları. |

---

## 9. Ekip Sözleşmeleri (A–E)

Tüm ekip üyeleri aşağıdaki sözleşmelere **birebir** uymak zorundadır. Hiçbir zorunlu alan adı, rota veya DOM kancası değiştirilemez.

### Sözleşme A — `public/src/data/blog.js` Veri Yapısı
```js
export const JOURNAL_META = {
  title: "Journal",
  author: "Ege Yazgaç",
  description: "<Türkçe kısa açıklama>"
};

export const JOURNAL_POSTS = [
  {
    slug: "<url-uyumlu-slug>",
    title: "<Türkçe başlık>",
    dek: "<1-2 cümlelik editoryal özet>",
    date: "YYYY-MM-DD",
    readingMinutes: 5,
    tags: ["Creative Coding", "Shader"],
    cover: {
      seed: 1.42, // <number> — orbEngine journal-cover için deterministik tohum
      colors: [
        [r, g, b], // 0..1 arası 4 RGB renk üçlüsü
        [r, g, b],
        [r, g, b],
        [r, g, b]
      ]
    },
    accentColor: "#RRGGBB",
    accentRgb: "r, g, b",
    body: [
      { type: "p", text: "..." },
      { type: "h2", text: "..." },
      { type: "quote", text: "..." },
      { type: "list", items: ["...", "..."] },
      { type: "code", lang: "glsl", text: "..." }
    ]
  }
];
```
- **Sıralama:** `JOURNAL_POSTS` daima **yeni → eski** (`date` azalan) sıralı olmalıdır.
- **Genişletme Notu:** Yukarıdaki alanlar zorunlu çekirdektir; gerekirse ek yardımcı alanlar (ör. opsiyonel `featured: boolean`) eklenebilir ancak mevcut alan adları ve tipleri korunur.

### Sözleşme B — İstemci Tarafı Rotalar & Yönlendirme Modülü
- **Rotalar:**
  - `/` → Ana sayfa (Hero, Heykel Vitrini, `#journal` Teaser, Ege Yazgaç Tanıtımı, Footer)
  - `/blog` → Journal dizini
  - `/blog/<slug>` → Tekil Journal yazısı (bilinmeyen slug için zarif *"Yazı bulunamadı"* görünümü)
- **Modül:** `public/src/js/journal.js` (`public/src/js/app.js` tarafından import edilir).
- **Mekanizma:** History API (`window.history.pushState` + `window.addEventListener("popstate", ...)`). Dahili bağlantılarda (`[data-journal-card]`, nav ve breadcrumb linkleri) tam sayfa yenilemesi yapılmaz; rota değişiminde odak yönetimi (`focus` başlığa veya görünüm konteynerine), scroll başa alma (hash yoksa), `document.title` / `<meta name="description">` / `<link rel="canonical">` güncellemesi ve `orbEngine` canvas kayıt/temizleme döngüsü yönetilir.

### Sözleşme C — QA DOM Kancaları ve Korunan Arayüz Sözleşmesi
- **Journal & Blog Kancaları:**
  - `#journal` — Ana sayfadaki Journal teaser bölümü
  - `[data-journal-card]` — `href="/blog/<slug>"` özniteliğine sahip kart bağlantıları (hem `#journal` içinde hem `/blog` dizininde)
  - `[data-journal-view="index"]` — `/blog` dizin görünümü kök konteyneri
  - `[data-journal-view="article"]` — `/blog/<slug>` tekil yazı görünümü kök konteyneri
  - `[data-journal-article-title]` — Tekil yazı sayfasındaki ana başlık elemanı (`<h1>`)
  - `[data-journal-notfound]` — Bilinmeyen `/blog/<slug>` durumunda gösterilen "Yazı bulunamadı" görünümü
- **Dossier Okuyucu Kancaları (Korunur):**
  - `[data-open-note="<id>"]` — Heykel dossier okuyucusunu açan tetikleyiciler
  - `#reader-modal` — Açıkken `hidden === false` ve `.is-open` sınıfına sahip modal
  - `#reader-title` — Modal içi başlık elemanı
  - `Escape` tuşu ile modal kapanır
- **Görsel / Marka Kancaları (Korunur):**
  - `body` arka plan rengi: `rgb(255, 255, 255)` (`#FFFFFF`)
  - `<meta name="theme-color" content="#FFFFFF">`
  - `.top-nav-bar` sınıfı üst navigasyon çubuğunda korunur
  - Footer içinde gerçek bağlantılar (`GitHub` -> `https://github.com/miellegit` ve `E-posta` -> `mailto:merhaba@miel.design`) bulunur; Instagram veya sahte sosyal hesap yoktur.

### Sözleşme D — Üretken 3D Journal Kapakları (`orbEngine`)
- Journal kartları ve makale üst kapakları `OrbEngine` üzerinden üretken 3D olarak çizilir:
  ```js
  engine.register(canvas, {
    shape: "journal-cover",
    seed: post.cover.seed,
    colors: post.cover.colors,
    // opsiyonel ek parametreler (speed, grain, hoverTarget, interactive vb.)
  });
  ```
- **Genişletme Kuralı:** `orbEngine.js` ayrıca görünürlük dışına çıkan veya SPA rota değişimiyle DOM'dan kaldırılan canvas'lar için temiz bir `unregister(canvas)` (veya otomatik cleanup) sağlamalıdır. Kesin imza 3D/WebGL mühendisi tarafından `public/src/js/orbEngine.js` dosya başına ve bu belgenin sonundaki `## WebGL API` bölümüne yazılacaktır.

### Sözleşme E — Dosya Sahipliği Matrisi (Çakışmasız Paralel Çalışma)
- **CEO:** `docs/REDESIGN_BRIEF.md`
- **Designer:** `docs/DESIGN_SYSTEM.md`
- **Content:** `public/src/data/blog.js`
- **3D/WebGL:** `public/src/js/orbEngine.js` (ve bu belgedeki `## WebGL API` bölümü)
- **Frontend:** `public/index.html` (`<body>` ve script/module yapılandırması), `public/src/styles/main.css`, `public/src/js/app.js`, `public/src/js/journal.js`, `public/src/config.js`, `public/src/data/posts.js`, `public/favicon.svg`, yeni `public/src/**` varlıkları
- **SEO:** `public/index.html` `<head>` (meta, canonical, JSON-LD), `public/sitemap.xml`, `public/robots.txt`, `public/og-image.png`
- **IT/DevOps:** `scripts/*`, `package.json`, `.github/workflows/*`, `GEMINI.md`, `AUTONOMOUS_ROADMAP.md`, `.gitignore`
- **Social:** `docs/LAUNCH_KIT.md`
- **QA/SPV/Kullanıcı:** Yalnızca okur; çıktılar `docs/qa/` altına yazılır.
- **Dokunulmaz Altyapı Dosyaları:** `public/_headers`, `worker/index.js`, `wrangler.jsonc` dosyalarına hiçbir rol dokunamaz.

---

## WebGL API

> **Durum:** Kesinleştirildi (**3D / WebGL Engineer**) — `public/src/js/orbEngine.js`

### Modül ve Dışa Aktarımlar (`public/src/js/orbEngine.js`)

```js
export const SHAPE_MODE = Object.freeze({
  "crown": 0,
  "eclipse-horizon": 1,
  "orbital-constellation": 2,
  "prism-ring": 3,
  "journal-cover": 4
});

export class OrbEngine {
  static MODES = SHAPE_MODE;
  register(canvas, options) // => OrbRegistration | null
  unregister(canvas)        // => boolean
  start()                   // => void
  stop()                    // => void
  renderSingle(state, elapsedSec) // => void
}
```

### Mod Tablosu

| `mode` | `shape` | Tanım | Varsayılan `fps` |
| :---: | :--- | :--- | :---: |
| `0` | `"crown"` | Kepler-442b — Porselen-safir üst kemer (korunur) | `60` |
| `1` | `"eclipse-horizon"` | Aurelia IX — Yarı keskin / yarı sis grenli tutulma ufku (korunur) | `60` |
| `2` | `"orbital-constellation"` | Nyx-901 — 8 mermer dokulu, prizmatik haleli yörünge takımyıldızı (korunur) | `60` |
| `3` | `"prism-ring"` | Lyra-7c — Kıvrımlı 3D prizma halkası & merkez inci | `60` |
| `4` | `"journal-cover"` | Journal — `seed` + 4 `colors` ile parametrik üretken 3D ışık kapağı | `24` |

### `engine.register(canvas, options)` Kesin İmza ve Seçenekler

```js
const registration = engine.register(canvas, {
  shape: "journal-cover",     // veya mode: 0..4 (mode belirtilirse shape'i geçersiz kılar)
  seed: post.cover.seed,      // number | string (string deterministic FNV-1a ile hashlenir)
  colors: post.cover.colors,  // [[r,g,b], [r,g,b], [r,g,b], [r,g,b]] (0..1 aralığında 4 RGB üçlüsü)
  grain: 0.014,               // opsiyonel: mikro film greni (kapak: 0.014, heykel: 0.016)
  speed: 0.24,                // opsiyonel: animasyon zaman çarpanı (kapak: 0.24, heykel: 0.34)
  fps: 24,                    // opsiyonel: hedef kare hızı (kapak varsayılanı: 24, heykel: 60)
  adaptiveDpr: true,          // opsiyonel: kapaklar ve boyutsuz canvas'larda otomatik DPR ölçekleme
  maxDpr: 1.35,               // opsiyonel: uyarlanabilir DPR üst sınırı
  interactive: true,          // opsiyonel: pointermove -> uTilt ışık tepkisi
  hoverTarget: cardEl,        // opsiyonel: işaretçi olaylarını dinleyecek üst eleman
  static: false               // opsiyonel: true ise tek statik kare çizer
});
```

### Performans ve SPA Yaşam Döngüsü Garantileri

1. **Tek Paylaşımlı Offscreen WebGL Context:** Motor `720×720` boyutlu tek bir offscreen WebGL context kullanır; tüm kayıtlı `<canvas>` öğelerine en-boy oranını koruyan `viewport`/`scissor` kesimi ve `2D drawImage` ile kopyalar.
2. **Görünürlük & Kare Hızı Kısıtlama:** `IntersectionObserver` (`rootMargin: "160px"`) ile görünmeyen canvas'larda çizim durdurulur; `journal-cover` yalnız görünürken ve `~24 fps` (aktif imleç tepkisinde geçici `36 fps`) hızında çizilir.
3. **Erişilebilir Hareket (`prefers-reduced-motion`):** Aktifken `rAF` döngüsü başlatılmaz; görünür sahneler tek statik kare olarak çizilir ve medya sorgusu değişimleri canlı dinlenir.
4. **Uyarlanabilir DPR & `ResizeObserver`:** `journal-cover` canvas'ları CSS kutu ölçüsüne (`16:10`, `21:9` vb.) göre `maxDpr` ve `720px` tavanıyla ölçeklenir; pencere/kart yeniden boyutlandığında en-boy oranı bozulmaz.
5. **SPA Temizliği & Bağlam Kurtarma:** `engine.unregister(canvas)` observer kayıtlarını, `ResizeObserver` takibini ve işaretçi olaylarını temizler (ek olarak DOM'dan ayrılan `!canvas.isConnected` düğümler döngüde otomatik temizlenir). `webglcontextlost` / `webglcontextrestored` olayları yakalanarak sahneler otomatik yeniden derlenir ve çizilir.
