# Miel 2.0 + Journal — Sosyal Medya & Lansman Kiti (`docs/LAUNCH_KIT.md`)

**Hazırlayan:** Social Media Manager  
**Sahip / Yazar:** Ege Yazgaç  
**Marka:** Miel (`#FFFFFF` saf beyaz tuval üzerinde gerçek zamanlı 3D WebGL ışık heykelleri & Journal)  
**Canlı URL'ler:**  
- **Ana Galeri:** `https://miel-archive.egeyazgac2006.workers.dev`  
- **Journal Dizini:** `https://miel-archive.egeyazgac2006.workers.dev/blog`  
- **Doğrulanmış İletişim & Kod:** GitHub (`https://github.com/miellegit`) · E-posta (`merhaba@miel.design`)

> **Not:** Miel arayüzünde yalnızca gerçek GitHub ve e-posta bağlantıları yer alır; site içinde Instagram veya ek sosyal ağ hesabı bağlanmaz. Aşağıdaki Instagram metinleri Ege Yazgaç'ın kendi kişisel paylaşımı için hazırlanmıştır.

---

## 1. LinkedIn Lansman Gönderisi (Miel 2.0 + Journal)

### Ana Gönderi

Karanlık bir ekranda parlayan küre çizmek kolaydır; asıl mesele saf beyaz (`#FFFFFF`) bir tuval üzerinde ışığa ağırlık ve sessizlik kazandırmaktır.

Aylardır üzerinde çalıştığım **Miel 2.0** ve kişisel tasarım-mühendislik günlüğüm **Journal** artık yayında.

Miel, sıfır harici çalışma zamanı bağımlılığıyla — Three.js, GSAP veya CSS framework olmadan — tamamen vanilla JavaScript, CSS ve saf GLSL fragment shader'larla inşa edilmiş gerçek zamanlı bir 3D WebGL ışık ve gezegen heykel galerisi.

**Yeni sürümde neler değişti?**
- **4 Gerçek Zamanlı 3D Heykel:** Mevcut *Kepler-442b*, *Aurelia IX* ve *Nyx-901* formlarının yanına kendi ışığını büken prizmatik halka *Lyra-7c* eklendi. Her biri etkileşimli dossier okuyucusuyla açılıyor.
- **Tek Paylaşımlı WebGL Motoru:** Sayfadaki tüm heykeller ve blog kapakları tek bir `720×720` offscreen WebGL context üzerinden çiziliyor; `viewport`/`scissor` kesimi ve `IntersectionObserver` ile görünmeyen sahnelerde GPU işi durduruluyor.
- **Journal (`/blog`):** *Creative coding*, *shader* matematiği, *design system*, *motion design* ve *edge computing* üzerine ilk 5 teknik yazım yayında. Üstelik makale kapakları statik görsel değil; aynı WebGL motorunun her yazının `seed` ve renk paletine göre gerçek zamanlı çizdiği parametrik 3D formlar.
- **Edge & Güvenlik Disiplini:** Cloudflare Workers Static Assets üzerinde, katı `script-src 'self'` CSP altında ve History API tabanlı istemci yönlendirmesiyle çalışıyor.

Miel 2.0'ı canlıda inceleyebilir, Journal'daki ilk yazılara göz atabilir ve mimari üzerine yorumlarınızı paylaşabilirsiniz.

Galeri: https://miel-archive.egeyazgac2006.workers.dev  
Journal: https://miel-archive.egeyazgac2006.workers.dev/blog  
Kaynak kod: https://github.com/miellegit  

#CreativeCoding #WebGL #GLSL #DesignSystem #DesignEngineering #FrontendArchitecture #EdgeComputing

### İlk Yorum Önerisi (Gönderi Yayınlandıktan Hemen Sonra)

