"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Sayfayı birkaç saniyede bir sunucudan tazeler; yeni ilanlar kendiliğinden görünür. */
export function OtomatikYenile({ saniye = 5 }: { saniye?: number }) {
  const router = useRouter();
  useEffect(() => {
    const zamanlayici = setInterval(() => router.refresh(), saniye * 1000);
    return () => clearInterval(zamanlayici);
  }, [router, saniye]);
  return null;
}
