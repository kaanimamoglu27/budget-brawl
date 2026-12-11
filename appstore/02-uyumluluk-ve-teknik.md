# Budget Brawl: uyumluluk ve teknik kurulum

## 1. Kimlikler (onay bekliyor)
| | Değer |
|---|---|
| Paket kimliği (bundle id / applicationId) | `com.flixtoys.budgetbrawl` |
| Sürüm | 1.0.0 (build 1) |
| Premium IAP | `com.flixtoys.budgetbrawl.premium` (tüketilmeyen ürün, ₺149,99) |
| Gizlilik | https://flixgamestudios.com/privacy (şu an yer tutucu: sayfa yayında olmalı) |
| Kullanım şartları | https://flixgamestudios.com/terms |
| KVKK | https://flixtoysofficial.com/kvkk |
| Destek e-postası | flixofficial2025@gmail.com (öneri) |

## 2. Derleme
- **iOS:** Xcode 27 ve iOS 27 SDK, en düşük iOS 16. Capacitor sarmalayıcı (`capacitor/` klasörü).
- **Android:** Play, 31 Ağustos 2026'dan beri yeni uygulamalar ve güncellemeler için **targetSdk 36 (Android 16)** istiyor. compileSdk 36, minSdk 24. AAB formatında yükle.
- Fontlar artık oyunun içinde (`fonts/`); internet yokken de yazılar doğru görünür.

## 3. AdMob
Şu an Google'ın herkese açık **test** kimlikleri kullanılıyor. Yayından önce gerçek kimlikler girilmeli; gerçek kimlikle kendi reklamına tıklamak hesabı kapatır, test cihazlarını kaydet.
- iOS `Info.plist`: `GADApplicationIdentifier`, `NSUserTrackingUsageDescription`, Google'ın güncel `SKAdNetworkItems` listesi (dosyada).
- Android `AndroidManifest.xml`: `com.google.android.gms.ads.APPLICATION_ID` meta verisi, `com.google.android.gms.permission.AD_ID` izni.
- **UMP (rıza formu):** AB/İngiltere için Google'ın sertifikalı rıza formu zorunlu. Oyundaki kendi rıza ekranı bu formu çağıracak şekilde bağlanmalı (kodda `CONSENT` noktası hazır).
- **ATT:** iOS'ta izleme izni UMP'den sonra sorulur; reddedilirse kişiselleştirilmemiş reklam.
- **app-ads.txt:** `flixgamestudios.com/app-ads.txt` kök dizinde olmalı (dosya bu klasörde, yayıncı kimliğiyle doldurulacak). Mağaza sayfasındaki "geliştirici web sitesi" bu alan adı olmalı.
- Sıklık: geçiş reklamı en erken 2. oyundan sonra, en az 90 saniye arayla; ödüllü reklam yalnız isteğe bağlı (günlük sandık). Çocuklara yönelik değil: yaş 9+, "Families" programına girmiyoruz.

## 4. App Store gizlilik etiketleri (App Privacy)
| Veri | Topluyor mu | Bağlı mı | İzleme | Amaç |
|---|---|---|---|---|
| Cihaz kimliği (IDFA) | Evet (ATT izni varsa) | Hayır | Evet | Üçüncü taraf reklam |
| Ürün etkileşimi | Evet | Hayır | Evet | Reklam, analitik |
| Reklam verisi | Evet | Hayır | Evet | Üçüncü taraf reklam |
| Kaba konum (IP'den, AdMob) | Evet | Hayır | Evet | Üçüncü taraf reklam |
| Kullanıcı içeriği (takma ad, Arena başlığı) | Evet | Evet (oyun içi kimlik) | Hayır | Uygulama işlevi |
| Satın alımlar | Evet | Evet | Hayır | Uygulama işlevi |
| Çökme verisi | Evet | Hayır | Hayır | Uygulama işlevi |

`PrivacyInfo.xcprivacy` dosyası bu klasörde: UserDefaults (CA92.1) ve dosya zaman damgası API gerekçeleri, takip alan adları boş (AdMob SDK kendi manifestini getiriyor).

## 5. Google Play veri güvenliği (Data Safety)
- Toplanan: Cihaz/diğer kimlikler (reklam kimliği), uygulama etkileşimleri, çökme kayıtları, kaba konum (reklam ağı), kullanıcı içeriği (takma ad).
- Paylaşılan: reklam kimliği, etkileşim, kaba konum → Google AdMob (reklam).
- Aktarımda şifreli: evet. Veri silme talebi: evet (Ayarlar › Verilerimi sil + e-posta). Zorunlu: takma ad; diğerleri rızaya bağlı.
- Reklam içerir: **evet**. Uygulama içi satın alma: **evet**.

## 6. Kullanıcı içeriği kuralları (bu turda eklendi)
Arena'da başkalarının takma adı ve başlığı görünüyor. Bu yüzden App Store kural 1.2 ve Play UGC politikası gereği:
- Uygunsuz kelime filtresi (isim ve Arena başlığı)
- Her düelloda **⋯ › Bildir / Engelle** (eklendi, v20)
- Bildirimler `reports` koleksiyonuna düşer; 24 saat içinde incelenmeli (sorumlu kişi atanmalı)
- Kullanım şartlarında "kötüye kullanım yasak" maddesi

## 7. İnceleme notu (App Review Notes)
> Budget Brawl is a party game. Players bid with an in-game virtual budget ($20, not real money) on items to build the best burger, team, outfit, etc. There is no real-money gambling, no prizes and no purchasable currency. The only IAP is a one-time Premium unlock (removes ads, unlocks all games). Restore Purchases is in Settings. Online play needs no login. Report/block is available on every Arena duel.

## 8. Gönderim kontrol listesi
- [ ] Paket kimliğini onayla, App Store Connect ve Play Console'da uygulama kaydını aç
- [ ] Gerçek AdMob uygulama ve birim kimliklerini gir, app-ads.txt yükle
- [ ] Gizlilik / şartlar / KVKK sayfalarını yayınla
- [ ] Premium IAP ürününü iki mağazada da oluştur, "Satın alımları geri yükle" düğmesini test et
- [ ] TestFlight + Play kapalı test: Onat, Kaan, Ediz, Flix hesabı (Play'de yeni kişisel hesaplar için 14 gün boyunca 12 testçi kuralına dikkat; kurumsal hesapta yok)
- [ ] Ekran görüntüleri: iOS 6.9" (1320x2868) ve Play telefon (1080x1920) TR + EN (hazır)
- [ ] Feature graphic 1024x500 (hazır), simge 1024 ve 512 (hazır)
- [ ] Yaş anketleri (Apple yaş sınırı + IARC), veri güvenliği formu
- [ ] Play ön kayıt ve App Store ön sipariş aç (bkz. pazarlama planı)