> Merak edenler için Journal'da yayında olan 5 teknik yazıdan öne çıkan başlıklar:
> 1. Saf Beyaz Tuvalde Işık Yontmak: Minimalism ve Negative Space → https://miel-archive.egeyazgac2006.workers.dev/blog/saf-beyaz-tuvalde-isik-yontmak
> 2. Bir Fragment Shader'ın Anatomisi: SDF ve Raymarching'e Giriş → https://miel-archive.egeyazgac2006.workers.dev/blog/bir-fragment-shaderin-anatomisi-sdf-ve-raymarching
> 3. Tek WebGL Context ile Çoklu Sahne: Performance Budget ve Scissor Test → https://miel-archive.egeyazgac2006.workers.dev/blog/tek-webgl-context-ile-coklu-sahne

---

## 2. X (Twitter) Lansman Thread'i (6 Tweet)

### Tweet 1 / 6 (Hook)
Saf beyaz (`#FFFFFF`) tuval üzerinde gerçek zamanlı 3D WebGL ışık heykelleri ve yeni teknik günlüğüm **Journal** ile **Miel 2.0** yayında. ✦

Three.js yok. GSAP yok. Tailwind yok.
Sadece matematik, tipografi ve sessizlik.

Canlı galeri: https://miel-archive.egeyazgac2006.workers.dev

*(Görsel/Video: Kepler-442b hero sahnesinden vitrine ve Journal'a kayan 12 sn'lik akıcı ekran kaydı)*

### Tweet 2 / 6 (Zero Runtime Dependency & Shader)
Miel'deki her 3D gezegen formu, harici bir 3D mesh dosyası indirmeden doğrudan GLSL fragment shader içinde Signed Distance Function (SDF) ve raymarching ile hesaplanıyor.

Bu yaklaşım sıfır ağ yükü, sonsuz eğrisel keskinlik ve piksel seviyesinde tamamen kontrol edilebilir bir *creative coding* alanı sunuyor.

### Tweet 3 / 6 (Performance Budget & Tek Context)
Sayfada 4 heykel + birden fazla üretken blog kapağı varken tarayıcının WebGL context limitine takılmamak için tek bir `720×720` offscreen WebGL context kullandım.

`Scissor test` + `IntersectionObserver` + `prefers-reduced-motion` ile görünmeyen sahnelerde GPU çalışmıyor; her şey *performance budget* içinde kalıyor.

### Tweet 4 / 6 (4 Heykel & Dossier)
Galeride artık 4 ışık heykeli var:
01 · Kepler-442b (Porselen Kemer)
02 · Aurelia IX (Tutulma Ufku)
03 · Nyx-901 (8 Küreli Işık Yörüngesi)
04 · Lyra-7c (Kendi ışığını büken prizma halkası — yeni)

Her forma tıklayıp astronomi/spektrum notlarını içeren dossier penceresini açabilirsiniz.

### Tweet 5 / 6 (Journal & Üretken Kapaklar)
Miel 2.0 ile birlikte kişisel blogum **Journal** da açıldı.

*Design system*, *motion design*, *shader* programlama ve *edge computing* üzerine ilk 5 yazı yayında. Her yazının kapak görseli de `orbEngine` tarafından yazının kendi `seed` ve renk vektörleriyle gerçek zamanlı üretiliyor:

https://miel-archive.egeyazgac2006.workers.dev/blog

### Tweet 6 / 6 (Edge Architecture & CTA)
Altyapı tarafında her şey Cloudflare Workers Static Assets üzerinde, katı `script-src 'self'` CSP altında ve History API ile uzantısız SPA rotalarıyla çalışıyor.

İncelemek ve geri bildirim bırakmak isterseniz:
✦ Site: https://miel-archive.egeyazgac2006.workers.dev
✦ GitHub: https://github.com/miellegit

---

## 3. Instagram Caption (Kişisel Paylaşım İçin)

