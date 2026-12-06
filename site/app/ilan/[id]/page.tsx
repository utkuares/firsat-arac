import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";

import { CarIllustration } from "@/components/car-illustration";
import { DamageDiagram } from "@/components/damage-diagram";
import { SonucBadge } from "@/components/sonuc-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ilanBul, type Ilan } from "@/lib/data";
import { tl } from "@/lib/utils";

function Aciklama({ ilan }: { ilan: Ilan }) {
  if (ilan.sonuc === "Yeterli emsal yok")
    return <>Bu araca benzeyen yalnızca {ilan.emsalSayisi} ilan var. Karar için en az 3 emsal gerekiyor.</>;
  const fark = Math.abs(ilan.emsaleGore ?? 0).toLocaleString("tr-TR");
  const yon = (ilan.emsaleGore ?? 0) < 0 ? "altında" : "üstünde";
  return (
    <>
      Fiyat, {ilan.emsalSayisi} benzer ilanın yıl ve km farkına göre düzeltilmiş medyanının (<b>{tl(ilan.emsalMedyani ?? 0)} TL</b>) <b>%{fark} {yon}</b>.
      {ilan.sonuc === "FIRSAT" && " Emsallerin %5 veya daha fazla altında olduğu için fırsat sayıldı."}
      {ilan.sonuc === "Pahalı" && " Emsallerin %5 veya daha fazla üstünde."}
    </>
  );
}

export default async function IlanDetay({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ilan = ilanBul(id);
  if (!ilan) notFound();
  const emsaller = ilan.emsaller.map(ilanBul).filter((x): x is Ilan => !!x).sort((a, b) => a.fiyat - b.fiyat);

  const ozellikler: [string, string][] = [
    ["İlan no", ilan.id],
    ["Marka / Seri", `${ilan.marka} ${ilan.seri}`],
    ["Motor", ilan.motor],
    ["Paket", ilan.paket],
    ["Kasa", ilan.kasa],
    ["Yıl", String(ilan.yil)],
    ["KM", tl(ilan.km)],
    ["Yakıt", ilan.yakit],
    ["Vites", ilan.vites],
    ["Renk", ilan.renk],
    ["Kimden", ilan.kimden],
    ["Tramer", ilan.tramer === null ? "Belirtilmemiş" : `${tl(ilan.tramer)} TL`],
    ["Ağır hasar kaydı", ilan.agirHasar],
    ["Kritik hasar", ilan.kritikHasar],
    ["Hasar skoru", `${ilan.hasarSkoru} (${ilan.hasarAraligi})`],
  ];

  return (
    <main className="mx-auto max-w-[1600px] px-4 py-8 md:px-6">
      <Link href="/ilanlar" className="text-sm text-muted-foreground hover:underline">← İlanlara dön</Link>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">
            {ilan.marka} {ilan.seri} {ilan.motor} {ilan.paket}
          </h1>
          <p className="mt-1 flex items-center gap-1 text-muted-foreground">
            <MapPin className="h-4 w-4" /> {ilan.il} / {ilan.ilce}
          </p>
        </div>
        <p className="text-3xl font-bold">{tl(ilan.fiyat)} TL</p>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-6">
          <Card className="overflow-hidden p-0">
            <CarIllustration seri={ilan.seri} kasa={ilan.kasa} renk={ilan.renk} className="block w-full" />
            <p className="px-4 pb-3 text-center text-xs text-muted-foreground">Temsili çizim, gerçek fotoğraf değildir. Bu ilan sentetiktir.</p>
          </Card>

          <Card>
            <CardHeader><CardTitle>Boya ve değişen</CardTitle></CardHeader>
            <CardContent><DamageDiagram parcalar={ilan.parcalar} /></CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className={ilan.sonuc === "FIRSAT" ? "border-emerald-500 ring-2 ring-emerald-500/20" : ""}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Emsal değerlendirmesi</CardTitle>
                <SonucBadge sonuc={ilan.sonuc} />
              </div>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p><Aciklama ilan={ilan} /></p>
              {emsaller.length > 0 && (
                <ul className="divide-y divide-border rounded-md border border-border">
                  {emsaller.map((e) => (
                    <li key={e.id}>
                      <Link href={`/ilan/${e.id}`} className="flex justify-between px-3 py-2 hover:bg-muted">
                        <span>{e.yil} · {tl(e.km)} km · {e.il}</span>
                        <span className="font-medium">{tl(e.fiyat)} TL</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              <p className="text-xs text-muted-foreground">
                Emsal: aynı marka, seri, motor, paket, kasa, yakıt ve vites; ±40.000 km, ±3 yıl; aynı hasar aralığı ve grubu. Emsal fiyatları aracın yılına ve km'sine göre düzeltilir; listede ilan fiyatları görünür.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Özellikler</CardTitle></CardHeader>
            <CardContent>
              <dl className="divide-y divide-border text-sm">
                {ozellikler.map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1.5">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="font-medium">{v}</dd>
                  </div>
                ))}
              </dl>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
