
import sys

import numpy as np
import pandas as pd

from ilk_analiz import sayiya_cevir, hasar_skoru, hasar_araligi

# ---------------------------------------------------------------
# Ayarlar (değiştirmek istersen sadece burayı değiştir)
# ---------------------------------------------------------------
KM_PENCERE = 40000   # ±40.000 km
YIL_PENCERE = 3      # ±3 yıl
FIYAT_DUZELT = True  # emsal fiyatlarını yıl ve km farkına göre düzelt
MIN_MODEL_ILAN = 10  # bir modelde bundan az ilan varsa düzeltme yapma
MIN_EMSAL = 3        # en az bu kadar emsal yoksa karar verme
FIRSAT_ESIGI = 5     # emsal medyanının en az %5 altındaysa fırsat

GRUP_SUTUNLARI = ["Marka", "Seri", "Model / Motor", "Paket",
                  "Kasa Tipi", "Yakıt", "Vites"]



def hasar_grubu(satir):
    """Ağır hasar kayıtlı ya da şase/airbag hasarlı araçları ayırır."""
    if satir["Ağır Hasar Kayıtlı"] == "Evet":
        return "Ağır/Kritik"
    if satir["Kritik Hasar"] in ["Şase", "Airbag", "Şase + Airbag"]:
        return "Ağır/Kritik"
    return "Normal"


def ilan_no_ekle(df):
    """"İlan No: 123" yazısından sadece numarayı alır. Anonim veride sütun yoksa atlar."""
    if "İlan Linki" in df.columns:
        df["İlan No"] = df["İlan Linki"].str.replace("İlan No: ", "", regex=False)
    return df


def emsalleri_bul(arac, df):
    """Bir aracın emsallerini (kendisi hariç) döndürür."""
    kosul = (
        (abs(df["KM"] - arac["KM"]) <= KM_PENCERE)
        & (abs(df["Yıl"] - arac["Yıl"]) <= YIL_PENCERE)
        & (df["Hasar Aralığı"] == arac["Hasar Aralığı"])
        & (df["Hasar Grubu"] == arac["Hasar Grubu"])
        & (df.index != arac.name)
    )
    for sutun in GRUP_SUTUNLARI:
        kosul = kosul & (df[sutun] == arac[sutun])
    return df[kosul]


# Katsayılar her tablo için bir kez hesaplanır, sonra burada saklanır
_onbellek = {"anahtar": None, "katsayi": {}}


def katsayilari_bul(df):
    """Her model (marka + seri) için yılın ve km'nin fiyata yüzde etkisini bulur.

    log(fiyat) = sabit + a*yıl + b*(km/10.000) + c*hasar   (katsayi_cikar.py ile aynı yöntem)
    log kullanınca a ve b "yüzde etki" gibi okunur: a = 0.05 -> her yıl yeni %5 pahalı.
    """
    anahtar = (id(df), len(df))
    if _onbellek["anahtar"] == anahtar:
        return _onbellek["katsayi"]
    katsayi = {}
    for (marka, seri), g in df.groupby(["Marka", "Seri"]):
        if len(g) < MIN_MODEL_ILAN:
            continue                      # az veriyle katsayı güvenilmez, düzeltme yok
        X = np.column_stack([np.ones(len(g)), g["Yıl"], g["KM"] / 10000, g["Hasar Skoru"]])
        b, *_ = np.linalg.lstsq(X, np.log(g["Fiyat (TL)"]), rcond=None)
        katsayi[(marka, seri)] = (b[1], b[2])
    _onbellek["anahtar"], _onbellek["katsayi"] = anahtar, katsayi
    return katsayi


