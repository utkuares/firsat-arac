from pathlib import Path

import pandas as pd
import streamlit as st

import emsal_analiz as e
from ilk_analiz import sayiya_cevir, hasar_skoru, hasar_araligi


@st.cache_data
def veriyi_hazirla(dosya):
    df = pd.read_csv(dosya, dtype=str)
    for sutun in ["Yıl", "KM", "Fiyat (TL)", "Tramer (TL)"]:
        df[sutun] = df[sutun].apply(sayiya_cevir)
    df["Hasar Skoru"] = df.apply(hasar_skoru, axis=1)
    df["Hasar Aralığı"] = df["Hasar Skoru"].apply(hasar_araligi)
    df["Hasar Grubu"] = df.apply(e.hasar_grubu, axis=1)
    df = e.ilan_no_ekle(df)
    sonuclar = df.apply(lambda arac: e.degerlendir(arac, df), axis=1)
    return pd.concat([df, sonuclar], axis=1)


def etiket(arac):
    """Seçim kutusunda bir aracı tek satırda tanıtır."""
    no = f"#{arac['İlan No']} | " if "İlan No" in arac.index else ""
    return no + (f"{arac['İl']} / {arac['İlçe']} | {arac['Yıl']:.0f} | "
            f"{arac['KM']:,.0f} km | {arac['Fiyat (TL)']:,.0f} TL").replace(",", ".")


st.set_page_config(page_title="Fırsat Araç Bulucu", layout="wide")
st.title("Fırsat Araç Bulucu")
st.caption(f"Emsal: KM ±{e.KM_PENCERE:,} | Yıl ±{e.YIL_PENCERE} | "
           f"En az {e.MIN_EMSAL} emsal | Fırsat eşiği %{e.FIRSAT_ESIGI}")

# Veri kaynağı: gerçek (yoksa anonim örnek) ya da sentetik
GERCEK = "ilanlar.csv" if Path("ilanlar.csv").exists() else "ornek_ilanlar.csv"
secenekler = {"Gerçek ilanlar": GERCEK}
if Path("sentetik_ilanlar.csv").exists():
    secenekler["Sentetik ilanlar (test verisi)"] = "sentetik_ilanlar.csv"
kaynak = st.sidebar.radio("Veri", list(secenekler))
VERI = secenekler[kaynak]
tum = veriyi_hazirla(VERI)
if VERI == "ornek_ilanlar.csv":
    st.info("Anonim örnek veri gösteriliyor (ilan numarası ve açıklamalar çıkarıldı).")
if VERI == "sentetik_ilanlar.csv":
    st.warning("SENTETİK VERİ: Bu ilanlar gerçek değildir. Yöntemin doğruluğunu "
               "ölçmek için üretildi (sentetik_uret.py).")

# --- Kenar çubuğu: filtreler ---
st.sidebar.header("Filtreler")
iller = st.sidebar.multiselect("İl", sorted(tum["İl"].unique()))
paketler = st.sidebar.multiselect("Paket", sorted(tum["Paket"].unique()))
hasarlar = st.sidebar.multiselect(
    "Hasar aralığı", ["Temiz", "Az işlemli", "Orta", "Çok işlemli"])
sadece_karar = st.sidebar.checkbox("Sadece karar verilenler", value=True)

df = tum
if iller:
    df = df[df["İl"].isin(iller)]
if paketler:
    df = df[df["Paket"].isin(paketler)]
if hasarlar:
    df = df[df["Hasar Aralığı"].isin(hasarlar)]
if sadece_karar:
    df = df[df["Sonuç"] != "Yeterli emsal yok"]

# --- Özet kutuları ---
sol, orta, sag = st.columns(3)
sol.metric("Gösterilen ilan", len(df))
orta.metric("Karar verilen", int((df["Sonuç"] != "Yeterli emsal yok").sum()))
sag.metric("FIRSAT", int((df["Sonuç"] == "FIRSAT").sum()))

# --- Sonuç tablosu ---
gosterilecek = ["Paket", "İl", "İlçe", "Yıl", "KM", "Fiyat (TL)", "Hasar Aralığı",
                "Emsal Sayısı", "Emsal Medyanı", "Emsale Göre %", "Sonuç"]
if "İlan No" in df.columns:
    gosterilecek = ["İlan No"] + gosterilecek
df = df.sort_values("Emsale Göre %")
st.dataframe(
    df[gosterilecek],
    hide_index=True,
    column_config={
        "Yıl": st.column_config.NumberColumn(format="%d"),
        "Emsale Göre %": st.column_config.NumberColumn(format="%+.1f%%"),
    },
)

# --- Araç detayı ve emsalleri ---
st.subheader("Araç detayı")
if df.empty:
    st.info("Filtrelere uyan ilan yok.")
else:
    secilen = st.selectbox("Bir araç seç", df.index,
                           format_func=lambda i: etiket(tum.loc[i]))
    arac = tum.loc[secilen]
    st.write(f"**Sonuç:** {arac['Sonuç']}  |  **Hasar:** {arac['Hasar Aralığı']} "
             f"(skor {arac['Hasar Skoru']:g})  |  **Tramer:** "
             + ("bilinmiyor" if pd.isna(arac["Tramer (TL)"])
                else f"{arac['Tramer (TL)']:,.0f} TL".replace(",", ".")))
    if "Açıklama / Not" in arac.index:
        st.caption(arac["Açıklama / Not"])

    emsaller = e.emsalleri_bul(arac, tum)
    st.write(f"**Emsaller ({len(emsaller)})**")
    st.dataframe(
        emsaller[[s for s in ["İlan No", "İl", "İlçe", "Yıl", "KM", "Fiyat (TL)", "Hasar Skoru"]
                  if s in emsaller.columns]],
        hide_index=True,
        column_config={"Yıl": st.column_config.NumberColumn(format="%d")},
    )
