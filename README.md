# LAVINIA لافينيا — Web Sitesi

Instagram mağazanız (**@lavinia.shop.iq**) için hazırlanmış, Arapça (RTL), mobil uyumlu
**sepet + WhatsApp sipariş** sistemli tek sayfalık e-ticaret sitesi.

## Dosyalar

| Dosya | Ne işe yarar |
|---|---|
| `admin.html` | **Yönetim paneli** — ürün, fiyat, fotoğraf, kategori ve ayar yönetimi (Türkçe arayüz) |
| `index.html` | Sitenin ana sayfası (metinler, bölümler) |
| `css/style.css` | Sitenin görünümü / tasarımı |
| `css/admin.css` | Yönetim panelinin görünümü |
| `js/products.js` | Ürünler, fiyatlar, kategoriler, WhatsApp numarası — **panel tarafından üretilir** |
| `js/admin.js` | Yönetim panelinin mantığı |
| `js/app.js` | Sepet, arama/filtre, WhatsApp sipariş mantığı |
| `img/` | Ürün fotoğraflarınızı buraya koyun |

## 🛠 Yönetim paneli (önerilen kullanım)

Tarayıcıda `admin.html` dosyasını aç (çift tıkla yeterli):

1. **Ürünler** sekmesi → `+ Yeni ürün` → ad (Arapça), fiyat, kategori, açıklama gir.
2. **Fotoğraf** → `Dosya Seç` ile bilgisayarındaki görseli seç (otomatik küçültülür ve siteye gömülür)
   **veya** `img/ürün.jpg` gibi bir yol yaz (fotoğraf `img/` klasöründe durur, dosya küçük kalır).
3. Sol listede ▲▼ ile sıralama, tıklayarak düzenleme, 🗑 ile silme.
4. **Kategoriler** sekmesi → yeni kategori ekle/sil (emoji + Arapça ad).
5. **Ayarlar** sekmesi → WhatsApp numarası, Instagram, iller.
6. **`⬇ products.js indir`** → inen dosyayı sitenin `js/` klasörüne at (eskisinin üstüne yaz).
7. Site klasörünü [Netlify Drop](https://app.netlify.com/drop)’a sürükle → yayında ✅

> Her değişiklik tarayıcında otomatik saklanır (taslak). Üstteki “● Yayınlamamış değişiklikler var”
> yazısı, indirilecek/ yayınlanacak değişiklik olduğunu söyler. **Yedekleme** ve **geri yükleme**
> de panelin “Yayınla / Yardım” sekmesindedir.

### Alternatif: dosyayı elle düzenlemek
`js/products.js` içindeki `PRODUCTS` listesine kayıt ekleyip site klasörünü yeniden yükleyebilirsin.
Ancak panelden yapılan dışa aktarımlar elle yapılan değişikliklerin üzerine yazar.

## Yapmanız gerekenler (kısa liste)

1. **WhatsApp numarası** → panelin **Ayarlar** sekmesi (Irak örneği: `0770 123 4567` → `9647701234567`;
   başında `+`, boşluk ve sıfır olmaz) → `⬇ products.js indir` → `js/` klasörüne at.
2. **Gerçek ürünler** → panelin **Ürünler** sekmesi (ad, fiyat, kategori, açıklama, fotoğraf).
   - `image` alanı boşsa sitede şık yer tutucu görünür; fotoğraf eklenince otomatik geçilir.
   - Fiyat **Irak Dinarı** olarak girilir (örn. `15000` → `15,000 د.ع`).
3. **Fotoğraflar** → ya panelde yükleyin (dosyaya gömülür) ya da `img/` klasörüne atıp
   `img/dosya.jpg` yolunu yazın. En iyi sonuç: **4:5 dikey**, en az 800×1000 piksel.
4. **Sitedeki metinler** (teslimat süreleri, istatistikler, “hakkında” metni) → doğrudan `index.html`.

> Panelin **Yayınla / Yardım** sekmesinde yedekleme/geri yükleme var. Siteye yüklerken
> `admin.html` ve `css/admin.css`/`js/admin.js` dosyalarını da gönderebilirsin; istersen
> yayına almadan önce bu üçünü silebilirsin (sitede gerekli değildir, sadece yönetimseldir).

## Sitenin açılması
`index.html` ve `admin.html` dosyalarına çift tıklayarak açabilirsiniz (sunucu gerekmez).

## Yayına alma (ücretsiz)
1. **Netlify Drop**: <https://app.netlify.com/drop> → klasörü sürükle → anında yayında.
2. **GitHub Pages**: repo oluşturup `index.html` ile yükleyin → Settings → Pages → Deploy.
3. Kendi alan adınızı (ör. `lavinia.shop`) Netlify/GitHub'a bağlayabilirsiniz.

## Sipariş akışı
Müşteri ürünleri sepete ekler → "إتمام الطلب عبر واتساب" → ad, telefon, il bilgileriyle
**hazır sipariş metni** WhatsApp'ta açılır → siz karşı taraftan onaylarsınız.
**Ödeme: kapıda nakit (الدفع عند الاستلام).** Online ödeme altyapısı yoktur.
