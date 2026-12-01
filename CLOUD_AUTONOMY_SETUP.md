# Miel — Bulut Tabanlı Otonom 3D Geliştirme Kurulum Rehberi

Bu yapı sayesinde bilgisayarın **tamamen kapalıyken** bile Miel sitesi her gün Türkiye saatiyle **09:00, 13:00 ve 17:00** saatlerinde (günde en fazla ~2,5 saatlik toplam çalışma kotasıyla) otomatik olarak geliştirilir: sıradaki 3D WebGL tasarımını veya iyileştirmeyi ekler, statik + gerçek tarayıcı (WebGL, mobil, modal) QA testlerini geçirir, GitHub'a commit atar ve **Cloudflare Workers (`miel-archive`)** canlı sitesini günceller.

---

## 1. GitHub'da Repo Oluştur ve Kodu Gönder

1. GitHub'da yeni bir repo aç (ör. `miel-archive`, **Public** önerilir: Public repolarda GitHub Actions ücretsiz ve sınırsızdır; Private repolarda aylık 2.000 ücretsiz dakika kotası vardır ve bu plan ayda ~600–900 dakika kullanır).
2. Yerel proje klasöründe PowerShell açıp aşağıdaki komutları çalıştır (`KULLANICI_ADIN` kısmını kendi GitHub kullanıcı adınla değiştir):

```powershell
cd "c:\Users\Ege\OneDrive\Desktop\Yeni klasör"
git remote add origin https://github.com/KULLANICI_ADIN/miel-archive.git
git push -u origin main
```

---

## 2. GitHub Actions Gizli Anahtarlarını (Secrets) Ekle

GitHub deponda **Settings → Secrets and variables → Actions → New repository secret** yolunu izle ve şu 3 anahtarı ekle:

| Secret Adı | Nereden Alınır / Değeri |
| :--- | :--- |
| `GEMINI_API_KEY` | [Google AI Studio API Keys](https://aistudio.google.com/apikey) üzerinden yeni API anahtarı oluştur |
| `CLOUDFLARE_API_TOKEN` | Cloudflare Dashboard → **My Profile → API Tokens → Create Token → Edit Cloudflare Workers** şablonunu kullan (`Account Resources`: kendi hesabın) |
| `CLOUDFLARE_ACCOUNT_ID` | `e8ab6488d45fe92076f1d5459229d56e` |

> [!TIP]
> İstersen **Settings → Secrets and variables → Actions → Variables** altına `GEMINI_MODEL` adında isteğe bağlı bir değişken ekleyerek kullanılacak modeli belirleyebilirsin; boş bırakılırsa Gemini CLI varsayılan modeli kullanır.

---

## 3. İlk Çalıştırma ve Kontrol

1. GitHub deponda **Actions** sekmesine gir.
2. Sol menüden **Miel Autonomous 3D Evolution** iş akışını seç.
3. **Run workflow** butonuna tıkla (istersen özel görev yazabilir veya boş bırakıp `AUTONOMOUS_ROADMAP.md` içindeki sıradaki `04 · Lyra-7c` eserini başlatabilirsin).
4. Bundan sonra cihazın kapalı olsa bile her gün **09:00, 13:00 ve 17:00 (TR)** saatlerinde otomatik çalışır; yalnızca `npm run verify`, `npm run deploy:dry-run` ve `npm run qa` testlerinden geçen sürümler canlıya çıkar.

---

## 4. Durdurma ve Geri Alma

- **Geçici durdurma:** GitHub → **Actions → Miel Autonomous 3D Evolution → `...` → Disable workflow**.
- **İstenmeyen bir turu geri alma:**
  ```powershell
  git pull origin main
  git revert HEAD
  git push origin main
  ```
  Ardından istersen `npx wrangler deploy` ile bir önceki sürümü anında tekrar yayınlayabilirsin.
