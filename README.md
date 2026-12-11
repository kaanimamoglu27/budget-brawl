# Budget Brawl

20 dolarlık açık artırma parti oyunu (Flix Toys). Herkesin bütçesi aynı; parçalar tek tek açık artırmaya çıkar, teklifler 1'er dolar artar. En iyi burgeri, takımı, kombini kim kurdu? Arkadaşlar ya da Arena oylar. Sporda skor tutulur.

- Oyun: `index.html` + `img/` + `fonts/` (tek dosya, internetsiz çalışır)
- Uygulama: `app/` (Capacitor 8, `com.flixtoys.budgetbrawl`, yalnızca iPhone, dikey; Android aynı klasör)
- Mağaza: `appstore/metadata.json` (TR + EN metinler, IAP), `appstore/screenshots/` (6,9"), `appstore/play/` (Play görselleri, tanıtım görseli, 512 simge)

## TestFlight
`app/VERSION` içindeki sürümle `testflight` dalına push → `.github/workflows/ios-testflight.yml` (Xcode 27 / iOS 27 SDK) derler, imzalar, yükler.
Gerekli repo secret'ları (Paty ve diğer Flix oyunlarındaki değerlerin aynısı): `APP_STORE_CONNECT_KEY_ID`, `APP_STORE_CONNECT_ISSUER_ID`, `APP_STORE_CONNECT_PRIVATE_KEY`, `APPLE_TEAM_ID`.
App Store Connect'i doldurmak: `asc-setup.yml` (bundle id, metinler, ekran görüntüleri, IAP, TestFlight grubu).

## Google Play
`android.yml` AAB üretir (`android-out` dalına). İmzalı paket için `ANDROID_KEYSTORE_*` secret'ları. targetSdk 36 (Play'in Ağustos 2026 kuralı).

## Reklam ve satın alma
- `app/www/ads-config.js`: AdMob kimlikleri boşken Google TEST reklamı. Gerçek kimlikler girilince `ads_audit.py` "GERÇEK" yazar.
- `app/www/native-bridge.js`: tek ürün `bb_premium` (tüketilemez). Önce teslim, sonra finish; `virtual.*` işlem sayılmaz; geri yükleme Ayarlar'da ve Premium ekranında.
- Rıza (UMP) → izleme izni (ATT) → AdMob sırası `ads.js` içinde.

## Bilinen sınır
Online eşleşme ve Arena'nın ortak veritabanı şu an Claude artifact çalışma ortamında. Uygulamada sunucu bağlanana kadar online eşleşme 10 sn sonra bota düşer, Arena cihazdaki günlük düellolarla çalışır. Mağaza yayınından önce bir arka uç (ör. Supabase/Firebase) bağlanmalı.
