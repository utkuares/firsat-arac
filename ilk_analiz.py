
import re
import sys

import pandas as pd

PUANLAR = {
    "civatali": {"Orijinal": 0, "Lokal Boya": 1, "Boyalı": 2, "Değişen": 3},
    "kaynakli": {"Orijinal": 0, "Lokal Boya": 2, "Boyalı": 3, "Değişen": 6},
    "tampon":   {"Orijinal": 0, "Lokal Boya": 0, "Boyalı": 0.5, "Değişen": 0.5},
}

PARCA_TURU = {
    "Kaput": "civatali",
    "Tavan": "kaynakli",
    "Bagaj": "civatali",
    "Ön Tampon": "tampon",
    "Arka Tampon": "tampon",
    "Sol Ön Çamurluk": "civatali",
    "Sol Ön Kapı": "civatali",
    "Sol Arka Kapı": "civatali",
    "Sol Arka Çamurluk": "kaynakli",
    "Sağ Ön Çamurluk": "civatali",
    "Sağ Ön Kapı": "civatali",
    "Sağ Arka Kapı": "civatali",
    "Sağ Arka Çamurluk": "kaynakli",
}

FIRSAT_ESIGI = 5

def sayiya_cevir(deger):
    if pd.isna(deger) or deger == "":
        return None
    if isinstance(deger, (int, float)):
        return float(deger)

    metin = str(deger).replace("TL", "").replace(" ", "").strip()
    if "," in metin:
        metin = metin.replace(".", "").replace(",", ".")
    elif re.fullmatch(r"\d{1,3}(\.\d{3})+", metin):
        metin = metin.replace(".", "")
    return float(metin)


def hasar_skoru(satir):
    toplam = 0
    for parca, tur in PARCA_TURU.items():
        durum = satir.get(parca)
        if pd.isna(durum):
            continue  
        toplam += PUANLAR[tur].get(durum, 0)
    return toplam


def hasar_araligi(skor):
    if skor == 0:
        return "Temiz"
    if skor <= 3:
        return "Az işlemli"
    if skor <= 8:
        return "Orta"
    return "Çok işlemli"


def main(dosya):
    df = pd.read_csv(dosya, sep=None, engine="python", dtype=str)

    for sutun in ["Yıl", "KM", "Fiyat (TL)", "Tramer (TL)"]:
        df[sutun] = df[sutun].apply(sayiya_cevir)

    df["Hasar Skoru"] = df.apply(hasar_skoru, axis=1)
    df["Hasar Aralığı"] = df["Hasar Skoru"].apply(hasar_araligi)

    # TODO (2. hafta): Bu filtre geçici. groupby ile tüm grupları otomatik yap. 
    grup = df[
        (df["Paket"] == "Urban Plus")
        & (df["Kasa Tipi"] == "Sedan")
        & (df["Yakıt"] == "Benzin")
        & (df["Vites"] == "Manuel")
        & (df["Ağır Hasar Kayıtlı"] != "Evet")
        & (~df["Kritik Hasar"].isin(["Şase", "Airbag", "Şase + Airbag"]))
    ].copy()

    if len(grup) < 5:
        print(f"Grupta sadece {len(grup)} ilan var, en az 5 gerekli.")
        return

    def firsat_mi(yuzde):
        if yuzde <= -FIRSAT_ESIGI:
            return "FIRSAT"
        else:
            return ""

    medyan = grup["Fiyat (TL)"].median()
    grup["Medyana Göre %"] = (grup["Fiyat (TL)"] - medyan) / medyan * 100
    grup["Fırsat?"] = grup["Medyana Göre %"].apply(firsat_mi)

    grup = grup.sort_values("Fiyat (TL)")

    print(f"\nGrup: Egea 1.4 Fire Urban Plus, Sedan, Benzin, Manuel")
    print(f"İlan sayısı: {len(grup)}")
    print(f"Medyan fiyat: {medyan:,.0f} TL\n".replace(",", "."))


    gosterilecek = ["İl", "İlçe", "Yıl", "KM", "Fiyat (TL)", "Kimden",
                    "Hasar Skoru", "Hasar Aralığı", "Medyana Göre %", "Fırsat?"]
    with pd.option_context("display.width", 200, "display.max_columns", 20):
        print(grup[gosterilecek].to_string(
            index=False,
            formatters={
                "KM": lambda x: f"{x:,.0f}".replace(",", "."),
                "Fiyat (TL)": lambda x: f"{x:,.0f}".replace(",", "."),
                "Yıl": lambda x: f"{x:.0f}",
                "Hasar Skoru": lambda x: f"{x:g}",
                "Medyana Göre %": lambda x: f"{x:+.1f}%",
            },
        ))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Kullanım: python ilk_analiz.py ilanlar.csv")
        sys.exit(1)
    main(sys.argv[1])