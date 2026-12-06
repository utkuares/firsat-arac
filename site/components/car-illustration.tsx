/**
 * Gerçek fotoğraf yerine her model için stüdyo fotoğrafı havasında bir yan görünüş çizimi.
 * Marka logosu yok; sadece oranlar (kaput boyu, tavan çizgisi, yerden yükseklik) modele benzer.
 * Ön taraf sağda. Her şekil, köşeleri yuvarlatılmış bir noktalar listesidir.
 */
type Nokta = [number, number];

type Siluet = {
  govde: Nokta[];        // aracın dış çizgisi
  camlar: Nokta[][];     // yan camlar (arka, ön)
  tekerler: [number, number]; // arka ve ön tekerlek x konumu
  r: number;             // tekerlek yarıçapı
  ekstra?: "tavan-rayi" | "ustu-acik" | "spoiler";
};

const SEDAN: Siluet = {
  govde: [[22, 132], [20, 104], [30, 97], [108, 94], [140, 62], [232, 60], [280, 94], [360, 101], [372, 112], [374, 132]],
  camlar: [[[118, 94], [144, 67], [188, 66], [188, 94]], [[196, 94], [196, 66], [228, 65], [268, 94]]],
  tekerler: [90, 300], r: 23,
};

const MODELLER: Record<string, Siluet> = {
  "Egea Sedan": SEDAN,
  "Egea Hatchback": {
    govde: [[60, 132], [58, 102], [74, 66], [96, 56], [200, 56], [252, 92], [330, 100], [342, 110], [344, 132]],
    camlar: [[[78, 92], [98, 62], [144, 61], [144, 92]], [[152, 92], [152, 61], [196, 61], [238, 92]]],
    tekerler: [112, 284], r: 23,
  },
  "Clio Hatchback": {
    govde: [[64, 132], [62, 106], [80, 70], [108, 58], [196, 58], [252, 96], [326, 102], [338, 114], [340, 132]],
    camlar: [[[86, 96], [110, 64], [150, 63], [150, 96]], [[158, 96], [158, 63], [192, 63], [238, 96]]],
    tekerler: [114, 284], r: 24,
  },
  "i20 Hatchback": {
    govde: [[60, 132], [58, 102], [76, 66], [100, 56], [200, 56], [254, 94], [330, 100], [342, 110], [344, 132]],
    camlar: [[[80, 94], [102, 62], [146, 61], [146, 94]], [[154, 94], [154, 61], [196, 61], [240, 94]]],
    tekerler: [112, 286], r: 23,
  },
  "Golf Hatchback": {
    govde: [[62, 132], [60, 100], [70, 64], [90, 54], [196, 54], [250, 92], [328, 98], [340, 108], [342, 132]],
    camlar: [[[86, 92], [96, 60], [138, 59], [138, 92]], [[146, 92], [146, 59], [192, 59], [236, 92]]],
    tekerler: [112, 282], r: 24,
  },
  "Corolla Sedan": {
    govde: [[20, 132], [18, 104], [28, 96], [100, 92], [146, 60], [226, 58], [284, 92], [362, 100], [376, 110], [378, 132]],
    camlar: [[[112, 92], [148, 64], [190, 63], [190, 92]], [[198, 92], [198, 63], [222, 62], [272, 92]]],
    tekerler: [92, 304], r: 24,
  },
  "Civic Sedan": {
    govde: [[18, 132], [16, 106], [26, 98], [70, 95], [152, 60], [222, 58], [284, 93], [364, 102], [378, 112], [380, 132]],
    camlar: [[[86, 95], [152, 64], [190, 63], [190, 95]], [[198, 95], [198, 63], [220, 62], [272, 95]]],
    tekerler: [92, 306], r: 24, ekstra: "spoiler",
  },
  "Focus Sedan": {
    govde: [[20, 132], [18, 102], [30, 96], [104, 92], [140, 62], [230, 60], [282, 92], [362, 100], [374, 110], [376, 132]],
    camlar: [[[116, 92], [144, 67], [188, 66], [188, 92]], [[196, 92], [196, 66], [226, 65], [270, 92]]],
    tekerler: [90, 302], r: 23,
  },
  "Focus Hatchback": {
    govde: [[56, 132], [54, 100], [72, 64], [98, 56], [204, 56], [256, 92], [336, 99], [348, 109], [350, 132]],
    camlar: [[[74, 92], [100, 62], [146, 61], [146, 92]], [[154, 92], [154, 61], [200, 61], [242, 92]]],
    tekerler: [110, 290], r: 23,
  },
  "Duster SUV": {
    govde: [[30, 126], [28, 92], [38, 54], [54, 45], [222, 45], [268, 84], [340, 90], [352, 100], [354, 126]],
    camlar: [[[52, 84], [62, 52], [124, 51], [124, 84]], [[132, 84], [132, 51], [214, 51], [258, 84]]],
    tekerler: [92, 290], r: 28, ekstra: "tavan-rayi",
  },
  "3 Serisi Sedan": {
    govde: [[20, 132], [18, 104], [26, 96], [96, 92], [132, 64], [212, 60], [262, 92], [368, 98], [380, 108], [382, 132]],
    camlar: [[[108, 92], [116, 80], [134, 68], [174, 64], [174, 92]], [[182, 92], [182, 64], [208, 63], [250, 92]]],
    tekerler: [86, 316], r: 25,
  },
  "Mustang Coupe": {
    govde: [[22, 132], [20, 104], [30, 96], [70, 94], [152, 68], [210, 66], [264, 94], [374, 100], [388, 110], [390, 132]],
    camlar: [[[100, 94], [154, 72], [204, 71], [238, 94]]],
    tekerler: [92, 316], r: 26, ekstra: "spoiler",
  },
  "MX-5 Cabrio": {
    govde: [[38, 132], [36, 112], [46, 104], [214, 104], [322, 108], [340, 116], [342, 132]],
    camlar: [],
    tekerler: [94, 286], r: 22, ekstra: "ustu-acik",
  },
};

