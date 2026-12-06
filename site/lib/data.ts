import { readFileSync } from "fs";
import path from "path";

/** Bir ilan. Python'daki site_verisi.py bu şekli üretir. */
export type Ilan = {
  id: string;
  marka: string;
  seri: string;
  motor: string;
  paket: string;
  kasa: string;
  yil: number;
  km: number;
  fiyat: number;
  il: string;
  ilce: string;
  yakit: string;
  vites: string;
  kimden: string;
  renk: string;
  parcalar: Record<string, string>;
  tramer: number | null;
  agirHasar: string;
  kritikHasar: string;
  hasarSkoru: number;
  hasarAraligi: string;
  sonuc: "FIRSAT" | "Normal" | "Pahalı" | "Yeterli emsal yok";
  emsalSayisi: number;
  emsalMedyani: number | null;
  emsaleGore: number | null;
  emsaller: string[];
  eklenme?: number; // canlı akıştan geldiyse eklenme zamanı (ms)
};

// Dosya bir kez okunur, sonra bellekte tutulur.
let onbellek: { liste: Ilan[]; idIle: Map<string, Ilan> } | null = null;

function yukle() {
  if (!onbellek) {
    const dosya = path.join(process.cwd(), "data", "ilanlar.json");
    const liste: Ilan[] = JSON.parse(readFileSync(dosya, "utf-8"));
    onbellek = { liste, idIle: new Map(liste.map((x) => [x.id, x])) };
  }
  return onbellek;
}

/**
 * Canlı akışın (canli_akis.py) eklediği ilanlar. Dosya sürekli değiştiği için
 * önbelleğe alınmaz; her istekte yeniden okunur. Dosya yoksa boş liste.
 */
export function yeniIlanlar(): Ilan[] {
  const dosya = path.join(process.cwd(), "data", "yeni_ilanlar.json");
  try {
    return JSON.parse(readFileSync(dosya, "utf-8"));
  } catch {
    return [];
  }
}

/** En yeni canlı ilan en başta olacak şekilde, tüm ilanlar. */
export const tumIlanlar = () => [...yeniIlanlar().reverse(), ...yukle().liste];
export const ilanBul = (id: string) => yukle().idIle.get(id) ?? yeniIlanlar().find((x) => x.id === id);

/** Bir alanın farklı değerlerini sıralı verir (filtre menüleri için). */
export function secenekler(alan: keyof Ilan) {
  return [...new Set(tumIlanlar().map((x) => String(x[alan])))].sort((a, b) => a.localeCompare(b, "tr"));
}

// Her markanın serileri: { BMW: ["3 Serisi", "5 Serisi"], ... }
export function markaSerileri() {
  const harita: Record<string, string[]> = {};
  for (const x of tumIlanlar()) {
    const liste = (harita[x.marka] ??= []);
    if (!liste.includes(x.seri)) liste.push(x.seri);
  }
  for (const m in harita) harita[m].sort((a, b) => a.localeCompare(b, "tr"));
  return harita;
}
