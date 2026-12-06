"use client";

import { useState } from "react";

// Marka seçilince Seri listesi anında o markanın serilerine daralır.
// Form yine GET ile gönderilir; bu bileşen sadece listeyi süzer.
export function MarkaSeri({
  seriler,
  marka,
  seri,
}: {
  seriler: Record<string, string[]>;
  marka?: string;
  seri?: string;
}) {
  const [secMarka, setSecMarka] = useState(marka ?? "");
  const [secSeri, setSecSeri] = useState(seri ?? "");

  const markalar = Object.keys(seriler).sort((a, b) => a.localeCompare(b, "tr"));
  const gorunen = secMarka
    ? seriler[secMarka] ?? []
    : [...new Set(Object.values(seriler).flat())].sort((a, b) => a.localeCompare(b, "tr"));

  const sinif = "h-9 w-full rounded-md border border-border bg-card px-2";

  return (
    <>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Marka</span>
        <select
          name="marka"
          value={secMarka}
          onChange={(e) => {
            const yeni = e.target.value;
            setSecMarka(yeni);
            // Seçili seri yeni markaya ait değilse sıfırla
            if (yeni && !(seriler[yeni] ?? []).includes(secSeri)) setSecSeri("");
          }}
          className={sinif}
        >
          <option value="">Hepsi</option>
          {markalar.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </label>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Seri</span>
        <select name="seri" value={secSeri} onChange={(e) => setSecSeri(e.target.value)} className={sinif}>
          <option value="">Hepsi</option>
          {gorunen.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </label>
    </>
  );
}
