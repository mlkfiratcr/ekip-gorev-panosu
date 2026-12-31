# Ekip Görev Panosu

Küçük bir yazılım ekibinin görevlerini To Do, In Progress ve Done sütunlarında takip ettiği pano. Intellium frontend staj vaka çalışması için React ve TypeScript ile geliştirildi. Kararların nedenleri [KARARLAR.md](KARARLAR.md) dosyasında.

**Canlı demo:** https://mlkfiratcr.github.io/ekip-gorev-panosu/

![Mehmet'in görevleri seçiliyor, bir kart sürüklenirken Done sütunu nedenini söyleyerek reddediyor, In Progress kabul ediyor](docs/tanitim.gif)

## Öne çıkanlar

- **Kurallar görünür:** Kart sürüklenirken her sütun kabul edip etmediğini ve nedenini söyler. Aynı kurallar düğmede de geçerlidir.
- **Ekip iş yükü:** Üstteki şerit kimde kaç açık ve gecikmiş iş olduğunu gösterir, tıklanınca o kişiye göre filtreler.
- **Beklemeden taşıma:** Kart hemen yer değiştirir; kaydedilemezse nedenini söyleyerek geri döner.
- **Klavye ve telefon:** Bütün işlemler fare olmadan yapılabilir. Telefonda sütunlar tek tek gösterilir.

| Bilgisayar | Telefon |
| --- | --- |
| <img src="docs/bilgisayar.png" alt="Üç sütun yan yana, gecikmiş görevler kırmızı takvim yaprağıyla görünüyor" width="620"> | <img src="docs/telefon.png" alt="Tek sütun ve üstte sütun seçme düğmeleri" width="220"> |

## Kurulum ve çalıştırma

Gereken: [Node.js](https://nodejs.org) 22.12 veya üzeri.

```bash
npm install
npm run dev
```

Pano http://localhost:5173 adresinde açılır.

| Komut | Ne yapar? |
| --- | --- |
| `npm test` | Testleri bir kez çalıştırır |
| `npm run build` | Tür denetimi yapar ve yayın sürümünü `dist` klasörüne üretir |
| `npm run preview` | Üretilen sürümü açar |

`main` dalına her gönderimde testler GitHub Actions'ta çalışır; geçerse canlı demo güncellenir.

## Hata durumlarını görmek

Adresin sonuna eklenir, canlı demoda da çalışır.

| Ek | Ne olur? |
| --- | --- |
| `?hata=1` | İlk yükleme başarısız olur. "Tekrar dene" ikinci denemede panoyu açar. |
| `?hata=kayit` | Pano açılır, ancak taşıma kaydedilemez: kart önce yer değiştirir, yaklaşık 1 saniye sonra geri döner. |

Boş sonuç görünümü için aramaya listede olmayan bir kelime yazmak yeterli.

## Klasörler

```
src/
  api/         gorevler.json üzerinde çalışan sahte API (istek başına 1 sn bekler)
  domain/      Arayüzden bağımsız kurallar: taşıma, tarih, filtre, form doğrulama
  hooks/       Pano durumu (useBoard, boardReducer) ve filtreler (useFilters)
  components/  Ekran parçaları ve stilleri
```

## Testler

- Taşıma kuralları: sıra atlama, geri taşıma, tamamlanmamış alt görev
- Gecikme, arama, filtre, sıralama ve form doğrulama
- Kaydedilemeyen taşımanın yalnızca ilgili görevi geri alması
- Ekranda: yükleme hatası ve tekrar deneme, engellenen taşıma, geri alınan taşıma, sürükle-bırak, filtreler ve ekip şeridi

## Bilinen sınırlar

- Değişiklikler sayfa yenilenince kaybolur; yalnızca arama ve filtreler korunur.
- Sürükle-bırak fareyle çalışır; dokunmatik ekranda taşıma düğmesi kullanılır.
- Alt görev işaretleri servise gönderilmez, yalnızca ekrandaki durumda tutulur.
- Geliştirme sırasında yapay zeka aracından yararlanıldı.
