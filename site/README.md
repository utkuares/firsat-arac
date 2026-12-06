# Utku'dan (sentetik demo)

İkinci el araç ilan sitesi demosu. **Tüm ilanlar sentetiktir**, gerçek değildir.
Fiyat kararları (FIRSAT / Normal / Pahalı) Python'daki `emsal_analiz.py` ile önceden hesaplanır.

## Çalıştırma

```bash
cd ~/galerici
python3 sentetik_uret.py          # 4.000 sentetik ilan
python3 site_verisi.py            # site/data/ilanlar.json (emsal sonuçlarıyla)

cd site
npm install                       # ilk seferde
npm run dev                       # http://localhost:3000
```

## Canlı akış ve Telegram

```bash
cd ~/galerici
python3 canli_akis.py --test-mesaji   # Telegram bağlantısını dener
python3 canli_akis.py                 # 5 saniyede bir yeni ilan, Ctrl+C ile durur
```

Yeni ilanlar ana sayfadaki "Son eklenenler" bölümünde kendiliğinden görünür.
FIRSAT çıkan ilanlar Telegram'a gönderilir. Token `.env` dosyasında durur ve git'e girmez.

## Yapı

| Yol | Ne yapar |
|---|---|
| `app/page.tsx` | Ana sayfa, FluidType başlığı ve en büyük fırsatlar |
| `app/ilanlar/page.tsx` | İlan listesi, filtreler, sayfalama |
| `app/ilan/[id]/page.tsx` | İlan detayı, emsal değerlendirmesi |
| `components/ui/` | shadcn tarzı temel bileşenler + `fluid-type.tsx` |
| `components/car-illustration.tsx` | Fotoğraf yerine vektör araç çizimi |
| `components/damage-diagram.tsx` | Tıklanabilir boya/değişen şeması |
| `lib/data.ts` | `data/ilanlar.json` dosyasını okur |
