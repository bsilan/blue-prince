# Malikane: Oda Bulmacası

Blue Prince'in oda-taslama (drafting) ve kaynak yönetimi dinamiklerinden
esinlenen, mobil tarayıcıda oynanan bir grid bulmaca oyunu prototipi.

## Oynanış

- Her gün, malikanenin girişinden (🏛️) başlarsın.
- Boş ama mevcut bir odaya komşu olan hücrelere dokunarak genişleyebilirsin.
- Genişlediğinde 3 rastgele oda kartından birini seçersin (Koridor, Kasa,
  Çıkmaz Sokak, Gizli Geçit, Kemer Odası...).
- Her oda bir **adım** (👣) maliyeti ve kendine özgü ödül/maliyetler
  (anahtar 🔑, mücevher 💎) taşır.
- Amaç, adımların bitmeden en üst sıradaki **Kemer Odası**'na (👑)
  ulaşmak. Adımların biterse gün sona erer ve yeniden başlayabilirsin
  (roguelike döngü). En iyi keşif sayın kaydedilir.

## Geliştirme

```bash
npm install
npm run dev      # tarayıcıda canlı geliştirme
npm run build    # tip kontrolü + üretim derlemesi (dist/)
npm run preview  # üretim derlemesini yerelde önizle
```

Proje Vite + TypeScript + [Phaser 3](https://phaser.io/) ile yazıldı; grid
Phaser canvas üzerinde, HUD/draft/oyun-sonu panelleri ise DOM/CSS
katmanında (mobil dokunmatik etkileşim için) render edilir.

## Mobil pakete dönüştürme (Capacitor)

Bu ortamda native Android/iOS derlemesi yapılamıyor, ama proje buna hazır:

```bash
npm install @capacitor/core @capacitor/cli
npx cap add android   # veya: npx cap add ios
npm run build
npx cap sync
npx cap open android  # Android Studio / Xcode ile derle
```

`capacitor.config.json` dosyası `webDir` olarak `dist` klasörünü işaret
eder, `npm run build` sonrası `npx cap sync` ile native projeye kopyalanır.

## Sonraki adımlar için fikirler

- Çok hücreli (2x1, L şekilli) oda geometrileri
- Kapı yönü kısıtlamaları (her oda her yöne açılmasın)
- Mücevirle satın alınabilen kalıcı yükseltmeler (meta-progression)
- Ses efektleri ve geçiş animasyonları
- Gerçek Capacitor paketleme ve mağaza derlemeleri
