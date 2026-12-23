# Mağaza ekran görüntüleri

1. **Ham çekim:** `tools/store_shots.js` oyunu gerçek motoruyla, sahte saatle oynatıp 6 dilde 7 sahne çeker (oyuncu adı Kaan).
   GitHub'da "Mağaza görselleri (ham çekim)" iş akışı çalıştırılır (langs girdisi: tr,en,ar,fr,de,es); çıktı `magaza-gorselleri-ham` dalına yazılır.
2. **Birleştirme:** `GAMES=34 python3 tools/magaza/compose.py <raw klasörü> <çıktı>`: başlık, rozet, ikon ve telefon çerçevesiyle
   6,9" (1320x2868, `appstore/screenshots`) ve 6,5" (1284x2778, `appstore/screenshots-65`) görselleri üretir. Başlıklar `captions.py` içinde.
   Yazı tipleri: Bricolage Grotesque (fonts/ içindeki latin + latin-ext birleştirilir), Arapça için Cairo, emoji için Noto Color Emoji.
3. **Yükleme:** `app/tools/asc_setup.py --only screenshots` 6,9" setini her dil için App Store Connect'e yükler.
