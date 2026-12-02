# Miel — Otonom Geliştirme Yol Haritası (`AUTONOMOUS_ROADMAP.md`)

Bu dosya bulut tabanlı otonom geliştirme akışının (GitHub Actions + Gemini CLI) sırayla işleyeceği geliştirme kuyruğudur. Her çalıştırmada yalnızca **ilk işaretlenmemiş `[ ]` madde** uygulanır; `npm run verify` + `npm run qa` (+ `npm run deploy:dry-run`) kapılarından sıfır hatayla geçerse işaretlenip canlı ortama yayınlanır.

---

## Tamamlanan Temel ve v2.0 Yeniden Tasarım Maddeleri

- [x] **04 · Lyra-7c — Kıvrımlı Prizma Halkası (`mode 3`)**
  - **Özet:** `public/src/js/orbEngine.js` içinde saf beyaz arka plan üzerinde dönen kıvrımlı 3D prizma halkası ve merkez inci (`mode 3`, `shape: "prism-ring"`) geliştirildi; `config.js`, `index.html`, `main.css` ve `app.js` ile tam entegre edildi.
- [x] **v2.0 Redesign — Journal SPA, Üretken 3D Kapaklar (`mode 4`) & Mimari Yenileme**
  - **Özet:** Çok rollü ekip tarafından sticky frosted-glass `.top-nav-bar`, `#journal` vitrini, `/blog` & `/blog/<slug>` History API SPA yönlendiricisi (`journal.js`), 6 özgün Ege Yazgaç makalesi (`blog.js`), parametrik `journal-cover` WebGL kapakları (`mode 4`), SEO/OG/JSON-LD/sitemap ve Worker uyumlu QA/CI hatları tamamlandı.
- [x] **WebGL Performans, Adaptif DPR & Context Kurtarma**
  - **Özet:** `orbEngine.js` içinde `IntersectionObserver` ile görünmeyen sahnelerin durdurulması, `journal-cover` için düşük kare hızı (`24 fps`), uyarlanabilir DPR (`adaptiveDpr`/`maxDpr`), `prefers-reduced-motion` statik kare desteği ve `webglcontextlost` / `webglcontextrestored` kurtarma mekanizması devreye alındı.

---

## Sıradaki Geliştirme Kuyruğu

- [ ] **05 · Vespera IV — Buzul Kristal Kümeleri (`mode 5`)**
  - **Hedef:** `public/src/js/orbEngine.js` içine keskin fasetli, Fresnel porselen-camgöbeği iç parıltıya sahip yarı saydam çokyüzlü 3D kristal kümesi (`mode 5`, `shape: "glacial-cluster"`) ekle (`mode 0..4` formlarına dokunmadan).
  - **Vurgu Rengi:** `#0EA5E9` (`14, 165, 233`) — buzul beyazı, camgöbeği, derin kobalt ve buz mavisi geçişler.
  - **Entegrasyon:** `config.js` (`05 · Vespera IV`), `index.html`, `main.css`, `app.js`.

- [ ] **06 · Solis-11 — Manyetik İplikçikler (`mode 6`)**
  - **Hedef:** `orbEngine.js` içine parlak bir inci çekirdek etrafında yayılan 3D manyetik alan iplikçikleri (`mode 6`, `shape: "magnetic-filaments"`) ekle.
  - **Vurgu Rengi:** `#E11D48` (`225, 29, 72`) — yakut gül, sıcak altın ve inci beyazı kontrastı.
  - **Entegrasyon:** `config.js` (`06 · Solis-11`), `index.html`, `main.css`, `app.js`.

- [ ] **07 · Kinetik Etkileşim & Mikro-Detay İyileştirmesi**
  - **Hedef:** 3D WebGL heykel sahnelerinde işaretçi sürüklemesi / eğimi için akıcı eylemsizlik (inertia) ve ince dokunsal geçişler ekle (`prefers-reduced-motion`, sıfır layout shift ve mobilde `pan-y` kaydırmayı koruyarak).

