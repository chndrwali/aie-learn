import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "katex/dist/katex.min.css";
import { Toaster } from "@/components/ui/sonner";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import { TRPCReactProvider } from "@/trpc/client";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

// Font di-vendor lokal (OFL, lisensi di app/fonts/*-OFL.txt) agar build
// tidak fetch Google Fonts.
const geistSans = localFont({
  src: "./fonts/Geist-Variable.ttf",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-Variable.ttf",
  variable: "--font-geist-mono",
  weight: "100 900",
});

// Prosa materi (DESIGN.md §3): Source Serif 4, dipakai lewat `font-serif`.
const sourceSerif = localFont({
  src: "./fonts/SourceSerif4-Variable.ttf",
  variable: "--font-source-serif",
  weight: "200 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aie-learn.vercel.app"),
  title: {
    default: "AIE Learn — Belajar AI Engineering dalam Bahasa Indonesia",
    template: "%s — AIE Learn",
  },
  description:
    "542 materi AI engineering dalam 20 fase, diterjemahkan ke Bahasa Indonesia. Belajar berurutan, progres tersimpan, dari dasar sampai membangun agent.",
  openGraph: {
    title: "AIE Learn — Belajar AI Engineering dalam Bahasa Indonesia",
    description:
      "542 materi dalam 20 fase. Belajar berurutan dan progresmu tersimpan.",
    url: "https://aie-learn.vercel.app",
    siteName: "AIE Learn",
    locale: "id_ID",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "AIE Learn — Belajar AI Engineering dalam Bahasa Indonesia",
    description:
      "542 materi dalam 20 fase. Belajar berurutan dan progresmu tersimpan.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${sourceSerif.variable} antialiased`}
      >
        <TRPCReactProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <TooltipProvider>
              <NextSSRPlugin
                routerConfig={extractRouterConfig(ourFileRouter)}
              />
              {children}
              <Toaster />
            </TooltipProvider>
          </ThemeProvider>
        </TRPCReactProvider>
      </body>
    </html>
  );
}
