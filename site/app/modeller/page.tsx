import { CarIllustration } from "@/components/car-illustration";

const LISTE = [
  ["Egea", "Sedan"], ["Egea", "Hatchback"], ["Clio", "Hatchback"], ["i20", "Hatchback"], ["Golf", "Hatchback"],
  ["Corolla", "Sedan"], ["Civic", "Sedan"], ["Focus", "Sedan"], ["Focus", "Hatchback"], ["Duster", "SUV"],
  ["3 Serisi", "Sedan"], ["Mustang", "Coupe"], ["MX-5", "Cabrio"],
];
const RENKLER = ["Kırmızı", "Mavi", "Beyaz", "Siyah", "Gri", "Yeşil", "Bordo", "Gümüş", "Lacivert", "Turuncu", "Mavi", "Kırmızı", "Kırmızı"];

/** Tüm model çizimlerini yan yana gösteren yardımcı sayfa. */
export default function Modeller() {
  return (
    <main className="mx-auto grid max-w-[1600px] gap-4 px-6 py-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {LISTE.map(([seri, kasa], i) => (
        <div key={seri + kasa} className="rounded-lg border border-border bg-muted p-3">
          <CarIllustration seri={seri} kasa={kasa} renk={RENKLER[i]} className="w-full" />
          <p className="text-center text-sm">{seri} {kasa}</p>
        </div>
      ))}
    </main>
  );
}
