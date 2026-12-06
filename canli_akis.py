"""Canlı ilan akışı simülasyonu (SENTETİK).

Her birkaç saniyede bir yeni sentetik ilan "düşer":
  1) sentetik_uret.py ile ilan üretilir
  2) emsal_analiz.py ile mevcut ilanlara göre değerlendirilir
  3) site/data/yeni_ilanlar.json dosyasına eklenir (site "Son eklenenler"de gösterir)
  4) FIRSAT ise Telegram'a bildirim gider

Kullanım:
  python3 canli_akis.py                 # 5 saniyede bir, Ctrl+C ile durur
  python3 canli_akis.py --aralik 3 --adet 20
  python3 canli_akis.py --test-mesaji   # sadece Telegram bağlantısını dener

Telegram ayarları .env dosyasından okunur (bu dosya git'e girmez):
  TELEGRAM_TOKEN=...      (BotFather'dan)
  TELEGRAM_CHAT_ID=...    (yoksa otomatik bulunur ve .env'e yazılır)
"""
import argparse
import json
import time
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np
import pandas as pd

import emsal_analiz as e
import sentetik_uret as su
from site_verisi import hazirla, site_kaydi

ENV = Path(".env")
YENI_DOSYA = Path("site/data/yeni_ilanlar.json")
SITE_ADRESI = "http://localhost:3000"


# ---------------------------------------------------------------
# .env okuma / yazma (ek kütüphane gerekmesin diye elle)
# ---------------------------------------------------------------
def env_oku():
    ayarlar = {}
    if ENV.exists():
        for satir in ENV.read_text(encoding="utf-8").splitlines():
            if "=" in satir and not satir.strip().startswith("#"):
                anahtar, deger = satir.split("=", 1)
                ayarlar[anahtar.strip()] = deger.strip().strip('"').strip("'")
    return ayarlar


def env_ekle(anahtar, deger):
    metin = ENV.read_text(encoding="utf-8") if ENV.exists() else ""
    if metin and not metin.endswith("\n"):
        metin += "\n"
    ENV.write_text(metin + f"{anahtar}={deger}\n", encoding="utf-8")


# ---------------------------------------------------------------
# Telegram
# ---------------------------------------------------------------
def telegram(token, metot, **parametreler):
    """Telegram Bot API'ye istek atar. Token hiçbir yere yazdırılmaz."""
    adres = f"https://api.telegram.org/bot{token}/{metot}"
    veri = urllib.parse.urlencode(parametreler).encode()
    with urllib.request.urlopen(adres, data=veri, timeout=10) as yanit:
        return json.loads(yanit.read())


def chat_id_bul(token):
    """Bota en son yazılan mesajdan chat_id'yi bulur."""
    guncellemeler = telegram(token, "getUpdates").get("result", [])
    for g in reversed(guncellemeler):
        mesaj = g.get("message") or g.get("my_chat_member") or {}
        if "chat" in mesaj:
            return str(mesaj["chat"]["id"])
    return None


def telegram_hazirla():
    """(token, chat_id) döndürür. Ayar eksikse (None, None) döner ve sebebini yazar."""
    ayarlar = env_oku()
    token = ayarlar.get("TELEGRAM_TOKEN")
    if not token:
        print("Uyarı: .env içinde TELEGRAM_TOKEN yok. Bildirimler sadece ekrana yazılacak.")
        return None, None
    chat_id = ayarlar.get("TELEGRAM_CHAT_ID")
    if not chat_id:
        try:
            chat_id = chat_id_bul(token)
        except Exception as hata:  # ağ ya da token hatası
            print(f"Uyarı: Telegram'a bağlanılamadı ({type(hata).__name__}). Token doğru mu?")
            return None, None
        if not chat_id:
            print("Uyarı: chat_id bulunamadı. Telegram'da botunu aç, Start'a bas, bir mesaj yaz ve tekrar çalıştır.")
            return None, None
        env_ekle("TELEGRAM_CHAT_ID", chat_id)
        print("chat_id bulundu ve .env dosyasına kaydedildi.")
    return token, chat_id


