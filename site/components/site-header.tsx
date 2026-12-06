"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { CarFront, FlaskConical, LayoutGrid, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";

/** Üst bar: logo, iki ana bağlantı ve sentetik veri uyarısı. */
export function SiteHeader() {
  const yol = usePathname();
  const arama = useSearchParams();
  const firsatta = yol === "/ilanlar" && arama.get("sonuc") === "FIRSAT";
  const tumunde = yol === "/ilanlar" && !firsatta;

  const baglanti = (aktif: boolean) =>
    cn(
      "flex items-center gap-2 rounded-full px-4 py-2 text-[15px] font-semibold transition-colors",
      aktif ? "bg-white text-slate-900" : "text-white/80 hover:bg-white/10 hover:text-white",
    );

  return (
    <header className="sticky top-0 z-50 bg-slate-950 text-white shadow-lg shadow-black/10">
      <nav className="mx-auto flex h-[72px] max-w-[1600px] items-center justify-between gap-4 px-4 md:px-6">
        <Link href="/" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#0a45ff] to-[#22d3ee]">
            <CarFront className="h-5 w-5" />
          </span>
          <span className="text-2xl font-extrabold tracking-tight">
            Utku<span className="text-[#22d3ee]">&apos;dan</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link href="/ilanlar" className={baglanti(tumunde)}>
            <LayoutGrid className="h-4 w-4" /> Tüm ilanlar
          </Link>
          <Link href="/ilanlar?sonuc=FIRSAT&sirala=firsat" className={baglanti(firsatta)}>
            <Sparkles className="h-4 w-4" /> Fırsatlar
          </Link>
        </div>

        <span className="hidden items-center gap-2 rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1.5 text-xs font-medium text-amber-200 lg:flex">
          <FlaskConical className="h-3.5 w-3.5" /> Sentetik demo verisi, ilanlar gerçek değildir
        </span>
      </nav>
      {/* Küçük ekranda uyarı ayrı satırda */}
      <div className="bg-amber-300 py-1 text-center text-xs font-medium text-amber-950 lg:hidden">
        Sentetik demo verisi: ilanlar gerçek değildir
      </div>
    </header>
  );
}
