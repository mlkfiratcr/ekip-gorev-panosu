# Kararlar

## 1. Telefonda tek sütun ve sütun seçme düğmeleri

- **Karar:** 900 pikselden dar ekranda tek sütun görünür. Üstte sabit duran To Do, In Progress ve Done düğmeleri görev sayılarını da gösterir ve sütunu değiştirir. Taşımadan sonra seçili sütun değişmez, nereye taşındığı altta yazar.
- **Neden:** To Do'da 103 görev var. Sütunları alt alta koysaydım In Progress'e ulaşmak için 103 kart kaydırmak gerekirdi. Sayılar sayesinde diğer sütunların durumu açmadan da görülüyor.
- **Alternatif:** Sütunları yatay kaydırmak. 375 pikselde yandaki sütunun varlığı zor fark edilir ve dikey kaydırmayla karışır.
- **Bedeli:** Telefonda iki sütun yan yana karşılaştırılamaz.

## 2. Taşımanın asıl yolu tek düğme

- **Karar:** Kartta yalnızca gidilebilecek sütunun düğmesi var. Taşınamıyorsa düğme soluklaşır ve nedeni yanında yazar ("1 alt görev tamamlanmadı."); basılırsa alt görevler açılır. Kural `domain/taskRules.ts` içindeki `checkMove` fonksiyonunda tek yerde; düğme, sürükle-bırak ve `useBoard` onu kullanır.
- **Neden:** Her görevin gidebileceği en fazla bir sütun var, menüde seçilecek bir şey olmazdı. Düğme fareyle, dokunarak ve klavyeyle aynı çalışıyor.
- **Alternatif:** Üç durumu listeleyen bir menü veya yalnızca sürükle-bırak. İkincisinde klavye için yine ayrı bir yol gerekirdi.
- **Bedeli:** Görevler geri taşınamadığı için yanlış basılan düğmenin dönüşü yok. Her taşımada onay istemek 200 görevde yorucu olacağı için eklemedim.

## 3. Durum yönetimi: tek `useReducer`, ek kütüphane yok

- **Karar:** Görevler `useBoard` içindeki tek reducer'da durur ve bileşenlere prop olarak iner.
- **Neden:** Tek ekran ve tek veri kaynağı var; prop en fazla App → Board → Column → TaskCard yolunu izliyor. Taşımanın başlaması, kaydedilmesi ve geri alınması aynı görev üzerinde art arda çalıştığı için bunları adlı eylemler olarak tek dosyada görmek ve arayüzsüz test etmek kolay.
- **Alternatif:** Redux Toolkit veya Zustand; sunucu verisi için TanStack Query.
- **Bedeli:** Yeni sayfalar eklenirse prop zinciri uzar. Önbellek ve otomatik yeniden deneme gibi özellikler hazır gelmez.

## 4. Gecikme takvim yaprağıyla gösteriliyor

- **Karar:** Son tarih kartın solunda takvim yaprağı gibi duruyor. Görev geciktiyse yaprak kırmızı oluyor ve kaç gün geciktiği yazıyor. Kırmızı yalnızca gecikme ve hata için kullanılıyor; öncelik çubuk sayısı ve yazıyla anlatılıyor. Sütunlar son tarihe göre sıralı.
- **Neden:** Verilen dosyada yüksek öncelikli 67 görev var. Öncelik de kırmızı olsaydı gecikmiş görevler aralarında kaybolurdu. Gün sayısı yazdığı için bilgi yalnızca renge de dayanmıyor.
- **Alternatif:** Tarihi kartın altına küçük yazıp gecikince rengini değiştirmek.
- **Bedeli:** Yaprak kartın genişliğinden yaklaşık 70 piksel alıyor, telefonda başlıklar daha çok satıra bölünüyor. Önceliğe göre sıralama yok.

## 5. Düzensiz veriyi düzeltmek yerine göstermek

- **Karar:** Veriyi değiştirmedim, arayüzü ona göre kurdum:

| Veride bulunan | Panoda |
| --- | --- |
| 5 görevde atanan kişi yok | "Atanmamış" yazar, filtrede de seçilebilir |
| 6 görevde son tarih yok | "Tarih yok" yazar, sütunun sonunda durur, gecikmiş sayılmaz |
| Yaklaşık 200 karakterlik başlıklar ve boşluksuz bir bağlantı | Başlık kesilmez, satırlara bölünür |
| 96 başlık iki kez kullanılmış | Kartta görev numarası görünür |
| 65 görevde alt görev yok | Alt görev satırı gösterilmez, görev Done olabilir |
| 5 görevde alt görevler bitmiş ama durum In Progress | Kendiliğinden taşınmaz; bitirme kararı kullanıcının |

- **Neden:** Atanmamış bir görev ekibin görmesi gereken bir bilgi; gizlemek veya varsayılan kişi atamak onu saklardı.
- **Alternatif:** Eksik kayıtları yüklerken elemek veya doldurmak.
- **Bedeli:** Uzun başlıklı kartlar sütunda çok yer kaplıyor.