def tl(sayi):
    """875000 -> "875.000" """
    return f"{sayi:,}".replace(",", ".")


def bildirim_metni(k):
    fark = f"{abs(k['emsaleGore']):.1f}".replace(".", ",")
    return (
        f"🔥 FIRSAT: {k['yil']} {k['marka']} {k['seri']} {k['paket']}\n"
        f"💰 {tl(k['fiyat'])} TL · emsallerin %{fark} altı ({k['emsalSayisi']} emsal)\n"
        f"📍 {k['il']} · {tl(k['km'])} km · {k['hasarAraligi']}\n"
        f"🔗 {SITE_ADRESI}/ilan/{k['id']}\n"
        "(sentetik demo ilanı)"
    )


# ---------------------------------------------------------------
# Akış
# ---------------------------------------------------------------
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--aralik", type=float, default=5, help="iki ilan arası saniye")
    ap.add_argument("--adet", type=int, default=0, help="kaç ilan üretilsin (0 = durdurana kadar)")
    ap.add_argument("--firsat-orani", type=float, default=0.25, help="bilerek ucuz yapılacak ilan oranı")
    ap.add_argument("--test-mesaji", action="store_true", help="sadece Telegram'a deneme mesajı gönder")
    a = ap.parse_args()

    token, chat_id = telegram_hazirla()
    if a.test_mesaji:
        if token:
            telegram(token, "sendMessage", chat_id=chat_id, text="Utku'dan botu çalışıyor ✅")
            print("Deneme mesajı gönderildi.")
        return

    # Mevcut ilanlar emsal havuzu olarak bir kez yüklenir
    print("Mevcut ilanlar yükleniyor...")
    havuz = hazirla(pd.read_csv("sentetik_ilanlar.csv", dtype=str))
    yeniler = json.loads(YENI_DOSYA.read_text(encoding="utf-8")) if YENI_DOSYA.exists() else []
    sira = len(yeniler) + 1

    su.FIRSAT_ORANI = a.firsat_orani          # demo için daha sık fırsat
    rng = np.random.default_rng()              # seed yok: her çalıştırmada farklı ilanlar
    print(f"Akış başladı: {a.aralik:g} saniyede bir yeni ilan. Durdurmak için Ctrl+C.\n")

    uretilen = 0
    try:
        while a.adet == 0 or uretilen < a.adet:
            satir = su.ilan_uret(rng, sira)
            satir["İlan Linki"] = f"İlan No: C{sira:05d}"      # C = canlı akış
            yeni = hazirla(pd.DataFrame([satir]).astype(str).replace({"<NA>": "", "None": ""}))
            yeni.index = [len(havuz)]
            havuz = pd.concat([havuz, yeni])
            kayit = site_kaydi(havuz.iloc[-1], havuz)
            kayit["eklenme"] = int(time.time() * 1000)

            yeniler.append(kayit)
            YENI_DOSYA.write_text(json.dumps(yeniler, ensure_ascii=False), encoding="utf-8")

            emsal = "" if kayit["emsaleGore"] is None else f"{kayit['emsaleGore']:+.1f}%"
            print(f"[{time.strftime('%H:%M:%S')}] {kayit['id']} {kayit['yil']} {kayit['marka']} {kayit['seri']:<9} "
                  f"{tl(kayit['fiyat']):>10} TL  {kayit['sonuc']:<18} {emsal}")

            if kayit["sonuc"] == "FIRSAT":
                metin = bildirim_metni(kayit)
                if token:
                    try:
                        telegram(token, "sendMessage", chat_id=chat_id, text=metin)
                        print("   -> Telegram bildirimi gönderildi")
                    except Exception as hata:
                        print(f"   -> Telegram hatası: {type(hata).__name__}")
                else:
                    print("   -> (Telegram ayarı yok) " + metin.splitlines()[0])

            sira += 1
            uretilen += 1
            if a.adet == 0 or uretilen < a.adet:
                time.sleep(a.aralik)
    except KeyboardInterrupt:
        print("\nAkış durduruldu.")


if __name__ == "__main__":
    main()