const RENK: Record<string, string> = {
  Beyaz: "#f4f5f7", Siyah: "#22252a", Gri: "#8a919c", "Gümüş": "#c4c9d1", "Kırmızı": "#d63a2f",
  Lacivert: "#1f2f5c", Mavi: "#2f6fdc", Bordo: "#7a1f2b", "Yeşil": "#2f7a4f", Turuncu: "#ec7a1f",
};

/** Noktaları köşeleri yuvarlatılmış kapalı bir SVG yoluna çevirir. */
function yuvarla(noktalar: Nokta[], yaricap = 10) {
  const n = noktalar.length;
  const parcalar: string[] = [];
  for (let i = 0; i < n; i++) {
    const [px, py] = noktalar[(i - 1 + n) % n];
    const [x, y] = noktalar[i];
    const [nx, ny] = noktalar[(i + 1) % n];
    const d1 = Math.hypot(x - px, y - py);
    const d2 = Math.hypot(nx - x, ny - y);
    const r = Math.min(yaricap, d1 / 2, d2 / 2);
    const girisX = x + ((px - x) / d1) * r, girisY = y + ((py - y) / d1) * r;
    const cikisX = x + ((nx - x) / d2) * r, cikisY = y + ((ny - y) / d2) * r;
    parcalar.push(`${i === 0 ? "M" : "L"}${girisX.toFixed(1)} ${girisY.toFixed(1)} Q${x} ${y} ${cikisX.toFixed(1)} ${cikisY.toFixed(1)}`);
  }
  return parcalar.join(" ") + " Z";
}

