"use client";

import { useState } from "react";

// Üstten bakış, ön taraf yukarıda. Orijinal çizim: gövde kenarları kavisli,
// parçalar gerçek yerlerine yakın şekillerde. Sol taraf yazılır, sağ taraf aynalanır.
const G = 240; // çizim genişliği; aynalama x -> G - x

function aynala(yol: string) {
  return yol.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (_, x, y) => `${G - Number(x)} ${y}`);
}

const SOL: Record<string, string> = {
  "Ön Çamurluk": "M46 70 Q48 56 62 52 L70 66 L74 146 L42 146 L42 96 Q42 80 46 70 Z",
  "Ön Kapı": "M42 150 L74 150 L80 196 L80 238 L42 238 Z",
  "Arka Kapı": "M42 242 L80 242 L80 300 L74 322 L42 322 Z",
  "Arka Çamurluk": "M42 326 L74 326 L76 344 L72 392 Q60 398 50 394 Q42 388 42 372 Z",
};

const YOLLAR: Record<string, string> = {
  "Ön Tampon": "M50 50 Q120 6 190 50 L182 62 Q120 28 58 62 Z",
  Kaput: "M66 64 Q120 36 174 64 L170 146 L70 146 Z",
  Tavan: "M84 196 Q120 190 156 196 L156 300 Q120 304 84 300 Z",
  Bagaj: "M80 344 L160 344 L164 390 Q120 400 76 390 Z",
  "Arka Tampon": "M58 396 Q120 410 182 396 L190 408 Q120 434 50 408 Z",
};
for (const [ad, yol] of Object.entries(SOL)) {
  YOLLAR[`Sol ${ad}`] = yol;
  YOLLAR[`Sağ ${ad}`] = aynala(yol);
}

// Camlar ve ayna: tıklanmaz, sadece şekli tamamlar
const CAMLAR = [
  "M72 150 Q120 140 168 150 L156 192 Q120 186 84 192 Z", // ön cam
  "M84 304 Q120 308 156 304 L162 340 L78 340 Z", // arka cam
];
const AYNALAR = ["M42 156 L28 150 Q24 158 30 164 L42 166 Z"];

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
      <svg viewBox="0 0 240 440" className="mx-auto w-52 shrink-0">
        {/* Tekerlekler gövdenin altında kalır */}
        {[[30, 90], [198, 90], [30, 330], [198, 330]].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="12" height="44" rx="4" fill="#2a2d33" />
        ))}
        {[...AYNALAR, ...AYNALAR.map(aynala)].map((d) => (
          <path key={d} d={d} fill="#cbd2da" stroke="#14161a" strokeOpacity="0.25" />
        ))}
        {CAMLAR.map((d) => (
          <path key={d} d={d} fill="#9fb0c2" stroke="#14161a" strokeOpacity="0.25" />
        ))}
        {Object.entries(YOLLAR).map(([parca, d]) => (
          <path
            key={parca}
            d={d}
            fill={RENK[parcalar[parca]] ?? "#eee"}
            stroke={secili === parca ? "#0a45ff" : "#14161a"}
            strokeOpacity={secili === parca ? 1 : 0.3}
            strokeWidth={secili === parca ? 3 : 1.2}
            strokeLinejoin="round"
            className="cursor-pointer transition-opacity hover:opacity-80"
            onClick={() => setSecili(parca)}
          >
            <title>{`${parca}: ${parcalar[parca]}`}</title>
          </path>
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
