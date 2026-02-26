# FlowBoard

Modern proje ve gorev yonetim uygulamasi. Kanban panolari ile gorevlerinizi surukle-birak yontemiyle kolayca organize edin.

## Ozellikler

- **Kanban Panosu** - Surukle-birak ile gorev yonetimi
- **Proje Yonetimi** - Birden fazla proje ve pano olusturma
- **Gorev Detaylari** - Oncelik, etiket, atama ve tarih yonetimi
- **Gosterge Paneli** - Projelerin ozet gorunumu ve istatistikler
- **Karanlik Mod** - Acik ve koyu tema destegi
- **Komut Paleti** - Hizli erisim icin klavye kisayollari (Cmd+K)
- **Filtreleme ve Siralama** - Gorevleri oncelik, atanan kisi veya etikete gore filtreleme
- **Yerel Depolama** - Veriler tarayicida guvenle saklanir
- **Duyarli Tasarim** - Masaustu ve mobil uyumlu arayuz

## Kurulum

```bash
# Bagimliliklari yukleyin
npm install

# Gelistirme sunucusunu baslatin
npm run dev

# Uretim derlemesi
npm run build

# Uretim sunucusunu baslatin
npm start
```

Tarayicinizda [http://localhost:3000](http://localhost:3000) adresini acin.

## Teknoloji Yigini

- **Next.js 16** - React framework
- **React 19** - Kullanici arayuzu
- **TypeScript** - Tip guvenligi
- **Tailwind CSS 4** - Stil yonetimi
- **Zustand** - Durum yonetimi
- **Framer Motion** - Animasyonlar
- **@hello-pangea/dnd** - Surukle-birak
- **Recharts** - Grafikler ve istatistikler
- **Lucide React** - Ikonlar
- **date-fns** - Tarih islemleri

## Proje Yapisi

```
src/
  app/           # Next.js sayfa ve rotalari
  components/    # Yeniden kullanilabilir bilesenler
    board/       # Kanban panosu bilesenleri
    layout/      # Sayfa duzeni bilesenleri
    ui/          # Genel arayuz bilesenleri
  lib/           # Yardimci fonksiyonlar ve yapilandirmalar
  stores/        # Zustand durum yoneticileri
  types/         # TypeScript tip tanimlari
```

## Lisans

MIT
