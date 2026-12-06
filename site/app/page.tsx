import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { ListingCard } from "@/components/listing-card";
import { buttonVariants } from "@/components/ui/button";
import { FluidType } from "@/components/ui/fluid-type";
import { OtomatikYenile } from "@/components/otomatik-yenile";
import { tumIlanlar, yeniIlanlar } from "@/lib/data";

// Canlı akış yüzünden bu sayfa her istekte yeniden hazırlanır
export const dynamic = "force-dynamic";

export default function AnaSayfa() {
  const ilanlar = tumIlanlar();
  const firsatlar = ilanlar
    .filter((x) => x.sonuc === "FIRSAT")
    .sort((a, b) => (a.emsaleGore ?? 0) - (b.emsaleGore ?? 0))
    .slice(0, 10);
  const sonEklenenler = yeniIlanlar().reverse().slice(0, 10);
  const markaSayisi = new Set(ilanlar.map((x) => x.marka)).size;

  return (
    <main>
      {/* Hero: imleçle "cam" efekti veren başlık */}
      {/* Gri zemin ve daha parlak harf çizgileri: harfler imleç gezmeden de okunur */}
      <section className="relative h-[60svh] min-h-[360px] overflow-hidden bg-gradient-to-b from-[#4a505a] via-[#3a3f47] to-[#2a2e35] text-white">
        <FluidType
          lines={["Utku'dan"]}
          outline="rgba(255,255,255,0.9)"
          rest={0.55}
          className="font-bold tracking-[-0.04em]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-8 text-center">
          <p className="text-[15px] text-white/75">İmleci harflerin üzerinde gezdir.</p>
        </div>
      </section>

      <section className="mx-auto max-w-[1600px] px-4 py-10 md:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            [ilanlar.length.toLocaleString("tr-TR"), "sentetik ilan"],
            [markaSayisi, "marka"],
            [ilanlar.filter((x) => x.sonuc === "FIRSAT").length, "fırsat (emsallerin %5+ altı)"],
          ].map(([sayi, metin]) => (
            <div key={String(metin)} className="rounded-lg border border-border bg-card p-5">
              <p className="text-3xl font-bold">{sayi}</p>
              <p className="text-sm text-muted-foreground">{metin}</p>
            </div>
          ))}
        </div>

        <OtomatikYenile saniye={5} />
        <div className="mt-10 flex items-center gap-3">
          <span className="relative flex h-3 w-3">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-500" />
          </span>
          <h2 className="text-2xl font-bold">Son eklenenler</h2>
          <span className="text-sm text-muted-foreground">canlı akış, 5 saniyede bir yenilenir</span>
        </div>
        {sonEklenenler.length === 0 ? (
          <p className="mt-4 rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
            Şu an canlı ilan yok. Canlı akış yerel demoda <code className="rounded bg-muted px-1.5 py-0.5">python3 canli_akis.py</code> ile çalışır.
          </p>
        ) : (
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
            {sonEklenenler.map((ilan) => (
              <ListingCard key={ilan.id} ilan={ilan} />
            ))}
          </div>
        )}

        <div className="mt-10 flex items-end justify-between">
          <h2 className="text-2xl font-bold">En büyük fırsatlar</h2>
          <Link href="/ilanlar?sonuc=FIRSAT&sirala=firsat" className={buttonVariants({ variant: "outline", size: "sm" })}>
            Tümü <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {firsatlar.map((ilan) => (
            <ListingCard key={ilan.id} ilan={ilan} />
          ))}
        </div>
      </section>
    </main>
  );
}