> **Görsel / Format Önerisi:** 4:5 (`1080×1350`) Carousel —  
> 1. Slayt: Saf beyaz fonda Miel hero + `Kepler-442b`  
> 2. Slayt: `Aurelia IX` & `Nyx-901` detay karesi  
> 3. Slayt: Yeni `Lyra-7c` prizma halkası  
> 4. Slayt: Journal kart ızgarası ve üretken 3D kapaklar  
> 5. Slayt: Kısa kod/shader kesiti (`smin` + `mapCrown`)

### Uzun Caption (Editoryal)

Karanlık arka planlarda ışığı parlatmak kolaydır; asıl meydan okuma saf beyaz (`#FFFFFF`) üzerinde ışığa hacim, gölge ve sessizlik kazandırmaktır.

Uzun süredir geliştirdiğim **Miel 2.0** ve kişisel tasarım-mühendislik günlüğüm **Journal** sonunda yayında. ✦

Hiçbir harici 3D kütüphanesi veya CSS framework'ü kullanmadan; yalnızca vanilla JavaScript, CSS *design system* token'ları ve gerçek zamanlı GLSL *shader* matematiğiyle çalıştı.

Bu edisyonda:
— 4 farklı prosedürel 3D ışık heykeli (*Kepler-442b*, *Aurelia IX*, *Nyx-901* ve yeni *Lyra-7c*)
— Tek paylaşımlı `720×720` offscreen WebGL motoru
— Her yazının kapağını gerçek zamanlı 3D ışıkla üreten *Journal* bölümü (`/blog`)

Canlı galeriye profilimdeki bağlantıdan ulaşabilirsiniz (`miel-archive.egeyazgac2006.workers.dev`).

#Miel #CreativeCoding #WebGL #ShaderArt #GLSL #DesignSystem #MotionDesign #Minimalism #DigitalSculpture #DesignEngineering

### Kısa Caption (Reels / Tek Görsel İçin)

Saf beyaz tuvalde gerçek zamanlı 3D ışık heykelleri ve yeni teknik günlüğüm **Journal**: **Miel 2.0** yayında. ✦  

Sıfır harici kütüphane, tamamen prosedürel GLSL *shader* ve tek paylaşımlı WebGL motoru.  

Canlı link profilimde → `miel-archive.egeyazgac2006.workers.dev`

#CreativeCoding #WebGL #GLSL #DesignEngineering #MinimalDesign #Shader

---

## 4. Her Journal Yazısı İçin Kısa Paylaşım Metinleri

### Yazı 1 — Saf Beyaz Tuvalde Işık Yontmak: Minimalism ve Negative Space
- **Tarih:** `2026-11-24` · **Okuma:** `4 dk` · **Etiketler:** `Creative Coding`, `Design System`, `Shader`
- **Canlı URL:** `https://miel-archive.egeyazgac2006.workers.dev/blog/saf-beyaz-tuvalde-isik-yontmak`

**X Paylaşımı:**
> Siyah arka plan *shader* hatalarını gizler; saf beyaz (`#FFFFFF`) ise her pikseli ele verir.
>
> Miel'de *negative space*'i nasıl bir taşıyıcı yapıya dönüştürdüğümü ve beyaz tuvalde alpha/Fresnel dengesini nasıl kurduğumu Journal'da yazdım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/saf-beyaz-tuvalde-isik-yontmak

**LinkedIn Kısa Paylaşımı:**
> Koyu zemin affedicidir; additive ışıklar en basit formu bile dramatik gösterir. Oysa `#FFFFFF` üzerinde 3D çalışmak, aydınlık bir odada porselen yontmaya benzer.
>
> Journal'daki yeni yazımda *negative space* disiplini, alpha falloff ayarları ve beyaz tuvalde renk kalibrasyonu üzerine notlarımı paylaştım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/saf-beyaz-tuvalde-isik-yontmak

---

