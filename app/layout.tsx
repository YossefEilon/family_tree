import type { Metadata, Viewport } from "next";
import { Frank_Ruhl_Libre, Noto_Sans_Arabic } from "next/font/google";
import "./globals.css";

const frankRuhlLibre = Frank_Ruhl_Libre({
  subsets: ["hebrew", "latin"],
  weight: ["400", "500", "700", "900"],
  variable: "--font-display-serif",
  display: "swap",
});

const notoSansArabic = Noto_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-sans-arabic",
  display: "swap",
});
import { LanguageProvider } from "./language-provider";
import { PwaProvider } from "./pwa-provider";
import { UsageTracker } from "./usage-tracker";
import { PWA_THEME_COLOR } from "@/lib/pwa";
import { getAppBaseUrl } from "@/lib/og-data";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  metadataBase: new URL(getAppBaseUrl()),
  title: BRAND.he.siteName,
  description: BRAND.he.description,
  applicationName: BRAND.he.treeTitle,
  openGraph: {
    title: BRAND.he.tagline,
    description: BRAND.he.description,
    siteName: BRAND.he.siteName,
    locale: "he_IL",
    type: "website",
    images: [{ url: `${getAppBaseUrl()}/api/og`, width: 1200, height: 630, alt: BRAND.he.tagline }],
  },
  twitter: {
    card: "summary_large_image",
    title: BRAND.he.tagline,
    description: BRAND.he.description,
    images: [`${getAppBaseUrl()}/api/og`],
  },
  appleWebApp: { capable: true, title: BRAND.he.treeTitle, statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  other: { "mobile-web-app-capable": "yes" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: PWA_THEME_COLOR,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="he" dir="rtl" className={`${notoSansArabic.variable} ${frankRuhlLibre.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preload" as="image" href="/assets/ui/eilon-tree-loader.gif" />
      </head>
      <body>
        <LanguageProvider>
          <PwaProvider />
          <UsageTracker />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
