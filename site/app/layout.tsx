import type { Metadata } from "next";
import { Host_Grotesk } from "next/font/google";
import { Suspense } from "react";

import { SiteHeader } from "@/components/site-header";

import "./globals.css";

const font = Host_Grotesk({ subsets: ["latin", "latin-ext"], variable: "--font-host-grotesk" });

export const metadata: Metadata = {
  title: "Utku'dan · sentetik demo",
  description: "Sentetik ikinci el araç ilanları ve emsal analizi demosu",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" className={font.variable}>
      <body className="min-h-svh font-sans antialiased">
        <Suspense>
          <SiteHeader />
        </Suspense>
        {children}
        <footer className="mt-16 border-t border-border py-8 text-center text-sm text-muted-foreground">
          Utku'dan bir portfolyo demosudur. Tüm ilanlar sentetiktir. Fiyat kararları emsal_analiz.py ile hesaplanır.
        </footer>
      </body>
    </html>
  );
}
