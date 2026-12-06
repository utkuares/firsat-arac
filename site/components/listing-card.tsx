import Link from "next/link";
import { MapPin } from "lucide-react";

import { CarIllustration } from "@/components/car-illustration";
import { SonucBadge } from "@/components/sonuc-badge";
import { Card } from "@/components/ui/card";
import type { Ilan } from "@/lib/data";
import { tl } from "@/lib/utils";

export function ListingCard({ ilan }: { ilan: Ilan }) {
  return (
    <Link href={`/ilan/${ilan.id}`} className="group">
      <Card className="overflow-hidden transition-shadow group-hover:shadow-md">
        <div className="bg-muted px-4 pt-3">
          <CarIllustration seri={ilan.seri} kasa={ilan.kasa} renk={ilan.renk} className="w-full" />
        </div>
        <div className="space-y-1.5 p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="font-semibold leading-tight">
              {ilan.marka} {ilan.seri} <span className="font-normal text-muted-foreground">{ilan.paket}</span>
            </p>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <SonucBadge sonuc={ilan.sonuc} />
              {ilan.eklenme && <span className="rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-semibold text-sky-700">YENİ</span>}
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {ilan.yil} · {tl(ilan.km)} km · {ilan.yakit} · {ilan.vites}
          </p>
          <div className="flex items-end justify-between">
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> {ilan.il}
            </p>
            <p className="text-lg font-bold">{tl(ilan.fiyat)} TL</p>
          </div>
        </div>
      </Card>
    </Link>
  );
}
