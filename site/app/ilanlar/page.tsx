import Link from "next/link";

import { ListingCard } from "@/components/listing-card";
import { buttonVariants } from "@/components/ui/button";
import { MarkaSeri } from "@/components/marka-seri";
import { markaSerileri, secenekler, tumIlanlar, type Ilan } from "@/lib/data";
import { cn } from "@/lib/utils";

const SAYFA_BOYU = 30;

type Arama = Record<string, string | undefined>;

// Filtreler: adres çubuğundaki ?marka=Fiat&yakit=Benzin gibi değerlerden gelir.
// Form GET ile gönderildiği için sayfa yenilenir; JavaScript gerekmez.
function filtrele(ilanlar: Ilan[], a: Arama) {
  return ilanlar.filter(
    (x) =>
      (!a.marka || x.marka === a.marka) &&
      (!a.seri || x.seri === a.seri) &&
      (!a.yakit || x.yakit === a.yakit) &&
      (!a.vites || x.vites === a.vites) &&
      (!a.il || x.il === a.il) &&
      (!a.hasar || x.hasarAraligi === a.hasar) &&
      (!a.sonuc || x.sonuc === a.sonuc) &&
      (!a.min || x.fiyat >= Number(a.min)) &&
      (!a.max || x.fiyat <= Number(a.max)),
  );
}

// Varsayılan sıra: ilan numarası + tohumdan (seed) üretilen karışık bir sıra.
// Her açılışta yeni tohum seçilir, o yüzden ilanların yeri her seferinde değişir.
// Tohum sayfa linklerinde taşınır; 2. sayfaya geçince aynı ilanlar tekrar gelmez.
function karisikSira(id: string, tohum: string) {
  let h = 2166136261;
  for (const c of tohum) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return h >>> 0;
}

// Modelleri sırayla dağıtır: Egea, Clio, Corolla, ... sonra yine Egea.
// Her modelin kendi içindeki sırası da karışıktır.
function harmanla(ilanlar: Ilan[], tohum: string) {
  const gruplar = new Map<string, Ilan[]>();
  for (const x of [...ilanlar].sort((p, q) => karisikSira(p.id, tohum) - karisikSira(q.id, tohum))) {
    const g = gruplar.get(x.seri) ?? [];
    g.push(x);
    gruplar.set(x.seri, g);
  }
  const listeler = [...gruplar.values()];
  const sonuc: Ilan[] = [];
  for (let i = 0; sonuc.length < ilanlar.length; i++) {
    for (const l of listeler) if (i < l.length) sonuc.push(l[i]);
  }
  return sonuc;
}

const SIRALAMA: Record<string, (a: Ilan, b: Ilan) => number> = {
  ucuz: (a, b) => a.fiyat - b.fiyat,
  pahali: (a, b) => b.fiyat - a.fiyat,
  yeni: (a, b) => b.yil - a.yil,
  firsat: (a, b) => (a.emsaleGore ?? 99) - (b.emsaleGore ?? 99),
};

function Secim({ ad, etiket, degerler, secili }: { ad: string; etiket: string; degerler: string[]; secili?: string }) {
  return (
    <label className="block space-y-1 text-sm">
      <span className="font-medium">{etiket}</span>
      <select name={ad} defaultValue={secili ?? ""} className="h-9 w-full rounded-md border border-border bg-card px-2">
        <option value="">Hepsi</option>
        {degerler.map((d) => (
          <option key={d} value={d}>{d}</option>
        ))}
      </select>
    </label>
  );
}

export default async function IlanlarSayfasi({ searchParams }: { searchParams: Promise<Arama> }) {
  const a = { ...(await searchParams) };
  // Adreste tohum yoksa (yeni açılış, yenileme, filtre) yenisini üret
  a.tohum ??= Math.random().toString(36).slice(2, 8);
  const filtreli = filtrele(tumIlanlar(), a);
  const siralama = SIRALAMA[a.sirala ?? ""];
  const sonuc = siralama ? filtreli.sort(siralama) : harmanla(filtreli, a.tohum);
  const sayfa = Math.max(1, Number(a.sayfa ?? 1));
  const sayfaSayisi = Math.max(1, Math.ceil(sonuc.length / SAYFA_BOYU));
  const gosterilen = sonuc.slice((sayfa - 1) * SAYFA_BOYU, sayfa * SAYFA_BOYU);

  // Sayfa linkleri, mevcut filtreleri koruyarak
  const sayfaLinki = (n: number) => {
    const p = new URLSearchParams(Object.entries(a).filter(([, v]) => v) as [string, string][]);
    p.set("sayfa", String(n));
    return `/ilanlar?${p}`;
  };

  return (
    <main className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 md:grid-cols-[250px_1fr] md:px-6">
      <form className="space-y-3 self-start rounded-lg md:sticky md:top-[88px] border border-border bg-card p-4">
        <p className="font-semibold">Filtreler</p>
        <MarkaSeri seriler={markaSerileri()} marka={a.marka} seri={a.seri} />
        <Secim ad="yakit" etiket="Yakıt" degerler={secenekler("yakit")} secili={a.yakit} />
        <Secim ad="vites" etiket="Vites" degerler={secenekler("vites")} secili={a.vites} />
        <Secim ad="il" etiket="İl" degerler={secenekler("il")} secili={a.il} />
        <Secim ad="hasar" etiket="Hasar" degerler={["Temiz", "Az işlemli", "Orta", "Çok işlemli"]} secili={a.hasar} />
        <Secim ad="sonuc" etiket="Emsal sonucu" degerler={["FIRSAT", "Normal", "Pahalı", "Yeterli emsal yok"]} secili={a.sonuc} />
        <div className="grid grid-cols-2 gap-2 text-sm">
          <input name="min" defaultValue={a.min} placeholder="Min TL" className="h-9 rounded-md border border-border px-2" />
          <input name="max" defaultValue={a.max} placeholder="Max TL" className="h-9 rounded-md border border-border px-2" />
        </div>
        <label className="block space-y-1 text-sm">
          <span className="font-medium">Sırala</span>
          <select name="sirala" defaultValue={a.sirala ?? ""} className="h-9 w-full rounded-md border border-border bg-card px-2">
            <option value="">Varsayılan</option>
            <option value="ucuz">En ucuz</option>
            <option value="pahali">En pahalı</option>
            <option value="yeni">En yeni model</option>
            <option value="firsat">Emsale göre en ucuz</option>
          </select>
        </label>
        <button className={cn(buttonVariants(), "w-full")}>Uygula</button>
        <Link href="/ilanlar" className="block text-center text-sm text-muted-foreground hover:underline">
          Temizle
        </Link>
      </form>

      <section>
        <p className="mb-4 text-sm text-muted-foreground">
          {sonuc.length.toLocaleString("tr-TR")} ilan · sayfa {sayfa}/{sayfaSayisi}
        </p>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
          {gosterilen.map((ilan) => (
            <ListingCard key={ilan.id} ilan={ilan} />
          ))}
        </div>
        {sonuc.length === 0 && <p className="text-muted-foreground">Bu filtrelere uyan ilan yok.</p>}
        <div className="mt-6 flex justify-center gap-2">
          {sayfa > 1 && <Link href={sayfaLinki(sayfa - 1)} className={buttonVariants({ variant: "outline" })}>Önceki</Link>}
          {sayfa < sayfaSayisi && <Link href={sayfaLinki(sayfa + 1)} className={buttonVariants({ variant: "outline" })}>Sonraki</Link>}
        </div>
      </section>
    </main>
  );
}
