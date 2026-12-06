import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel'de sunucu, ilan verisini (data/ klasörü) dosyadan okuyabilsin diye pakete eklenir
  outputFileTracingIncludes: {
    "/*": ["./data/**"],
  },
};

export default nextConfig;