### Yazı 2 — Bir Fragment Shader'ın Anatomisi: SDF ve Raymarching'e Giriş
- **Tarih:** `2026-11-09` · **Okuma:** `4 dk` · **Etiketler:** `Shader`, `Creative Coding`, `WebGL`
- **Canlı URL:** `https://miel-archive.egeyazgac2006.workers.dev/blog/bir-fragment-shaderin-anatomisi-sdf-ve-raymarching`

**X Paylaşımı:**
> Tek bir `.obj` ya da `.glb` dosyası indirmeden, yalnızca mesafe fonksiyonları (SDF) ve 26 adımlık raymarching ile nasıl 3D heykel kurulur?
>
> `smin` ile organik birleşimlerden Fresnel ve analog grene, fragment shader anatomisi Journal'da:
> https://miel-archive.egeyazgac2006.workers.dev/blog/bir-fragment-shaderin-anatomisi-sdf-ve-raymarching

**LinkedIn Kısa Paylaşımı:**
> Miel'deki 3D gezegen formlarının hiçbiri üçgen mesh dosyalarına dayanmıyor; hepsi tek bir fragment shader içinde saf matematikle hesaplanıyor.
>
> Signed Distance Function (SDF), raymarching döngüsü, smooth minimum (`smin`) ve yüzey normalleri üzerine adım adım bir rehber yazdım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/bir-fragment-shaderin-anatomisi-sdf-ve-raymarching

---

### Yazı 3 — Tek WebGL Context ile Çoklu Sahne: Performance Budget ve Scissor Test
- **Tarih:** `2026-10-21` · **Okuma:** `4 dk` · **Etiketler:** `WebGL`, `Performance`, `Creative Coding`
- **Canlı URL:** `https://miel-archive.egeyazgac2006.workers.dev/blog/tek-webgl-context-ile-coklu-sahne`

**X Paylaşımı:**
> Sayfada birden fazla 3D canvas olduğunda her biri için ayrı WebGL context açmak tarayıcı limitlerini zorlar.
>
> Miel'de tek `720×720` offscreen context + `scissor test` + `IntersectionObserver` ile nasıl sıkı bir *performance budget* kurduğumu anlattım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/tek-webgl-context-ile-coklu-sahne

**LinkedIn Kısa Paylaşımı:**
> Performans çoğu zaman daha hızlı kod yazmak değil, kullanıcının o an görmediği işi hiç başlatmamaktır.
>
> Birden çok 3D heykel ve üretken blog kapağını tek WebGL context üzerinden yöneten `OrbEngine` mimarisini, scissor test optimizasyonunu ve `prefers-reduced-motion` disiplinini Journal'da detaylandırdım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/tek-webgl-context-ile-coklu-sahne

---

### Yazı 4 — Design System'den Motion Design'a: Mikro Etkileşimlerin Dili
- **Tarih:** `2026-09-29` · **Okuma:** `4 dk` · **Etiketler:** `Design System`, `Motion Design`
- **Canlı URL:** `https://miel-archive.egeyazgac2006.workers.dev/blog/design-systemden-motion-designa`

**X Paylaşımı:**
> İyi bir mikro etkileşimi fark etmezsin; yalnızca onsuz bıraktığında arayüzün ağırlaştığını hissedersin.
>
> Miel'in *design system* token'ları, `expo-out` eğrileri, `44px` dokunma hedefleri ve sıfır layout shift kuralları üzerine notlar:
> https://miel-archive.egeyazgac2006.workers.dev/blog/design-systemden-motion-designa

**LinkedIn Kısa Paylaşımı:**
> Bir *design system*'i yalnızca renkler ve boşluklardan ibaret gördüğümüzde hareket dilini şansa bırakmış oluruz.
>
> Instrument Serif + Plus Jakarta Sans + JetBrains Mono üçlüsünden bölüme duyarlı aksan token'larına, GPU dostu *motion design* zamanlama eğrilerinden `forced-colors` erişilebilirliğine kadar Miel 2.0'ın arayüz kararlarını yazdım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/design-systemden-motion-designa

