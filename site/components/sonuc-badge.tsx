import { Badge } from "@/components/ui/badge";
import type { Ilan } from "@/lib/data";

const VARYANT = { FIRSAT: "firsat", Normal: "normal", "Pahalı": "pahali", "Yeterli emsal yok": "yok" } as const;

export function SonucBadge({ sonuc }: { sonuc: Ilan["sonuc"] }) {
  return <Badge variant={VARYANT[sonuc]}>{sonuc}</Badge>;
}
