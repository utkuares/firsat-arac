"""Gerçek ilanlardan fiyatın yıl, km ve hasarla nasıl değiştiğini çıkarır.

Çıkan sayılar sentetik_uret.py içindeki KATSAYILAR'a elle yazılır.
Kullanım: python3 katsayi_cikar.py ilanlar.csv
"""
import sys

import numpy as np
import pandas as pd

from ilk_analiz import sayiya_cevir, hasar_skoru


def main(dosya):
    df = pd.read_csv(dosya, dtype=str)
    for sutun in ["Yıl", "KM", "Fiyat (TL)"]:
        df[sutun] = df[sutun].apply(sayiya_cevir)
    df["Hasar Skoru"] = df.apply(hasar_skoru, axis=1)

    # Sadece hedef grup: aynı paket ve kasa, ağır hasarlılar hariç
    g = df[(df["Paket"] == "Urban Plus") & (df["Kasa Tipi"] == "Sedan")
           & (df["Kritik Hasar"] != "Şase + Airbag")]

    # log(fiyat) = sabit + a*(yıl-2020) + b*(km/10.000) + c*hasar + d*LPG
    # log kullanınca katsayılar "yüzde etki" gibi okunur.
    X = np.column_stack([
        np.ones(len(g)),
        g["Yıl"] - 2020,
        g["KM"] / 10000,
        g["Hasar Skoru"],
        (g["Yakıt"] == "Benzin + LPG").astype(float),
    ])
    y = np.log(g["Fiyat (TL)"])
    katsayi, *_ = np.linalg.lstsq(X, y, rcond=None)
    artik = y - X @ katsayi

    print(f"İlan sayısı: {len(g)}")
    print(f"Taban fiyat (2020, 0 km, temiz): {np.exp(katsayi[0]):,.0f} TL")
    print(f"Her yıl yeni:      %{katsayi[1] * 100:+.2f}")
    print(f"Her 10.000 km:     %{katsayi[2] * 100:+.2f}")
    print(f"Her hasar puanı:   %{katsayi[3] * 100:+.2f}")
    print(f"LPG:               %{katsayi[4] * 100:+.2f}")
    print(f"Açıklanamayan oynaklık (std): %{artik.std() * 100:.1f}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "ilanlar.csv")