---

### Yazı 5 — Edge'de Yayın: Cloudflare Workers, Güvenlik Başlıkları ve Sıfır Bağımlılık
- **Tarih:** `2026-09-06` · **Okuma:** `4 dk` · **Etiketler:** `Edge Computing`, `Performance`, `Design System`
- **Canlı URL:** `https://miel-archive.egeyazgac2006.workers.dev/blog/edgede-yayin-cloudflare-workers-ve-sifir-bagimlilik`

**X Paylaşımı:**
> Paketleyici yok. Harici runtime kütüphanesi yok. Katı `script-src 'self'` CSP var.
>
> Cloudflare Workers Static Assets üzerinde çalışan History API SPA yönlendirmesi ve *developer experience* üzerine notlarım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/edgede-yayin-cloudflare-workers-ve-sifir-bagimlilik

**LinkedIn Kısa Paylaşımı:**
> Sıfır çalışma zamanı bağımlılığı yalnızca dosya boyutunu küçültmekle kalmıyor; aylar sonra koda döndüğünüzde kırılmayan, tahmin edilebilir bir *developer experience* sunuyor.
>
> Miel'in Cloudflare Workers Static Assets mimarisini, uzantısız `/blog/<slug>` SPA yönlendirmesini ve katı güvenlik başlıklarını Journal'da paylaştım:
> https://miel-archive.egeyazgac2006.workers.dev/blog/edgede-yayin-cloudflare-workers-ve-sifir-bagimlilik

---

## 5. Hashtag Setleri

| Kullanım Bağlamı | Önerilen Hashtag Seti |
| :--- | :--- |
| **Lansman Genel (LinkedIn)** | `#CreativeCoding #WebGL #DesignSystem #DesignEngineering #FrontendArchitecture #EdgeComputing` |
| **Shader & 3D Matematik (X / IG)** | `#WebGL #GLSL #CreativeCoding #ShaderArt #Raymarching #SDF` |
| **Design System & Motion (LinkedIn / X)** | `#DesignSystem #MotionDesign #Typography #UIDesign #WebAccessibility #UXEngineering` |
| **Edge & Web Performance (LinkedIn / X)** | `#EdgeComputing #CloudflareWorkers #WebPerformance #VanillaJS #DeveloperExperience #CSP` |
| **Minimal & Galeri Odaklı (Instagram)** | `#Miel #MinimalDesign #DigitalSculpture #GenerativeArt #CreativeCoding #WhiteCanvas` |

