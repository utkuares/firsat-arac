"""SENTETİK ikinci el araç ilanları üretir. Bu ilanlar gerçek değildir.

Amaç: emsal yönteminin doğruluğunu ölçmek. Bazı ilanları bilerek ucuz
yapıp "gercek_firsat" diye işaretliyoruz; sonra yöntem bunları buluyor mu bakıyoruz.

Kullanım: python3 sentetik_uret.py            -> sentetik_ilanlar.csv
"""
import numpy as np
import pandas as pd

from ilk_analiz import PARCA_TURU, hasar_skoru

# ---------------------------------------------------------------
# Ayarlar
# ---------------------------------------------------------------
SEED = 42              # aynı seed = her seferinde aynı veri
ILAN_SAYISI = 4000
FIRSAT_ORANI = 0.08    # ilanların %8'i bilerek ucuz yapılır
FIRSAT_INDIRIM = (0.05, 0.15)   # piyasanın %5-15 altı

# Gerçek 51 Egea Urban Plus ilanından çıkarıldı (katsayi_cikar.py)
KM_ETKISI = -0.0086     # her 10.000 km için fiyat %0,86 düşer
HASAR_ETKISI = -0.0124  # her hasar puanı için %1,24 düşer
OYNAKLIK = 0.038        # aynı araçlarda bile fiyatlar ~%3,8 oynuyor
AGIR_HASAR_ETKISI = 0.75  # ağır/kritik hasarlı araç %25 ucuz (varsayım)

# Taban fiyat: 2020 model, 0 km, temiz, ilk paketin fiyatı.
# Egea'nın sayıları gerçek veriden, diğerleri varsayım.
MODELLER = [
    # marka, seri, motor, kasa, taban fiyat, yıllık değer kaybı, ağırlık,
    # paketler {ad: çarpan}, yakıtlar {ad: (olasılık, çarpan)}, vitesler {ad: (olasılık, çarpan)}
    dict(marka="Fiat", seri="Egea", motor="1.4 Fire", kasa=["Sedan", "Hatchback"],
         taban=946000, kayip=0.034, agirlik=25,
         paket={"Easy": 0.95, "Urban": 0.97, "Urban Plus": 1.0, "Lounge": 1.06},
         yakit={"Benzin": (0.7, 1.0), "Benzin + LPG": (0.3, 1.0)},
         vites={"Manuel": (1.0, 1.0)}),
    dict(marka="Renault", seri="Clio", motor="1.0 TCe", kasa=["Hatchback"],
         taban=1000000, kayip=0.05, agirlik=15,
         paket={"Joy": 0.95, "Touch": 1.0, "Icon": 1.08},
         yakit={"Benzin": (1.0, 1.0)},
         vites={"Manuel": (0.6, 1.0), "Otomatik": (0.4, 1.08)}),
    dict(marka="Hyundai", seri="i20", motor="1.4 MPI", kasa=["Hatchback"],
         taban=900000, kayip=0.05, agirlik=10,
         paket={"Jump": 0.95, "Style": 1.0, "Elite": 1.08},
         yakit={"Benzin": (0.8, 1.0), "Benzin + LPG": (0.2, 0.98)},
         vites={"Manuel": (0.5, 1.0), "Otomatik": (0.5, 1.07)}),
    dict(marka="Toyota", seri="Corolla", motor="1.6", kasa=["Sedan"],
         taban=1250000, kayip=0.045, agirlik=12,
         paket={"Vision": 0.95, "Dream": 1.0, "Flame": 1.08},
         yakit={"Benzin": (0.8, 1.0), "Benzin + LPG": (0.2, 0.98)},
         vites={"Manuel": (0.3, 1.0), "Otomatik": (0.7, 1.08)}),
    dict(marka="Volkswagen", seri="Golf", motor="1.0 TSI", kasa=["Hatchback"],
         taban=1450000, kayip=0.06, agirlik=8,
         paket={"Impression": 0.95, "Life": 1.0, "Style": 1.1},
         yakit={"Benzin": (1.0, 1.0)},
         vites={"Otomatik": (1.0, 1.0)}),
    dict(marka="Ford", seri="Focus", motor="1.5 TDCi", kasa=["Sedan", "Hatchback"],
         taban=1150000, kayip=0.05, agirlik=8,
         paket={"Trend X": 0.95, "Titanium": 1.05},
         yakit={"Dizel": (1.0, 1.0)},
         vites={"Manuel": (0.4, 1.0), "Otomatik": (0.6, 1.07)}),
    dict(marka="Dacia", seri="Duster", motor="1.3 TCe", kasa=["SUV"],
         taban=1150000, kayip=0.04, agirlik=8,
         paket={"Comfort": 0.95, "Prestige": 1.05},
         yakit={"Benzin": (0.7, 1.0), "Benzin + LPG": (0.3, 0.98)},
         vites={"Manuel": (0.7, 1.0), "Otomatik": (0.3, 1.06)}),
    dict(marka="Honda", seri="Civic", motor="1.6 i-VTEC Eco", kasa=["Sedan"],
         taban=1400000, kayip=0.045, agirlik=7,
         paket={"Elegance": 1.0, "Executive": 1.08},
         yakit={"Benzin + LPG": (1.0, 1.0)},
         vites={"Otomatik": (1.0, 1.0)}),
    dict(marka="BMW", seri="3 Serisi", motor="320i", kasa=["Sedan"],
         taban=2600000, kayip=0.07, agirlik=4,
         paket={"First Edition": 1.0, "M Sport": 1.12},
         yakit={"Benzin": (1.0, 1.0)},
         vites={"Otomatik": (1.0, 1.0)}),
    dict(marka="Ford", seri="Mustang", motor="2.3 EcoBoost", kasa=["Coupe"],
         taban=4500000, kayip=0.08, agirlik=1.5,
         paket={"Fastback": 1.0},
         yakit={"Benzin": (1.0, 1.0)},
         vites={"Otomatik": (1.0, 1.0)}),
    dict(marka="Mazda", seri="MX-5", motor="2.0 Skyactiv-G", kasa=["Cabrio"],
         taban=2200000, kayip=0.06, agirlik=1.5,
         paket={"Roadster": 1.0},
         yakit={"Benzin": (1.0, 1.0)},
         vites={"Manuel": (1.0, 1.0)}),
]

