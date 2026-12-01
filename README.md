# Miel — Minimalist 3D Işık ve Gezegen Galerisi

Saf beyaz (`#FFFFFF`) zemin üzerinde gerçek zamanlı WebGL shader ile çalışan, sıfır çalışma zamanı bağımlılıklı, **Cloudflare Workers Static Assets** ve tek panel **Cloudflare WAF** mimarisine hazır kişisel 3D tasarım sitesi.

## Yerel Bilgisayarda Çalıştırma

Önce tek seferlik Wrangler geliştirme aracını kur:

```bash
npm install
```

Ardından Cloudflare Workers Static Assets ortamını (`_headers` ve SPA yönlendirmeleri dahil) birebir yerel olarak başlatabilirsin:

```bash
# Önerilen: Gerçek Cloudflare Workers ortamı
npm run dev

# Alternatif: Sıfır bağımlılıklı statik önizleme (Python)
npm run dev:static
```

Ardından tarayıcıda `http://localhost:8787` (veya `dev:static` için `http://localhost:8788`) adresini açman yeterli.

## Kullanılabilir Komutlar

| Komut | Açıklama |
| --- | --- |
| `npm run dev` | Cloudflare Workers Static Assets yerel geliştirme sunucusunu başlatır |
| `npm run dev:static` | Python ile basit statik önizleme başlatır (`public/` dizini) |
| `npm run verify` | Tüm dosya izolasyonunu, `wrangler.jsonc`, `_headers` ve JS sözdizimini doğrular |
| `npm run set-domain -- domainin.com` | `robots.txt`, `sitemap.xml`, `index.html`, `config.js` ve `wrangler.jsonc` dosyalarını kendi domainine ayarlar |
| `npm run set-domain -- domainin.com --strict` | Ek olarak `workers_dev` adresini kapatır ve `custom_domain` rotalarını etkinleştirir |
| `npm run deploy:dry-run` | Yayın paketini canlıya almadan doğrular |
| `npm run deploy` | Siteyi doğrudan Cloudflare Workers üzerine yayınlar |

## Proje Yapısı

Web üzerinden sunulan tüm dosyalar `public/` altında izole edilmiştir; ayar ve dokümantasyon dosyaları kesinlikle internete açık değildir:

```text
├── worker/
│   └── index.js                # Edge Firewall Worker (/wp-admin, /.env, /package.json 403 engeli, 405 metod filtresi, /_health, SPA fallback)
├── public/
│   ├── index.html              # Ana sayfa iskeleti, 3 WebGL sahnesi ve gezegen detay okuyucu modalı
│   ├── favicon.svg             # Minimalist Miel yıldız ikonu
│   ├── robots.txt              # Arama motoru yönlendirmesi
│   ├── sitemap.xml             # Site haritası
│   ├── _headers                # Güvenlik başlıkları (CSP, HSTS, X-Frame-Options) ve önbellek kuralları
│   ├── .assetsignore           # Yayın dışı tutulacak yerel sistem dosyaları
│   └── src/
│       ├── config.js           # Marka bağlantıları (Instagram, GitHub, E-posta) ve 3 gezegen verisi
│       ├── data/posts.js       # Dossier modalı veri eşleştirme modülü
│       ├── js/orbEngine.js     # Tek paylaşımlı WebGL context ile 3 özgün 3D shader motoru
│       ├── js/app.js           # Kaydırma animasyonları, paralaks, manyetik kapsül ve modal kontrolü
│       └── styles/main.css     # Saf beyaz minimalist tipografi, buzlu cam kapsüller ve mobil uyum
├── scripts/
│   ├── configure-domain.mjs    # Tek komutla domain yapılandırma aracı
│   └── verify-site.mjs         # Yayın öncesi güvenlik ve yapı doğrulama betiği
├── wrangler.jsonc              # Cloudflare Workers Static Assets + Edge Firewall yapılandırması
├── package.json                # Geliştirme, doğrulama ve yayın betikleri
├── .gitignore                  # Git tarafından izlenmeyecek yerel dosyalar
├── README.md                   # Proje özeti
└── CLOUDFLARE_SETUP.md         # Tek panel Cloudflare domain, SSL, WAF ve yayın rehberi
```

## Tasarım Notları (Bakım İçin Bağlam)

- Arka plan her zaman saf beyaz (`#FFFFFF`) tutulmalı; kutulu kart yığınları, alt arşiv ızgarası veya özel gradient oluşturucu eklenmemeli.
- Üst navigasyon çubuğu sabit (`fixed`) olmamalı (`position: absolute`); kaydırınca açılan bir bar bulunmamalı.
- `Miel` başlığı hero alanında anıtsal olarak öne çıkar, alt kısımda yalnızca tek satırlık sade kapanış imzası yer alır.
- Mobil (~390–430px) ve masaüstü görünüm uyumu ile `prefers-reduced-motion` desteği korunmalıdır.

## Tek Panel Cloudflare Yayını

Kendi domaininle tek panelden (DNS + SSL + WAF Firewall + DDoS + Workers Hosting) güvenli yayın için [CLOUDFLARE_SETUP.md](./CLOUDFLARE_SETUP.md) rehberini izle.