## Belgede belirtilmeyen durumlar

- **Done'daki alt görevler kilitli.** İşaret kaldırılabilseydi tamamlanmamış alt görevi olan bir Done görevi oluşurdu.
- **Son tarihi bugün olan görev gecikmiş sayılmaz.**
- **Formda başlık ve öncelik zorunlu**, öncelik "Orta" seçili gelir. Kişi ve tarih isteğe bağlı, çünkü verilen dosyada da boş olabiliyorlar. Geçmiş tarih kabul edilmez; görev gecikmiş olarak doğmasın.
- **Taşımadan sonra klavye odağı aynı sütundaki sıradaki karta geçer.** Yoksa odak kaybolur ve kullanıcı sayfanın başına dönerdi.

## Bilerek yapmadıklarım

- **Kalıcı kayıt:** Belge istemiyor; `localStorage` eklemek verilen dosyayla çakışan ikinci bir veri kaynağı olurdu.
- **Alt görev işaretini servise göndermek:** Kaydetme ve geri alma akışını taşıma üzerinde gösterdim. Gerçek sunucuda aynı akış alt görevlere de gerekir.
- **Görev silme ve düzenleme:** Belgede yok.

## Düşünme sorusu

**1. Mehmet ekranda ne görmeli? Neden?**

Kart In Progress sütununa geri dönmeli ve üzerinde "Kaydedilemedi, görev geri alındı. Yeniden deneyin." yazmalı. Kart Done'da kalsaydı Mehmet işin bittiğini sanır, ekip ise görevi hâlâ In Progress görürdü. Kart sessizce dönseydi de nedenini anlamazdı. Mehmet iki saniyede başka bir yere kaydırmış olabilir; bu yüzden aynı bilgi görevin adıyla ekranın altında da görünür ve o kapatana ya da yeni bir işlem yapana kadar kalır.

**2. Bunu kodunda nasıl yönetirdin?**

Bunu kodladım; adresin sonuna `?hata=kayit` ekleyerek denenebilir. `useBoard.moveTask` sırasıyla şunları yapar:

1. `moveStarted`: kartı hemen taşır ve görevi "kaydediliyor" diye işaretler. Bu sırada aynı görev yeniden taşınamaz, böylece iki istek birbirini ezmez.
2. `saveStatus`: değişikliği servise gönderir.
3. Başarılıysa `moveSaved` işareti kaldırır. Başarısızsa `moveFailed` yalnızca o görevin durumunu eski değerine döndürür.

Bütün listenin eski kopyasına dönmüyorum, çünkü o iki saniyede Mehmet başka bir görevi değiştirmiş olabilir ve o değişiklik silinirdi. Bunu `boardReducer.test.ts` doğruluyor.

## Ek özellikler

- **Kaydedilemeyen taşımayı geri alma:** Düşünme sorusunu çalışır halde göstermek için ekledim. Kullanıcı taşırken beklemiyor, hata olursa da yanlış bilgiyle kalmıyor.
- **Sürükle-bırak:** Pano kullanan biri önce kartı tutup çekmeyi dener. Kart tutulunca izin veren sütun "Buraya bırakın", diğerleri nedenini yazıyor; böylece taşıma kuralları denerken öğreniliyor. Tarayıcının kendi sürükleme özelliği yettiği için kütüphane eklemedim. Bedeli: dokunmatik ekranda çalışmıyor, orada düğme var.
- **Ekip şeridi:** Kişi filtresi açılır liste yerine iş yükünü de gösteren düğmeler. Gecikmiş 51 görevin kimlerde biriktiği filtre denemeden görülüyor. Çubukların uzunluğu en çok açık işi olan kişiye göre. Bedeli: ekip büyürse şerit yana kaydırılır, 15-20 kişide açılır liste daha uygun olurdu.
- **Taşıma animasyonu:** Sütunlar tarihe göre sıralı olduğu için taşınan kart 50 kartın arasına girip gözden kayboluyordu. Şimdi hedef sütun o karta kayıyor, kart yeni yerine süzülüyor ve kısa süre parlıyor. React'in `ViewTransition` bileşenini kullandım, ek paket yok. Desteklemeyen tarayıcıda kart animasyonsuz taşınır; işletim sisteminde hareketi azaltmayı seçenlere animasyon gösterilmez.
- **Filtrelerin adres satırında durması:** Sayfa yenilenince korunuyor ve "Can'ın yüksek öncelikli görevleri" gibi bir görünüm bağlantı olarak ekip arkadaşına gönderilebiliyor. Kütüphane gerekmedi, `useFilters.ts` yeterli oldu.
- **Türkçe karaktere duyarsız arama:** "odeme" yazınca "Ödeme" bulunuyor; Türkçe klavye kullanmayanlar da görevi bulabiliyor.
- **Otomatik test ve canlı demo:** GitHub Actions testleri temiz bir bilgisayarda çalıştırıyor ve geçerse panoyu GitHub Pages'e koyuyor. Projeyi incelemek için kurulum gerekmiyor.
