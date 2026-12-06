"""Emsal yönteminin sentetik veride ne kadar doğru çalıştığını ölçer.

Sentetik veride hangi ilanın gerçekten fırsat olduğunu biliyoruz
("gercek_firsat" sütunu). Yöntemin dediğiyle karşılaştırıyoruz.

Kullanım: python3 dogruluk_olc.py sentetik_ilanlar.csv
"""
import sys

import pandas as pd

import emsal_analiz as e
from ilk_analiz import sayiya_cevir, hasar_skoru, hasar_araligi


def analiz_et(df):
    """emsal_analiz.py'deki hesabın aynısı: her ilana Sonuç ekler."""
    for sutun in ["Yıl", "KM", "Fiyat (TL)", "Tramer (TL)"]:
        df[sutun] = df[sutun].apply(sayiya_cevir)
    df["Hasar Skoru"] = df.apply(hasar_skoru, axis=1)
    df["Hasar Aralığı"] = df["Hasar Skoru"].apply(hasar_araligi)
    df["Hasar Grubu"] = df.apply(e.hasar_grubu, axis=1)
    sonuclar = df.apply(lambda arac: e.degerlendir(arac, df), axis=1)
    return pd.concat([df, sonuclar], axis=1)


def olc(df):
    """Karar verilen ilanlarda precision ve recall hesaplar."""
    karar = df[df["Sonuç"] != "Yeterli emsal yok"]
    dedi = karar["Sonuç"] == "FIRSAT"           # yöntem "fırsat" dedi mi
    gercek = karar["gercek_firsat"] == 1        # gerçekten fırsat mı

    dogru_alarm = (dedi & gercek).sum()         # fırsat dedi, gerçekten fırsat
    yanlis_alarm = (dedi & ~gercek).sum()       # fırsat dedi, değildi
    kacan = (~dedi & gercek).sum()              # fırsattı, kaçırdı

    precision = dogru_alarm / max(dogru_alarm + yanlis_alarm, 1)
    recall = dogru_alarm / max(dogru_alarm + kacan, 1)
    return dict(karar=len(karar), dogru=dogru_alarm, yanlis=yanlis_alarm,
                kacan=kacan, precision=precision, recall=recall)


def main(dosya):
    df = pd.read_csv(dosya, dtype=str)
    df["gercek_firsat"] = df["gercek_firsat"].astype(int)
    df["firsat_indirimi_%"] = df["firsat_indirimi_%"].astype(float)
    df = analiz_et(df)

    print(f"Toplam ilan: {len(df)} | Bilinçli fırsat: {df['gercek_firsat'].sum()}")
    print(f"Karar verilen: {(df['Sonuç'] != 'Yeterli emsal yok').sum()} "
          f"(%{(df['Sonuç'] != 'Yeterli emsal yok').mean() * 100:.0f})\n")

    # 1) Farklı fırsat eşiklerinde sonuç (emsal medyanının yüzde kaç altı)
    print("Eşik  Doğru alarm  Yanlış alarm  Kaçan  Precision  Recall")
    for esik in [3, 5, 7, 10]:
        d = df.copy()
        d["Sonuç"] = d["Sonuç"].where(d["Sonuç"] == "Yeterli emsal yok",
                                      (d["Emsale Göre %"] <= -esik).map({True: "FIRSAT", False: "Normal"}))
        s = olc(d)
        isaret = "  <- şu anki ayar" if esik == e.FIRSAT_ESIGI else ""
        print(f"%{esik:<4} {s['dogru']:>11} {s['yanlis']:>13} {s['kacan']:>6} "
              f"{s['precision']:>9.0%} {s['recall']:>7.0%}{isaret}")

    # 2) İndirim büyüdükçe yöntem fırsatı daha kolay buluyor mu?
    karar = df[(df["Sonuç"] != "Yeterli emsal yok") & (df["gercek_firsat"] == 1)]
    karar = karar.assign(aralik=pd.cut(karar["firsat_indirimi_%"], [5, 8, 11, 15],
                                       labels=["%5-8", "%8-11", "%11-15"]))
    print("\nİndirime göre yakalanan fırsatlar (şu anki ayar):")
    for aralik, grup in karar.groupby("aralik", observed=True):
        print(f"  {aralik:>7}: {(grup['Sonuç'] == 'FIRSAT').mean():.0%} yakalandı ({len(grup)} ilan)")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "sentetik_ilanlar.csv")
