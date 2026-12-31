# Ekip Görev Panosu

Küçük bir yazılım ekibinin görevlerini To Do, In Progress ve Done sütunlarında takip ettiği pano. Intellium frontend staj vaka çalışması için React ve TypeScript ile geliştirildi. Kararların nedenleri [KARARLAR.md](KARARLAR.md) dosyasında.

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

## Hata durumlarını görmek

| Adres | Ne olur? |
| --- | --- |
| `/?hata=1` | İlk yükleme başarısız olur. "Tekrar dene" ikinci denemede panoyu açar. |
| `/?hata=kayit` | Pano açılır, ancak taşıma kaydedilemez: kart önce yer değiştirir, yaklaşık 1 saniye sonra geri döner. |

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
- Ekranda: yükleme hatası ve tekrar deneme, engellenen taşıma, geri alınan taşıma, filtreler

## Bilinen sınırlar

- Değişiklikler sayfa yenilenince kaybolur; yalnızca arama ve filtreler korunur.
- Alt görev işaretleri servise gönderilmez, yalnızca ekrandaki durumda tutulur.
- Geliştirme sırasında yapay zeka aracından yararlanıldı.