export function CarIllustration({ seri, kasa, renk, className = "" }: { seri: string; kasa: string; renk: string; className?: string }) {
  const s = MODELLER[`${seri} ${kasa}`] ?? SEDAN;
  const boya = RENK[renk] ?? "#8a919c";
  const zemin = 150;
  const [arka, on] = s.tekerler;
  const sonNokta = s.govde[s.govde.length - 1];
  const kaputUcu = s.govde[s.govde.length - 3];
  const bagajUcu = s.govde[1];
  // Ön ve arka kapı arasındaki çizgi: iki cam arasındaki boşluk
  const kapiX = s.camlar.length === 2 ? (s.camlar[0][s.camlar[0].length - 1][0] + s.camlar[1][0][0]) / 2 : null;
  const kemerY = s.camlar[0]?.[0][1] ?? 104;

  // Gradyan kimlikleri: aynı model+renk aynı gradyanı kullanır, çakışma sorun olmaz.
  const id = `${seri}-${kasa}-${renk}`.replace(/[^a-zA-Z0-9]/g, "");

  return (
    <svg viewBox="0 0 400 170" className={className} role="img" aria-label={`${renk} ${seri} ${kasa} çizimi`}>
      <defs>
        {/* Stüdyo arka planı: duvar ve zemin */}
        <linearGradient id={`duvar${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f6f7f9" />
          <stop offset="1" stopColor="#dde0e5" />
        </linearGradient>
        <linearGradient id={`zemin${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c9cdd3" />
          <stop offset="1" stopColor="#e9ebee" />
        </linearGradient>
        {/* Gövdeye ışık: üst parlak, alt koyu */}
        <linearGradient id={`isik${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.45" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.05" />
          <stop offset="0.6" stopColor="#000" stopOpacity="0.05" />
          <stop offset="1" stopColor="#000" stopOpacity="0.35" />
        </linearGradient>
        {/* Cam: koyu, çapraz yansımalı */}
        <linearGradient id={`cam${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9fb3c8" />
          <stop offset="0.45" stopColor="#3d4a5a" />
          <stop offset="0.55" stopColor="#56677a" />
          <stop offset="1" stopColor="#252d38" />
        </linearGradient>
        <radialGradient id={`golge${id}`}>
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="170" fill={`url(#duvar${id})`} />
      <rect y={zemin - 12} width="400" height={170 - zemin + 12} fill={`url(#zemin${id})`} />
      <ellipse cx="200" cy={zemin + 1} rx="190" ry="10" fill={`url(#golge${id})`} />
      {s.ekstra === "tavan-rayi" && <rect x="58" y="39" width="156" height="5" rx="2" fill="#2a2d33" />}
      <path d={yuvarla(s.govde, 12)} fill={boya} stroke="#14161a" strokeOpacity="0.3" strokeWidth="1.5" />
      <path d={yuvarla(s.govde, 12)} fill={`url(#isik${id})`} />
      {/* Alt kısımda hafif gölge */}
      <path d={`M${s.govde[0][0] + 4} ${sonNokta[1] - 8} L${sonNokta[0] - 4} ${sonNokta[1] - 8}`} stroke="#000" strokeOpacity="0.12" strokeWidth="6" />
      {s.ekstra === "tavan-rayi" && (
        <path d={`M${s.govde[0][0]} ${sonNokta[1] - 4} L${sonNokta[0]} ${sonNokta[1] - 4}`} stroke="#2a2d33" strokeWidth="9" />
      )}
      {s.camlar.map((cam, i) => (
        <path key={i} d={yuvarla(cam, 4)} fill={`url(#cam${id})`} stroke="#14161a" strokeOpacity="0.4" />
      ))}
      {kapiX && <path d={`M${kapiX} ${kemerY} L${kapiX + 2} ${sonNokta[1] - 10}`} stroke="#000" strokeOpacity="0.18" />}
      {kapiX && <rect x={kapiX + 14} y={kemerY + 8} width="12" height="3" rx="1.5" fill="#000" opacity="0.25" />}
      {s.ekstra === "ustu-acik" && (
        <>
          <path d="M214 104 L196 80" stroke="#22252a" strokeWidth="4" strokeLinecap="round" />
          <rect x="150" y="88" width="16" height="16" rx="5" fill="#22252a" />
        </>
      )}
      {s.ekstra === "spoiler" && <path d={`M${bagajUcu[0] + 4} ${bagajUcu[1] - 4} l14 0`} stroke="#22252a" strokeWidth="3" strokeLinecap="round" />}
      {/* Farlar */}
      <rect x={kaputUcu[0] - 2} y={kaputUcu[1] + 3} width="12" height="6" rx="3" fill="#fff4c2" stroke="#000" strokeOpacity="0.2" />
      <rect x={bagajUcu[0] + 1} y={bagajUcu[1] + 3} width="8" height="7" rx="2" fill="#e8321f" />
      {/* Tekerlekler: önce çamurluk boşluğu, sonra lastik ve jant */}
      {[arka, on].map((x) => (
        <g key={x}>
          <circle cx={x} cy={zemin - s.r} r={s.r + 4} fill="#1b1d21" opacity="0.9" />
          <circle cx={x} cy={zemin - s.r} r={s.r} fill="#2a2d33" />
          <circle cx={x} cy={zemin - s.r} r={s.r * 0.62} fill="#d5d9de" stroke="#6b7280" strokeWidth="1" />
          {/* Jant kolları */}
          {[0, 72, 144, 216, 288].map((a) => (
            <line
              key={a}
              x1={x}
              y1={zemin - s.r}
              x2={x + Math.cos((a * Math.PI) / 180) * s.r * 0.58}
              y2={zemin - s.r + Math.sin((a * Math.PI) / 180) * s.r * 0.58}
              stroke="#7c838d"
              strokeWidth={s.r * 0.16}
              strokeLinecap="round"
            />
          ))}
          <circle cx={x} cy={zemin - s.r} r={s.r * 0.14} fill="#4b5058" />
        </g>
      ))}
    </svg>
  );
}
