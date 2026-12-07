# Ay Sonu — Asgariye Sığdır

Asgari maaşla çalışan 1 kişi Türkiye'de ay sonunu getirebilir mi?

**Ay Sonu**, 2026 güncel net asgari ücretini (`₺28.075,50`) gerçek Türk süpermarket fiyatları (**BİM, A101, ŞOK, Migros, CarrefourSA, Tarım Kredi, Hakmar** + **İstanbul Halk Ekmek**), kira, elektrik-su-doğalgaz-telefon-internet faturaları, ulaşım, sağlık ve temel günlük ihtiyaçlarla harcamaya çalıştığın etkileşimli bir yaşam maliyeti simülasyonudur.

## Özellikler
- **Otomatik Güncellenen Gerçek Market Fiyatları:** [`scripts/update-prices.mjs`](scripts/update-prices.mjs) + GitHub Actions ile her gün `marketfiyati.org.tr` üzerinden güncel fiyatlar yenilenir.
- **232 Gerçek Fotoğraflı Ürün & Gider Kalemi:** Kira, faturalar, ulaşım, sağlık, bakliyat, meyve-sebze, et-tavuk, süt-kahvaltılık, kişisel bakım, temel giyim ve günlük yaşam harcamaları.
- **Düzenlenebilir Kişisel Fiyatlar:** Her ürünün fiyatına tıklayıp kendi kiranı, faturanı veya yerel market fiyatını girebilir, tek tıkla ortalama/market fiyatına dönebilirsin.
- **Canlı Satır Toplamı (`Fiyat × Adet`) & Eksi Bakiye (Kredi Kartı Borcu) Modu:** Bakiye sıfırlandığında kredi kartıyla eksiye düşme takibi veya `0'da Dur` modu.
- **Paylaşılabilir Fiş PNG (Story) & Özet Kopyalama:** Oluşturduğun aylık harcama fişini tek tıkla PNG olarak indir.

## Yerel Geliştirme

```bash
npm install
npm run update-prices
npm run dev
```