def duzeltilmis_fiyatlar(arac, emsaller, df):
    """Emsallerin fiyatını aracımızın yılına ve km'sine taşır.

    Örnek: emsal 1 yaş eskiyse ve model her yıl %5 değer kaybediyorsa,
    emsalin fiyatı %5 yukarı çekilir; böylece ikisi aynı yaştaymış gibi kıyaslanır.
    """
    fiyatlar = emsaller["Fiyat (TL)"]
    if not FIYAT_DUZELT:
        return fiyatlar
    etki = katsayilari_bul(df).get((arac["Marka"], arac["Seri"]))
    if etki is None:
        return fiyatlar
    yil_etki, km_etki = etki
    return fiyatlar * np.exp(yil_etki * (arac["Yıl"] - emsaller["Yıl"])
                             + km_etki * (arac["KM"] - emsaller["KM"]) / 10000)


def degerlendir(arac, df):
    """Bir araç için emsal sayısını, (düzeltilmiş) medyanı, yüzde farkı ve sonucu hesaplar."""
    emsaller = emsalleri_bul(arac, df)
    sayi = len(emsaller)

    if sayi < MIN_EMSAL:
        return pd.Series({"Emsal Sayısı": sayi, "Emsal Medyanı": float("nan"),
                          "Emsale Göre %": float("nan"), "Sonuç": "Yeterli emsal yok"})

    medyan = duzeltilmis_fiyatlar(arac, emsaller, df).median()
    yuzde = (arac["Fiyat (TL)"] - medyan) / medyan * 100
    sonuc = "FIRSAT" if yuzde <= -FIRSAT_ESIGI else "Normal"
    return pd.Series({"Emsal Sayısı": sayi, "Emsal Medyanı": medyan,
                      "Emsale Göre %": yuzde, "Sonuç": sonuc})


def main(dosya):
    df = pd.read_csv(dosya, sep=None, engine="python", dtype=str)

    for sutun in ["Yıl", "KM", "Fiyat (TL)", "Tramer (TL)"]:
        df[sutun] = df[sutun].apply(sayiya_cevir)

    df["Hasar Skoru"] = df.apply(hasar_skoru, axis=1)
    df["Hasar Aralığı"] = df["Hasar Skoru"].apply(hasar_araligi)
    df["Hasar Grubu"] = df.apply(hasar_grubu, axis=1)
    df = ilan_no_ekle(df)


    sonuclar = df.apply(lambda arac: degerlendir(arac, df), axis=1)
    df = pd.concat([df, sonuclar], axis=1)
    for sutun in ["Emsal Sayısı", "Emsal Medyanı", "Emsale Göre %"]:
        df[sutun] = pd.to_numeric(df[sutun])

    df = df.sort_values(["Paket", "Fiyat (TL)"])

    gosterilecek = ["Paket", "İl", "İlçe", "Yıl", "KM", "Fiyat (TL)",
                    "Hasar Skoru", "Hasar Aralığı", "Emsal Sayısı",
                    "Emsal Medyanı", "Emsale Göre %", "Sonuç"]
    if "İlan No" in df.columns:
        gosterilecek = ["İlan No"] + gosterilecek

    def tl(x):
        return "-" if pd.isna(x) else f"{x:,.0f}".replace(",", ".")

    print(df[gosterilecek].to_string(
        index=False,
        na_rep="-",
        formatters={
            "KM": tl,
            "Fiyat (TL)": tl,
            "Emsal Medyanı": tl,
            "Yıl": lambda x: f"{x:.0f}",
            "Hasar Skoru": lambda x: f"{x:g}",
            "Emsal Sayısı": lambda x: f"{x:.0f}",
            "Emsale Göre %": lambda x: "-" if pd.isna(x) else f"{x:+.1f}%",
        },
    ))

    print(f"\nAyarlar: KM ±{KM_PENCERE:,} | Yıl ±{YIL_PENCERE} | "
          f"En az {MIN_EMSAL} emsal | Fırsat eşiği %{FIRSAT_ESIGI} | "
          f"Fiyat düzeltme {'açık' if FIYAT_DUZELT else 'kapalı'}".replace(",", "."))


if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("Kullanım: python3 emsal_analiz.py ilanlar.csv")
        sys.exit(1)
    main(sys.argv[1])
