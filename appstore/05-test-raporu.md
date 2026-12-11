# Budget Wars: test raporu (11 Aralık 2026)

## Nasıl test edildi (dürüst özet)
- **10.000 sentetik oyuncu:** Oyunun gerçek motoru üzerinde 10.000 tam oyun oynatıldı. Her oyuncuya ayrı özellikler verildi:
  - Yaş grubu: 7–12, 13–17, 18–24, 25–34, 35–49, 50+.
  - Cinsiyet.
  - Oyunculuk deneyimi.
  - Tepki süresi.
  - Okuma ve anlama düzeyi.
  - Teklif tarzı: agresif, temkinli, değerci, rastgele, son dakikacı.
  - Ekran boyutu.
  - Bütçe: 20, 50 veya 100.

  Bunlar kural tabanlı yapay oyunculardır, 10.000 ayrı dil modeli değildir. Ölçtükleri şeyler: elinde hiç parça olmadan bitirmek, harcanmayan bütçe, isteyip kaçırdığı parçalar, fazla ödeme.
- **Ekran denetimi:** Bütün ana ekranlar 4 telefon boyutunda (360x640, 375x667, 390x844, 430x932) çekildi. Taşma, kesilme ve hata kontrol edildi.
- **Avatar:** 48 rastgele avatar yan yana çizilip birbirinden ayırt edilebilirlikleri incelendi.
- **Gerileme testleri:** 28 oyun × 3 bütçe motor simülasyonu, iki cihazlı online eşleşme, TR / EN / AR dil turları. Hepsi hatasız geçti.
- **Gerçek kullanıcı:** Henüz denenmedi. TestFlight'ta Onat, Kaan, Ediz ve Flix hesabı oynamalı.

## Çoğunluğun yaşadığı sorunlar ve yapılan düzeltmeler
| Bulgu | Kimde | Düzeltme |
|---|---|---|
| Kontrol paneli sola sıkışıyordu, ekranı doldurmuyordu, "Teklif ver" iki satıra bölünüyordu | Bütün ekranlar (bir CSS kuralı çakışıyordu) | Panel tam genişlik oldu, miktar ortada büyük, butonlar eşit dağılıyor |
| Küçük ekranda (iPhone SE, 360x640) butonlar ekranın altından taşıyordu | Oyuncuların %26'sı | Kısa ekranlar için sıkı yerleşim: yazılar ve görseller küçülüyor, hepsi sığıyor |
| Bütçe 50$ / 100$'da oyuncular parayı harcamıyordu: ortalama %77–83'ü kalıyordu, %24–39'u elinde hiç parça olmadan bitiriyordu | Bütün yaşlar | Kartın altına "💡 Sana değeri ~$X · Kalan N parça · parça başı ~$Y" ipucu eklendi. Simülasyonda elinde parça olmadan bitenler %13,3'ten %4,6'ya, harcanmayan para %54'ten %25'e indi |
| Yeni oyuncu ilk oyunlarda bota çok kaybediyordu (rastgele/temkinli oynayanlar %2–36) | 7–12 yaş ve oyun oynamayanlar | İlk 3 oyunda bot daha yumuşak (en fazla değerinin %75'i kadar teklif veriyor) |
| İlk oyunda ne yapılacağı açık değildi | Okuma düzeyi düşük olanlar | İlk oyunda tek seferlik ipucu ("Miktarı seç, Teklif ver'e bas, istemiyorsan Pas") ve yanıp sönen Teklif ver butonu |
| Oyuncu adları HUD'da "Bot ..." diye kesiliyordu | Bütün ekranlar | Ad ve para iki satıra bölündü, adlar tam görünüyor |
| Bütçe seçim menüsü ekranın ortasında yüzüyordu | Uzun ekranlar | Bütün menüler telefonun altından açılan sayfa oldu (başparmakla erişim) |
| Bütçe menüsünde "Ultimate Burger" (İngilizce) ve anlamsız "7–9" yazıyordu | TR | "Önce bütçeni seç: büyük bütçe, daha çok parça" ve "7–9 parça" |
| Avatarlar birbirine benziyordu (hepsi aynı yuvarlak yüz) | — | Yeni "Şekil" seçeneği (yuvarlak, Flix tepeli, kare, uzun, kulaklı). Zar butonu en üste taşındı, seçim yapınca avatar zıplıyor. 8 renk × 5 şekil × 5 göz × 5 ağız × 8 şapka × 5 aksesuar = 40.000 kombinasyon |
| Arena kartında görsel üstte, isim altta, arada boşluk | Uzun ekranlar | İçerik kartın ortasında toplandı |
| Türkçe büyük harf: kötü karakter adı "KOZMIK TITAN" gibi yanlış yazılıyordu | TR | Türkçe büyük harf kuralı (İ) kullanılıyor |
| Mağaza görselinde konfeti parçaları yazının üstüne biniyor, harf bozukmuş gibi görünüyordu | Mağaza görselleri | Konfeti yalnızca yazısız alana konuyor |
| Premium ekranında "Altın profil çerçevesi" yazıyordu ama böyle bir şey yoktu | — | "Profilinde Premium rozeti" (gerçekten var) |

## Sentetik oyuncu sonuçları (öncesi → sonrası)
| | Elinde hiç parça yok | Harcanmayan bütçe |
|---|---|---|
| Hepsi (10.000) | %13,3 → %4,6 | %54 → %25 |
| 50$ bütçe | %24,4 → %7,5 | %77 → %33 |
| 100$ bütçe | %39,2 → %14,8 | %83 → %34 |
| 7–12 yaş | %11,3 → %8,7 | %48 → %38 |

Cinsiyete göre anlamlı fark çıkmadı (kadın %13,0, erkek %13,6 elinde parça olmadan bitirme).

## Açık kalanlar
- Online eşleşme ve Arena'nın ortak veritabanı uygulamada sunucuya bağlanmalı (şu an bota düşüyor ve cihazdaki günlük düellolar gösteriliyor).
- Gerçek AdMob kimlikleri, gizlilik ve şartlar sayfaları, paket kimliği onayı.

## v26 ek düzeltmeler (11 Aralık, sahibin isteği)
- Oyunun adı **Budget Wars** oldu (paket kimliği com.flixtoys.budgetwars).
- Nadir / Sıradan / Efsane / "Kimse istemez" etiketleri ve parlamaları kaldırıldı.
- Yiyeceklere yönelik yargılayıcı yazılar kaldırıldı: "🤢 Kimse istemez ama biri alacak", "Ananas + turşu olmaz", "Mide bulandırıcı", "Felaket Burger", "Kâbus Pizza" gibi. Bunların yerine nötr adlar geldi ("Cesur Burger", "Sıra Dışı Pizza"). Eksi puanlı kombolar kaldırıldı. "En kötüsü" oyunundaki tuvalet esprisi "Otelin yanında inşaat" oldu.
- Nasıl oynanır artık tek ekran: gerçek oynanıştan 17 saniyelik sessiz video (TR/EN) ve 3 kısa adım.