- [ ] **08 · Thalassa-2b — Sıvı Cam Dalgası (`mode 7`)**
  - **Hedef:** `orbEngine.js` içine zümrüt-nane kostik yansımalara sahip raymarched sıvı cam / opal dalga kubbesi (`mode 7`, `shape: "liquid-glass"`) ekle.
  - **Vurgu Rengi:** `#10B981` (`16, 185, 129`) — zümrüt cam, deniz köpüğü ve saf porselen vurgular.
  - **Entegrasyon:** `config.js` (`07 · Thalassa-2b`), `index.html`, `main.css`, `app.js`.

- [ ] **09 · Journal — 3 Yeni Teknik Tasarım Yazısı (Ege Yazgaç)**
  - **Hedef:** `public/src/data/blog.js` (Sözleşme A) ve `public/sitemap.xml` içine Ege Yazgaç yazı sesiyle 3 yeni makale ekle (yeni → eski sıralamayı koruyarak, her biri için özgün `cover.seed` ve 4'lü renk paletiyle):
    1. *WebGL'de Renk Uzayı ve Doğrusal Aydınlatma: Beyaz Tuvalde sRGB Tuzağı* (`Shader`, `Creative Coding`)
    2. *History API ile Sıfır-Bağımlılık SPA Yönlendirme: `journal.js` Mimarisi* (`Developer Experience`, `Edge Computing`)
    3. *`prefers-reduced-motion` ve Adaptif DPR ile Duyarlı Motion Design* (`Motion Design`, `Performance`)

- [ ] **10 · Journal Arama & Anlık Filtreleme (`/blog`)**
  - **Hedef:** `public/src/js/journal.js` ve `public/src/styles/main.css` içinde `/blog` dizinine sıfır harici bağımlılıklı istemci tarafı arama alanı ekle (başlık, `dek` ve `tags` üzerinde anlık filtreleme, `/` klavye kısayolu, temizle butonu, `44px+` dokunma alanı, `390px` mobilde sıfır taşma ve tüm QA kancalarını koruyarak).

- [ ] **11 · Journal Statik Feed (`public/feed.xml` / `public/rss.json`)**
  - **Hedef:** `public/` altında Journal makalelerini ve site meta verilerini sunan statik RSS (`public/feed.xml`) veya JSON Feed (`public/rss.json`) dosyası oluştur; `public/index.html` `<head>` içine `<link rel="alternate" ...>` bağlantısını ve `blog.js` ile senkronize üretimi ekle (CSP ve Worker statik servis kurallarına tam uyumlu).

---

## Kuyruk Tamamlandığında

Yukarıdaki tüm maddeler `[x]` olduğunda, bir sonraki çalışmada otonom ajan:
1. Miel'in estetik bütünlüğüne (`GEMINI.md`) uygun **1 yeni göksel 3D heykel konsepti**, **1 yeni Journal teknik yazısı** veya **somut bir UX / WebGL performans iyileştirmesi** tasarlayıp bu listeye yeni bir `[ ]` madde olarak ekler ve aynı turda onu uygular.
2. Tek turda yalnızca 1 eser veya 1 odaklanmış iyileştirme yapar.

---

## Çalışma Günlüğü

| Tarih | Sürüm / Madde | Özet | Durum |
| :--- | :--- | :--- | :--- |
| 2026-12-01 | `v1.0.0` Temel | Kepler-442b (`mode 0`), Aurelia IX (`mode 1`), Nyx-901 (`mode 2`) canlı Cloudflare Workers ortamında doğrulandı. | Tamamlandı |
| 2026-12-02 | `v2.0` Redesign — çok rollü ekip | Lyra-7c (`mode 3`), Journal SPA (`/blog`, `/blog/<slug>`), `journal-cover` (`mode 4`), 6 Ege Yazgaç yazısı, sticky frosted nav, SEO/OG/sitemap ve QA/Deploy CI hatları tamamlandı. | Tamamlandı |
