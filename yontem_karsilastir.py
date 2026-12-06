"""Emsal yönteminin farklı sürümlerini sentetik veride karşılaştırır.

Sürümler:
  A  Eski yöntem: ±20.000 km, ±2 yıl, emsal fiyatlarının medyanı
  B  Daha dar pencere: ±20.000 km, ±1 yıl
  C  Fiyat düzeltmeli: ±20.000 km, ±2 yıl, ama her emsalin fiyatı
     aracımızla arasındaki yıl ve km farkına göre düzeltilir
  D  Fiyat düzeltmeli + geniş pencere: ±40.000 km, ±3 yıl

Düzeltme katsayıları her model (marka + seri) için ilanların kendisinden çıkarılır:
log(fiyat) = sabit + a*yıl + b*(km/10.000) + c*hasar  (katsayi_cikar.py'deki yöntemin aynısı)

Kullanım: python3 yontem_karsilastir.py sentetik_ilanlar.csv
"""
import sys

import numpy as np
import pandas as pd

import emsal_analiz as e
from dogruluk_olc import analiz_et, olc


def katsayilari_bul(df):
    """Her model için yıl ve km'nin fiyata yüzde etkisini bulur."""
    katsayi = {}
    for (marka, seri), g in df.groupby(["Marka", "Seri"]):
        X = np.column_stack([np.ones(len(g)), g["Yıl"], g["KM"] / 10000, g["Hasar Skoru"]])
        b, *_ = np.linalg.lstsq(X, np.log(g["Fiyat (TL)"]), rcond=None)
        katsayi[(marka, seri)] = (b[1], b[2])    # (yıl etkisi, 10.000 km etkisi)
    return katsayi


def degerlendir(arac, df, duzelt, katsayi):
    """emsal_analiz.degerlendir ile aynı kural; istenirse emsal fiyatlarını düzeltir."""
    emsaller = e.emsalleri_bul(arac, df)
    if len(emsaller) < e.MIN_EMSAL:
        return "Yeterli emsal yok"
    fiyatlar = emsaller["Fiyat (TL)"]
    if duzelt:
        yil_etki, km_etki = katsayi[(arac["Marka"], arac["Seri"])]
        # Emsal aracımızdan 1 yaş eskiyse, fiyatını 1 yıllık etki kadar yukarı çekeriz
        fiyatlar = fiyatlar * np.exp(yil_etki * (arac["Yıl"] - emsaller["Yıl"])
                                     + km_etki * (arac["KM"] - emsaller["KM"]) / 10000)
    yuzde = (arac["Fiyat (TL)"] - fiyatlar.median()) / fiyatlar.median() * 100
    return "FIRSAT" if yuzde <= -e.FIRSAT_ESIGI else "Normal"


def main(dosya):
    df = pd.read_csv(dosya, dtype=str)
    df["gercek_firsat"] = df["gercek_firsat"].astype(int)
    df = analiz_et(df)                 # sayılar, hasar skoru, hasar grubu (+ A sonucu)
    katsayi = katsayilari_bul(df)

    surumler = {
        "A  Eski yöntem (±20k km, ±2 yıl)": (20000, 2, False),
        "B  ±1 yıl": (20000, 1, False),
        "C  Fiyat düzeltmeli (±20k, ±2 yıl)": (20000, 2, True),
        "D  Fiyat düzeltmeli + geniş (şu anki)": (40000, 3, True),
    }
    print(f"{'Sürüm':<44} {'Karar':>6} {'Doğru':>6} {'Yanlış':>7} {'Kaçan':>6} {'Precision':>10} {'Recall':>7}")
    for ad, (km, yil, duzelt) in surumler.items():
        e.KM_PENCERE, e.YIL_PENCERE = km, yil
        d = df.copy()
        d["Sonuç"] = d.apply(lambda arac: degerlendir(arac, df, duzelt, katsayi), axis=1)
        s = olc(d)
        print(f"{ad:<44} {s['karar'] / len(d):>6.0%} {s['dogru']:>6} {s['yanlis']:>7} {s['kacan']:>6} "
              f"{s['precision']:>10.0%} {s['recall']:>7.0%}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "sentetik_ilanlar.csv")
