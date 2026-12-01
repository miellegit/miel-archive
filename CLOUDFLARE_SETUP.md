# MIEL — Tek Panel Cloudflare Kurulum, Domain & Firewall (WAF) Rehberi

Bu proje sıfır dış bağımlılıkla (yalnızca saf HTML, CSS, ES Module JS ve WebGL GLSL shader'lar) **Cloudflare Workers (Static Assets) + Cloudflare WAF + Cloudflare DNS/Registrar** üzerinde **tek panelden** (`dash.cloudflare.com`) yönetilmek üzere yapılandırılmıştır.

---

## 1. Tek Panel Mimarisi Özeti

Tüm altyapı ayrı sunucular veya dağınık paneller olmadan tek bir Cloudflare hesabında birleşir:

- **Alan Adı & DNS:** Cloudflare Registrar (veya dış domain için Cloudflare DNS) + 1 tıkla DNSSEC
- **Barındırma (Hosting) & CI/CD:** Cloudflare Workers Static Assets (`wrangler.jsonc` → `./public` izolasyonu + `worker/index.js` Edge Firewall) + Workers Builds (GitHub otomatik yayın)
- **Güvenlik Duvarı (Firewall) & Koruma:** `worker/index.js` Edge Firewall (`403` tarayıcı/sızıntı yolu engeli, `405` metod filtresi, `404` eksik dosya yanıtı, `/_health` sağlık kontrolü), domain bağlandığında Cloudflare WAF (Managed Rules + Custom Rules + Rate Limiting), Unmetered DDoS Koruması, Bot Fight Mode ve `_headers` ile HTTP güvenlik başlıkları
- **Şifreleme:** Full (Strict) SSL/TLS, Always Use HTTPS, TLS 1.2+, HSTS
- **İsteğe Bağlı Ekler (Aynı Panelden):** Ücretsiz E-posta Yönlendirme (`merhaba@domainin.com`), Çerezsiz Web Analytics, Zero Trust Access

> **Canlı Ön Yayın Adresi (Domain Öncesi):** Altyapı halihazırda `https://miel-archive.egeyazgac2006.workers.dev` üzerinde canlı ve Edge Firewall katmanı aktiftir. Domain aldıktan sonra yalnızca Bölüm 5 ve 6'yı uygulaman yeterlidir.

> **Güvenlik İzolasyonu:** Bu projede yalnızca `public/` klasörü internete açılır. `package.json`, `wrangler.jsonc`, `worker/`, `scripts/` ve rehber dosyaları hiçbir zaman web üzerinden indirilemez.

---

## 2. Hesap Güvenliği ve Domain Bağlama

### Adım 2.1 — Cloudflare Hesabını Güvenli Hale Getir
1. [Cloudflare Dashboard](https://dash.cloudflare.com) hesabı aç (veya giriş yap).
2. Sağ üstten **My Profile → Authentication → Two-Factor Authentication** bölümüne girip **2FA (Authenticator uygulaması)** zorunlu olarak aç.

### Adım 2.2 — Domainini Cloudflare'e Bağla (İki Seçenek)

- **Seçenek A — Domaini Doğrudan Cloudflare'den Al (En Temiz Tek Panel):**
  1. Sol menüden **Domain Registration → Register Domains** sayfasına git.
  2. İstediğin domaini seç (ör. `miel.art`, `miel.studio`, `miel.design`) ve kaydet.
  3. DNS ve nameserver ayarları otomatik olarak bağlanır; başka hiçbir firma paneline girmen gerekmez.

- **Seçenek B — Başka Firmadan Aldığın Mevcut Domaini Bağla:**
  1. Sol menüden **Add a domain** (veya **+ Add → Existing domain**) butonuna tıkla, domainini yaz ve **Free** planı seç.
  2. Cloudflare'in verdiği 2 adet Nameserver adresini (`*.ns.cloudflare.com`) mevcut domain firmanın paneline yapıştır.
  3. Cloudflare panelinde durum **Active** olana kadar bekle (genellikle 5–30 dakika).

---

## 3. Projeyi Kendi Bilgilerine ve Domainine Ayarlama

1. Kişisel bağlantılarını (`Instagram`, `GitHub`, `E-posta`) düzenlemek için `public/src/config.js` dosyasını aç ve `SITE_CONFIG.links` alanını güncelle.
2. Terminalde proje klasöründe şu komutu çalıştırarak tüm site dosyalarını (`robots.txt`, `sitemap.xml`, `index.html` canonical/OG etiketleri, `config.js` e-posta domaini ve `wrangler.jsonc`) otomatik olarak kendi domainine ayarla:

   ```bash
   npm run set-domain -- domainin.com
   ```
   *(Mevcut e-posta adresini değiştirmek istemiyorsan sonuna `--keep-email` ekleyebilirsin.)*

3. Değişiklikleri doğrula:

   ```bash
   npm run verify
   ```

---

## 4. Siteyi Yayına Alma (İki Temiz Yöntem)

### Yöntem A — GitHub + Workers Builds ile Otomatik Yayın (Önerilen)
Her `git push` yaptığında site otomatik test edilip saniyeler içinde yayınlanır:

1. GitHub'da **Private (Özel)** bir depo oluştur (ör. `miel-site`).
2. Bu klasördeki kodu GitHub'a gönder:
   ```bash
   git add .
   git commit -m "Miel ilk surum"
   git remote add origin https://github.com/<KULLANICI_ADIN>/miel-site.git
   git push -u origin main
   ```
3. Cloudflare Dashboard → **Workers & Pages → Create → Workers → Connect to Git** yolunu izle.
4. `miel-site` deposunu seç:
   - **Project name:** `miel-archive`
   - **Build command:** `npm run verify` *(veya boş bırak)*
   - **Deploy command:** `npx wrangler deploy` *(varsayılan)*
5. **Save and Deploy** butonuna bas.

### Yöntem B — Doğrudan Terminalden Yayın (Wrangler CLI)
GitHub bağlamadan doğrudan bilgisayarından tek komutla yayınlamak istersen:

```bash
npm install
npx wrangler login
npm run verify
npm run deploy
```

---

## 5. Custom Domain Bağlama ve WAF Bypass Koruması

> **Kritik Güvenlik Kuralı:** Cloudflare Workers varsayılan olarak `*.workers.dev` alt alan adı açar. Kendi domainini bağladıktan sonra `workers.dev` adresini açık bırakırsan, saldırganlar doğrudan `*.workers.dev` üzerinden sitene erişerek domainin altındaki **WAF Firewall kurallarını atlayabilir**.

Cloudflare panelinde domainin **Active** olduğunda şu adımları uygula:

1. Tek komutla `wrangler.jsonc` içinde `workers_dev: false` yap ve hem kök domaini hem `www` alt alan adını `custom_domain: true` olarak tanımla:
   ```bash
   npm run set-domain -- domainin.com --strict
   npm run verify
   npm run deploy
   ```
   *(İstersen bunu Cloudflare Dashboard → **Workers & Pages → miel-archive → Settings → Domains & Routes → Add → Custom Domain** üzerinden de ekleyip **workers.dev Route** seçeneğini **Disabled** yapabilirsin.)*
2. **Tek Kanonik Adres (SEO & Temiz Yönlendirme):**
   Ziyaretçileri `www.domainin.com` adresinden otomatik `https://domainin.com` adresine yönlendirmek için domaininin altında **Rules → Redirect Rules → Create rule**:
   - **When incoming requests match:** Custom filter expression → `(http.host eq "www.domainin.com")`
   - **Type:** Dynamic
   - **Expression:** `concat("https://domainin.com", http.request.uri.path)`
   - **Status code:** `301`
   - **Preserve query string:** İşaretli

---

## 6. Tek Panel Güvenlik Duvarı (WAF) & SSL/TLS Sertleştirme

`public/_headers` dosyası her statik yanıtta aşağıdaki güvenlik başlıklarını otomatik olarak uygular:
- `Strict-Transport-Security` (HSTS)
- `Content-Security-Policy` (CSP — yalnızca `'self'` ve Google Fonts izinli)
- `X-Frame-Options: DENY` ve `frame-ancestors 'none'` (Clickjacking engeli)
- `X-Content-Type-Options: nosniff` & `X-Permitted-Cross-Domain-Policies: none`
- `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`

Buna ek olarak Cloudflare Dashboard'da **domaininin altında** şu ayarları etkinleştir (tümü **Ücretsiz / Free Plan** ile çalışır):

### 6.1 SSL/TLS & Şifreleme
1. **SSL/TLS → Overview:** Modu **`Full (Strict)`** seç.
2. **SSL/TLS → Edge Certificates:**
   - **Always Use HTTPS:** Açık
   - **Automatic HTTPS Rewrites:** Açık
   - **Minimum TLS Version:** `TLS 1.2`
   - **HTTP Strict Transport Security (HSTS):** Etkinleştir (`Max Age: 12 months`, `Include subdomains: On`, `No-Sniff: On`). *(Tüm alt alan adlarının kesinlikle HTTPS kullandığından emin olduktan sonra dilersen `Preload` seçeneğini ve `public/_headers` içindeki `preload` ekini açabilirsin.)*

### 6.2 DNS Güvenliği
1. **DNS → Settings:** **DNSSEC** → **Enable DNSSEC** (Cloudflare Registrar'da tek tık; dış firmada oluşan DS kaydını domain firmana yapıştır).

### 6.3 Bot & DDoS Koruması
- Cloudflare'in **Unmetered DDoS Protection** ve **Cloudflare Free Managed Ruleset** korumaları tüm proxied (turuncu bulut) domainlerde otomatik çalışır.
- **Security → Bots:** **Bot Fight Mode** → Açık.

### 6.4 Security → WAF → Custom Rules (Ücretsiz Plan 5 Kural Hakkı)
> **Not:** Cloudflare Free planda Custom Rules içinde regex (`matches`) desteklenmez. Aşağıdaki ifadeler Free planda doğrudan kopyalayıp yapıştırabileceğin şekilde hazırlanmıştır:

- **Kural 1 — Kötü Niyetli Tarama ve Sızıntı Yollarını Engelle (`Block`):**
  - **Rule name:** `Block Common Scanner Paths`
  - **Expression:**
    ```text
    (lower(http.request.uri.path) contains "/wp-admin") or (lower(http.request.uri.path) contains "/wp-login") or (lower(http.request.uri.path) contains "/xmlrpc.php") or (lower(http.request.uri.path) contains "/.env") or (lower(http.request.uri.path) contains "/.git") or (lower(http.request.uri.path) contains "/phpmyadmin")
    ```
  - **Action:** `Block`

- **Kural 2 — Statik Site İçin İstenmeyen HTTP Metodlarını Engelle (`Block`):**
  - **Rule name:** `Allow Read-Only Methods Only`
  - **Expression:**
    ```text
    (not http.request.method in {"GET" "HEAD" "OPTIONS"})
    ```
  - **Action:** `Block`

- **Kural 3 — Boş User-Agent veya Yüksek Riskli İsteklere Doğrulama (`Managed Challenge`):**
  - **Rule name:** `Challenge Suspicious Clients`
  - **Expression:**
    ```text
    (http.user_agent eq "") or (cf.threat_score gt 14)
    ```
  - **Action:** `Managed Challenge`

### 6.5 Security → WAF → Rate Limiting Rules (Ücretsiz Plan 1 Kural Hakkı)
- **Rule name:** `Limit Burst Requests`
- **When incoming requests match:** `(http.request.uri.path ne "")` (veya tüm istekler)
- **Characteristics:** `IP`
- **Requests:** `60` requests in `10 seconds`
- **Action:** `Block` for `10 seconds`

---

## 7. Aynı Panelde İsteğe Bağlı Ek Özellikler

- **Özel Domain E-postası (Ücretsiz):** Domaininin altında **Email → Email Routing** açarak `merhaba@domainin.com` adresine gelen postaları ücretsiz olarak kişisel Gmail/Outlook kutuna yönlendirebilirsin; Cloudflare SPF/DKIM/DMARC kayıtlarını otomatik ekler.
- **Çerezsiz Analitik:** **Analytics & Logs → Web Analytics** üzerinden sitene gizlilik dostu izleme ekleyebilirsin. *(Eğer Web Analytics JS betiğini manuel eklersen, `public/_headers` içindeki `Content-Security-Policy` satırına `script-src` için `https://static.cloudflareinsights.com` ve `connect-src` için `https://cloudflareinsights.com` izinlerini eklemeyi unutma.)*
- **Özel Alan Koruması:** İleride sadece senin görebileceğin bir önizleme veya gizli alan açarsan **Zero Trust → Access** ile önüne tek kullanımlık e-posta OTP giriş duvarı koyabilirsin.

---

## 8. İçerik ve Bağlantıları Güncelleme

- Gezegen metinleri, koordinatlar, renkler, telemetri verileri veya sosyal medya/e-posta bağlantılarını güncellemek için **`public/src/config.js`** dosyasını düzenle.
- Değişiklik sonrası doğrulayıp yayınla:
  ```bash
  npm run verify
  # GitHub bağlıysa: git add . && git commit -m "Icerik guncellemesi" && git push
  # veya doğrudan: npm run deploy
  ```