# İl: büyük illerden daha çok ilan çıkar
ILLER = {"İstanbul": 18, "Ankara": 9, "İzmir": 7, "Bursa": 5, "Antalya": 4,
         "Konya": 3, "Adana": 3, "Kocaeli": 3, "Gaziantep": 2, "Kayseri": 2,
         "Mersin": 2, "Eskişehir": 2, "Samsun": 2, "Trabzon": 1, "Malatya": 1,
         "Diyarbakır": 1, "Manisa": 1, "Aydın": 1, "Tekirdağ": 1, "Sivas": 1}

# Bir parçaya işlem yapıldıysa hangi durumda olur
DURUM_OLASILIK = {"Lokal Boya": 0.35, "Boyalı": 0.45, "Değişen": 0.20}


def sec(rng, sozluk):
    """{ad: ağırlık} sözlüğünden ağırlığa göre bir ad seçer."""
    adlar = list(sozluk)
    agirlik = np.array(list(sozluk.values()), dtype=float)
    return adlar[rng.choice(len(adlar), p=agirlik / agirlik.sum())]


def hasar_semasi_uret(rng):
    """13 parçanın durumunu üretir. İlanların ~%45'i tamamen temiz."""
    sema = {parca: "Orijinal" for parca in PARCA_TURU}
    if rng.random() < 0.45:
        return sema
    islemli_sayi = min(rng.geometric(0.45), 6)   # çoğu 1-2 parça, nadiren 5-6
    for parca in rng.choice(list(PARCA_TURU), islemli_sayi, replace=False):
        sema[parca] = sec(rng, DURUM_OLASILIK)
    return sema


