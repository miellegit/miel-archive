# Miel — Otonom 3D Geliştirme Yol Haritası (`AUTONOMOUS_ROADMAP.md`)

Bu dosya bulut tabanlı otonom geliştirme akışının (GitHub Actions + Gemini CLI) sırayla işleyeceği geliştirme kuyruğudur. Her çalıştırmada yalnızca **ilk işaretlenmemiş `[ ]` madde** uygulanır, `npm run verify` + headless tarayıcı QA (`npm run qa`) kapılarından geçerse işaretlenip canlı ortama yayınlanır.

---

## Sıradaki Geliştirme Kuyruğu

- [ ] **04 · Lyra-7c — Kıvrımlı Prizma Halkası (`mode 3`)**
  - **Hedef:** `public/src/js/orbEngine.js` içinde saf beyaz arka plan üzerinde süzülen, ince kromatik kırılıma sahip kıvrımlı bir 3D torus/şerit ışık halkası (`mode 3`) geliştir.
  - **Vurgu Rengi:** `#6D5EF8` (`109, 94, 248`) — porselen beyaz, elektrik mor, iris menekşe ve buzul mavi palet.
  - **Entegrasyon:** `config.js` (`04` · Lyra-7c), `index.html` (`#lyra-7c` bölümü + navigasyon bağlantısı + toplam sayaç `04`), `main.css` (`body[data-active-section="lyra-7c"]` aksanı + sahne stilleri), `app.js` (canvas kaydı ve etkileşim).

- [ ] **05 · Vespera IV — Buzul Kristal Kümeleri (`mode 4`)**
  - **Hedef:** `orbEngine.js` içine keskin fasetli, Fresnel porselen-camgöbeği iç parıltıya sahip yarı saydam çokyüzlü 3D kristal kümesi (`mode 4`) ekle.
  - **Vurgu Rengi:** `#0EA5E9` (`14, 165, 233`) — buzul beyazı, camgöbeği, derin kobalt ve buz mavisi geçişler.
  - **Entegrasyon:** `config.js` (`05` · Vespera IV), `index.html`, `main.css`, `app.js`.

- [ ] **06 · Solis-11 — Manyetik İplikçikler (`mode 5`)**
  - **Hedef:** `orbEngine.js` içine parlak bir inci çekirdek etrafında yayılan 3D manyetik alan iplikçikleri (`mode 5`) ekle.
  - **Vurgu Rengi:** `#E11D48` (`225, 29, 72`) — yakut gül, sıcak altın ve inci beyazı kontrastı.
  - **Entegrasyon:** `config.js` (`06` · Solis-11), `index.html`, `main.css`, `app.js`.

- [ ] **07 · Kinetik Etkileşim & Mikro-Detay İyileştirmesi**
  - **Hedef:** 3D WebGL sahnelerinde işaretçi sürüklemesi / eğimi için akıcı eylemsizlik (inertia) ve modal içi klavye kısayollarında ince ayar yap (`prefers-reduced-motion` ve sıfır layout shift kuralını koruyarak, mobilde `pan-y` kaydırmayı bozmadan).

- [ ] **08 · Thalassa-2b — Sıvı Cam Dalgası (`mode 6`)**
  - **Hedef:** `orbEngine.js` içine zümrüt-nane kostik yansımalara sahip raymarched sıvı cam / opal dalga kubbesi (`mode 6`) ekle.
  - **Vurgu Rengi:** `#10B981` (`16, 185, 129`) — zümrüt cam, deniz köpüğü ve saf porselen vurgular.
  - **Entegrasyon:** `config.js` (`08` temel sırasıyla `07` numaralı 7. eser olarak `index: "07"`), `index.html`, `main.css`, `app.js`.

- [ ] **09 · WebGL Performans, Adaptif DPR & Erişilebilirlik İnce Ayarı**
  - **Hedef:** Düşük güçlü cihazlar için adaptif DPR ölçekleme, zarif `webglcontextlost` / `webglcontextrestored` kurtarma mekanizması, shader döngü optimizasyonu ve ekran okuyucu / kontrast denetimi.

---

## Kuyruk Tamamlandığında

Yukarıdaki tüm maddeler `[x]` olduğunda, bir sonraki çalışmada otonom ajan:
1. Miel'in estetik bütünlüğüne (`GEMINI.md`) uygun **1 yeni göksel 3D heykel konsepti** veya **somut bir UX / WebGL performans iyileştirmesi** tasarlayıp bu listeye yeni bir `[ ]` madde olarak ekler ve aynı turda onu uygular.
2. Tek turda yalnızca 1 eser veya 1 odaklanmış iyileştirme yapar.

---

## Çalışma Günlüğü

| Tarih | Sürüm / Madde | Özet | Durum |
| :--- | :--- | :--- | :--- |
| 2026-12-01 | `v1.0.0` Temel | Kepler-442b (`mode 0`), Aurelia IX (`mode 1`), Nyx-901 (`mode 2`) canlı Cloudflare Workers ortamında doğrulandı. | Tamamlandı |