> **Kural:** X paylaşımlarında okunabilirliği korumak için tweet başına en fazla **1–2** hashtag (veya thread içinde yalnızca son tweet'te 2 hashtag) kullanın; LinkedIn'de **4–6**, Instagram'da **8–10** etiket idealdir.

---

## 6. 2 Haftalık Paylaşım Takvimi

| Gün | Platform | İçerik / Konu | Görsel / Format Önerisi | Hedef URL | CTA |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Gün 1 (Pzt)** | LinkedIn + X | **Miel 2.0 + Journal Büyük Lansman** (LinkedIn ana gönderi + X 6 tweetlik thread) | Hero (`Kepler-442b`) → Vitrin → `/blog` geçişini gösteren 15 sn ekran kaydı | `https://miel-archive.egeyazgac2006.workers.dev` | Galeriyi ziyaret et & ilk yorumdaki yazıları incele |
| **Gün 2 (Sal)** | Instagram | **Miel 2.0 Görsel Tanıtım Carousel'i** | 5 slaytlık `4:5` beyaz tuval carousel (4 heykel + Journal kapakları) | Profil linki → `https://miel-archive.egeyazgac2006.workers.dev` | Kaydet & en sevdiğin heykeli yorumda paylaş |
| **Gün 3 (Çar)** | X | **Yazı 1 Spotlight:** Saf Beyaz Tuvalde Işık Yontmak | `Kepler-442b` vs `Aurelia IX` yakın plan ışık/alpha kırılım karesi | `.../blog/saf-beyaz-tuvalde-isik-yontmak` | Makaleyi oku |
| **Gün 4 (Per)** | LinkedIn | **Yazı 1 Deep Dive:** *Negative Space* & Beyaz Tuval Tasarımı | `Kepler-442b` dossier açık görünümü ekran görüntüsü | `.../blog/saf-beyaz-tuvalde-isik-yontmak` | Tasarım üzerine görüşünü yorumla |
| **Gün 5 (Cum)** | X | **Yeni Heykel Tanıtımı: 04 · Lyra-7c** | `Lyra-7c` prizma halkasının imleçle eğildiği 6 sn GIF / MP4 | `https://miel-archive.egeyazgac2006.workers.dev/#lyra-7c` | Sahneye dokun & dossier'i aç |
| **Gün 6 (Cmt)** | Instagram | **Reels / Kısa Video:** Tek Tuval, 4 Heykel | 4 heykel arasında kesintisiz geçiş yapan 10 sn dikey video | Profil linki → `.../blog` | Takipte kal & paylaş |
| **Gün 7 (Paz)** | — | *Hafta 1 Dinlenme & Etkileşim Takibi* (Gelen yorumlara/e-postalara yanıt) | — | — | Topluluk yanıtları |
| **Gün 8 (Pzt)** | LinkedIn | **Yazı 2 Spotlight:** Bir Fragment Shader'ın Anatomisi (SDF & Raymarching) | `smin` GLSL kod bloğu + *Kepler-442b* yan yana görsel | `.../blog/bir-fragment-shaderin-anatomisi-sdf-ve-raymarching` | Rehberi oku |
| **Gün 9 (Sal)** | X | **Yazı 2 Mikro Paylaşım:** Mesh dosyası olmadan 3D form | `Bir Fragment Shader'ın Anatomisi` üretken kapak animasyonu | `.../blog/bir-fragment-shaderin-anatomisi-sdf-ve-raymarching` | Yazıya göz at |
| **Gün 10 (Çar)** | X + LinkedIn | **Yazı 3 Spotlight:** Tek WebGL Context ile Çoklu Sahne (`OrbEngine` + Scissor Test) | Journal dizininde eşzamanlı çalışan 3D kapakların ekran kaydı | `.../blog/tek-webgl-context-ile-coklu-sahne` | Mimariyi incele |
| **Gün 11 (Per)** | Instagram | **Üretken 3D Kapaklar Hikâye/Post:** Stok görsel yok, her kapak `seed` + 4 renkten doğuyor | 5 Journal kapağını yan yana gösteren ızgara görseli | Profil linki → `.../blog` | Journal'ı keşfet |
| **Gün 12 (Cum)** | LinkedIn | **Yazı 4 Spotlight:** *Design System*'den *Motion Design*'a | `expo-out` ve bölüm aksanı geçişlerini gösteren kısa video | `.../blog/design-systemden-motion-designa` | Token kurallarını oku |
| **Gün 13 (Cmt)** | X | **Yazı 5 Spotlight:** Cloudflare Workers, Katı CSP & Sıfır Bağımlılık | `Edge'de Yayın` kod bloğu + GitHub repo kartı | `.../blog/edgede-yayin-cloudflare-workers-ve-sifir-bagimlilik` | Mimariyi & GitHub'ı incele |
| **Gün 14 (Paz)** | LinkedIn + X | **2. Hafta Kapanış & Açık Kaynak Çağrısı:** GitHub reposu ve iletişim | Miel 2.0 özet görseli (`og-image.png` veya vitrin özeti) | `https://github.com/miellegit` & `mailto:merhaba@miel.design` | GitHub'da incele / geri bildirim gönder |