def ilan_uret(rng, sira):
    m = MODELLER[rng.choice(len(MODELLER),
                            p=np.array([x["agirlik"] for x in MODELLER]) / sum(x["agirlik"] for x in MODELLER))]
    paket = rng.choice(list(m["paket"]))
    yakit = sec(rng, {k: v[0] for k, v in m["yakit"].items()})
    vites = sec(rng, {k: v[0] for k, v in m["vites"].items()})
    kasa = rng.choice(m["kasa"])

    yil = int(rng.integers(2014, 2025))
    yas = 2026 - yil
    km = int(round(yas * rng.uniform(8000, 25000) + rng.uniform(0, 5000), -2))

    sema = hasar_semasi_uret(rng)
    skor = hasar_skoru(sema)

    agir_hasar = "Evet" if rng.random() < 0.02 else "Hayır"
    kritik = sec(rng, {"Yok": 0.95, "Şase": 0.015, "Airbag": 0.015,
                       "Şase + Airbag": 0.01, "Bilinmiyor": 0.01})

    # Tramer: temiz araçta çoğunlukla 0, hasarlıda puanla orantılı. %10 bilinmiyor.
    if rng.random() < 0.10:
        tramer = None
    elif skor == 0:
        tramer = 0 if rng.random() < 0.8 else int(round(rng.uniform(2000, 15000), -2))
    else:
        tramer = int(round(skor * rng.uniform(5000, 15000), -2))

    # --- Piyasa fiyatı: taban fiyat ve etkiler ---
    fiyat = m["taban"] * m["paket"][paket] * m["yakit"][yakit][1] * m["vites"][vites][1]
    fiyat *= np.exp(m["kayip"] * (yil - 2020))        # yeni araç daha pahalı
    fiyat *= np.exp(KM_ETKISI * km / 10000)
    fiyat *= np.exp(HASAR_ETKISI * skor)
    if agir_hasar == "Evet" or kritik in ["Şase", "Airbag", "Şase + Airbag"]:
        fiyat *= AGIR_HASAR_ETKISI
    fiyat *= np.exp(rng.normal(0, OYNAKLIK))         # piyasa gürültüsü

    # --- Bilinçli fırsat: bazı ilanları piyasanın altına çek ---
    indirim = 0.0
    if rng.random() < FIRSAT_ORANI:
        indirim = rng.uniform(*FIRSAT_INDIRIM)
        fiyat *= 1 - indirim

    satir = {
        "Marka": m["marka"], "Seri": m["seri"], "Model / Motor": m["motor"],
        "Paket": paket, "Kasa Tipi": kasa, "Yıl": yil, "KM": km,
        "Fiyat (TL)": int(round(fiyat, -3)), "Fiyat Tipi": "İlan Fiyatı",
        "İl": sec(rng, ILLER), "İlçe": "Merkez", "Yakıt": yakit, "Vites": vites,
        "Kaynak": "Sentetik", "Kimden": sec(rng, {"Galeriden": 0.7, "Sahibinden": 0.3}),
        "İlan Linki": f"İlan No: S{sira:05d}", "İlan Tarihi": "",
        **sema,
        "Tramer (TL)": tramer, "Ağır Hasar Kayıtlı": agir_hasar, "Kritik Hasar": kritik,
        "Açıklama / Not": "SENTETİK İLAN - gerçek değildir",
        "gercek_firsat": int(indirim > 0),
        "firsat_indirimi_%": round(indirim * 100, 1),
    }
    return satir


def main():
    rng = np.random.default_rng(SEED)
    df = pd.DataFrame([ilan_uret(rng, i + 1) for i in range(ILAN_SAYISI)])
    df["Tramer (TL)"] = df["Tramer (TL)"].astype("Int64")   # 39700.0 yerine 39700
    df.to_csv("sentetik_ilanlar.csv", index=False)
    print(f"{len(df)} sentetik ilan yazıldı: sentetik_ilanlar.csv")
    print(f"Bilinçli fırsat: {df['gercek_firsat'].sum()} ilan")
    print(df.groupby(["Marka", "Seri"]).size().to_string())


if __name__ == "__main__":
    main()
