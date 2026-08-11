# Malikane: Oda Bulmacası

Blue Prince'in oda-taslama (drafting) ve kaynak yönetimi dinamiklerinden
esinlenen, mobil tarayıcıda oynanan bir grid bulmaca oyunu prototipi.

## Oynanış

Blue Prince'in tek dev malikanesi yerine, her biri kendi temasına ve
paletine sahip **kısa, bağımsız haritalar** var (Kayıp Orman → Buz
Mağarası → Gölge Şatosu), sırayla açılıyor. Görünüm Hades'teki gibi
açılı değil, eski Pokémon/Zelda oyunlarındaki gibi düz yukarıdan.

- Seçtiğin haritanın girişinden başlarsın; boş ama mevcut bir odaya
  komşu hücrelere dokunarak genişlersin.
- Genişlediğinde 3 rastgele oda kartından birini seçersin (Koridor,
  Kasa, Çıkmaz Sokak, Gizli Geçit, Kemer Odası...).
- Her odanın bir **adım** (👣) maliyeti ve kendine özgü ödül/maliyetleri
  (anahtar 🔑, mücevher 💎) var.
- Amaç, adımların bitmeden en üst sıradaki **Kemer Odası**'na (👑)
  ulaşmak. Başarısız olursan aynı haritayı **tekrar deneyebilirsin**
  (roguelike döngü); bir haritayı tamamlamak bir sonrakini açar. Her
  haritanın en iyi skoru ve tamamlanma durumu kaydedilir.
- Her harita Blue Prince'in tüm oyunu kaplayan malikanesinden çok daha
  kısa ve kolay olacak şekilde tasarlandı (5-6 satırlık grid, cömert
  adım bütçesi).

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

- Yeni temalı haritalar eklemek (`src/game/maps.ts`e yeni bir `MapDef`)
- Haritaya özgü oda havuzları (şu an tüm haritalar aynı oda mekaniklerini,
  farklı bir paletle kullanıyor)
- Çok hücreli (2x1, L şekilli) oda geometrileri
- Kapı yönü kısıtlamaları (her oda her yöne açılmasın)
- Mücevherle satın alınabilen kalıcı yükseltmeler (meta-progression)
- Ses efektleri ve geçiş animasyonları
- Gerçek Capacitor paketleme ve mağaza derlemeleri
- Gerçek illüstrasyon/piksel-art varlıkları (şu an tüm görseller kodla
  üretilen vektörel şekiller; bir sanatçı veya görsel üretim aracıyla
  Hades kalitesinde elle çizilmiş bir görünüme geçilebilir)
