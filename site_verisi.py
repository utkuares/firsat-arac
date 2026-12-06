"""Sentetik ilanlardan site için JSON üretir.

Emsal hesabı emsal_analiz.py'nin kendi fonksiyonlarıyla yapılır; böylece
sitedeki FIRSAT kararları Python'daki ile birebir aynıdır.

Kullanım: python3 site_verisi.py sentetik_ilanlar.csv   -> site/data/ilanlar.json
"""
import json
import sys

import pandas as pd

import emsal_analiz as e
from ilk_analiz import PARCA_TURU, sayiya_cevir, hasar_skoru, hasar_araligi

RENKLER = ["Beyaz", "Siyah", "Gri", "Gümüş", "Kırmızı", "Lacivert", "Mavi", "Bordo", "Yeşil", "Turuncu"]
PAHALI_ESIGI = 5   # sadece sitede gösterim için: emsallerin %5 üstü "Pahalı"


def hazirla(df):
    """Sayıları çevirir, hasar skorunu/aralığını/grubunu ve ilan numarasını ekler."""
    for sutun in ["Yıl", "KM", "Fiyat (TL)", "Tramer (TL)"]:
        df[sutun] = df[sutun].apply(sayiya_cevir)
    df["Hasar Skoru"] = df.apply(hasar_skoru, axis=1)
    df["Hasar Aralığı"] = df["Hasar Skoru"].apply(hasar_araligi)
    df["Hasar Grubu"] = df.apply(e.hasar_grubu, axis=1)
    return e.ilan_no_ekle(df)


def site_kaydi(arac, df):
    """Bir ilanı (pandas satırı) sitenin beklediği sözlüğe çevirir."""
    emsaller = e.emsalleri_bul(arac, df)
    sonuc = e.degerlendir(arac, df)          # aynı fonksiyon, aynı karar
    yuzde = None if pd.isna(sonuc["Emsale Göre %"]) else round(float(sonuc["Emsale Göre %"]), 1)
    etiket = sonuc["Sonuç"]
    if etiket == "Normal" and yuzde is not None and yuzde >= PAHALI_ESIGI:
        etiket = "Pahalı"
    return {
        "id": arac["İlan No"],
        "marka": arac["Marka"], "seri": arac["Seri"], "motor": arac["Model / Motor"],
        "paket": arac["Paket"], "kasa": arac["Kasa Tipi"],
        "yil": int(arac["Yıl"]), "km": int(arac["KM"]), "fiyat": int(arac["Fiyat (TL)"]),
        "il": arac["İl"], "ilce": arac["İlçe"], "yakit": arac["Yakıt"], "vites": arac["Vites"],
        "kimden": arac["Kimden"],
        "renk": RENKLER[int(arac["İlan No"][1:]) * 7 % len(RENKLER)],
        "parcalar": {p: arac[p] for p in PARCA_TURU},
        "tramer": None if pd.isna(arac["Tramer (TL)"]) else int(arac["Tramer (TL)"]),
        "agirHasar": arac["Ağır Hasar Kayıtlı"], "kritikHasar": arac["Kritik Hasar"],
        "hasarSkoru": float(arac["Hasar Skoru"]), "hasarAraligi": arac["Hasar Aralığı"],
        "sonuc": etiket,
        "emsalSayisi": int(sonuc["Emsal Sayısı"]),
        "emsalMedyani": None if pd.isna(sonuc["Emsal Medyanı"]) else int(sonuc["Emsal Medyanı"]),
        "emsaleGore": yuzde,
        "emsaller": [df.loc[j, "İlan No"] for j in emsaller.index],
    }


def main(dosya):
    df = hazirla(pd.read_csv(dosya, dtype=str))
    ilanlar = [site_kaydi(arac, df) for _, arac in df.iterrows()]

    with open("site/data/ilanlar.json", "w", encoding="utf-8") as f:
        json.dump(ilanlar, f, ensure_ascii=False, separators=(",", ":"))

    firsat = sum(1 for x in ilanlar if x["sonuc"] == "FIRSAT")
    print(f"{len(ilanlar)} ilan yazıldı: site/data/ilanlar.json ({firsat} FIRSAT)")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "sentetik_ilanlar.csv")
