"use client";

import { useState } from "react";

// Üstten bakış: ön taraf yukarıda. [x, y, genişlik, yükseklik]
const YERLESIM: Record<string, [number, number, number, number]> = {
  "Ön Tampon": [50, 10, 100, 22],
  Kaput: [50, 34, 100, 70],
  "Sol Ön Çamurluk": [18, 34, 30, 70],
  "Sağ Ön Çamurluk": [152, 34, 30, 70],
  "Sol Ön Kapı": [18, 106, 30, 72],
  "Sağ Ön Kapı": [152, 106, 30, 72],
  Tavan: [50, 106, 100, 150],
  "Sol Arka Kapı": [18, 180, 30, 72],
  "Sağ Arka Kapı": [152, 180, 30, 72],
  "Sol Arka Çamurluk": [18, 254, 30, 76],
  "Sağ Arka Çamurluk": [152, 254, 30, 76],
  Bagaj: [50, 258, 100, 72],
  "Arka Tampon": [50, 332, 100, 22],
};

const RENK: Record<string, string> = {
  Orijinal: "#e4ebe6",
  "Lokal Boya": "#fde68a",
  "Boyalı": "#fdba74",
  "Değişen": "#f87171",
};

// ilk_analiz.py'deki puan tablosunun aynısı
const TUR: Record<string, "civatali" | "kaynakli" | "tampon"> = {
  Kaput: "civatali", Tavan: "kaynakli", Bagaj: "civatali", "Ön Tampon": "tampon", "Arka Tampon": "tampon",
  "Sol Ön Çamurluk": "civatali", "Sol Ön Kapı": "civatali", "Sol Arka Kapı": "civatali", "Sol Arka Çamurluk": "kaynakli",
  "Sağ Ön Çamurluk": "civatali", "Sağ Ön Kapı": "civatali", "Sağ Arka Kapı": "civatali", "Sağ Arka Çamurluk": "kaynakli",
};
const PUAN = {
  civatali: { Orijinal: 0, "Lokal Boya": 1, "Boyalı": 2, "Değişen": 3 },
  kaynakli: { Orijinal: 0, "Lokal Boya": 2, "Boyalı": 3, "Değişen": 6 },
  tampon: { Orijinal: 0, "Lokal Boya": 0, "Boyalı": 0.5, "Değişen": 0.5 },
} as Record<string, Record<string, number>>;

export function DamageDiagram({ parcalar }: { parcalar: Record<string, string> }) {
  const [secili, setSecili] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <svg viewBox="0 0 200 364" className="mx-auto w-44 shrink-0">
        {Object.entries(YERLESIM).map(([parca, [x, y, w, h]]) => (
          <rect
            key={parca}
            x={x}
            y={y}
            width={w}
            height={h}
            rx="6"
            fill={RENK[parcalar[parca]] ?? "#eee"}
            stroke={secili === parca ? "#0a45ff" : "#14161a"}
            strokeOpacity={secili === parca ? 1 : 0.2}
            strokeWidth={secili === parca ? 3 : 1.5}
            className="cursor-pointer"
            onClick={() => setSecili(parca)}
          >
            <title>{`${parca}: ${parcalar[parca]}`}</title>
          </rect>
        ))}
      </svg>

      <div className="flex-1 space-y-3 text-sm">
        <div className="flex flex-wrap gap-2">
          {Object.entries(RENK).map(([durum, renk]) => (
            <span key={durum} className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded-sm border border-black/10" style={{ background: renk }} />
              {durum}
            </span>
          ))}
        </div>
        {secili ? (
          <div className="rounded-md bg-muted p-3">
            <p className="font-semibold">{secili}</p>
            <p>
              {parcalar[secili]} · {TUR[secili] === "kaynakli" ? "kaynaklı parça" : TUR[secili] === "tampon" ? "tampon" : "cıvatalı parça"} ·{" "}
              <b>{PUAN[TUR[secili]][parcalar[secili]] ?? 0} puan</b>
            </p>
          </div>
        ) : (
          <p className="text-muted-foreground">Detay için bir parçaya tıkla.</p>
        )}
        <ul className="space-y-0.5 text-muted-foreground">
          {Object.entries(parcalar)
            .filter(([, d]) => d !== "Orijinal")
            .map(([p, d]) => (
              <li key={p}>
                {p}: <span className="text-foreground">{d}</span>
              </li>
            ))}
        </ul>
      </div>
    </div>
  );
}
