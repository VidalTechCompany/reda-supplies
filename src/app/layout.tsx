import { Suspense } from "react";
import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Navbar } from "@/components/nav";
import { Footer } from "@/components/footer";
import { Toaster } from "@/components/ui/toast";
import { BottomNav } from "@/components/pwa/bottom-nav";
import { PwaProvider } from "@/components/pwa/pwa-provider";
import { PwaOverlays } from "@/components/pwa/pwa-overlays";
import { APP_DESCRIPTION, APP_NAME } from "@/lib/pwa/constants";

const geistSans = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://redasupplies.co.ke";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${APP_NAME} | Quality`,
    template: `%s | ${APP_NAME}`,
  },
  description: APP_DESCRIPTION,
  applicationName: APP_NAME,
  keywords: [
    "seedlings",
    "tree seedlings",
    "plant seedlings",
    "Hass avocado",
    "mango seedlings",
    "macadamia",
    "Reda Supplies",
    "Reda Seedlings",
    "Kenya",
    "nursery",
    "Makutano",
  ],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/favicon-16.png", sizes: "16x16", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: APP_NAME,
  },
  openGraph: {
    title: `${APP_NAME} | Quality`,
    description: APP_DESCRIPTION,
    url: siteUrl,
    siteName: APP_NAME,
    type: "website",
    locale: "en_KE",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: APP_NAME }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${APP_NAME} | Quality`,
    description: APP_DESCRIPTION,
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
  category: "agriculture",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F5F8F2" },
    { media: "(prefers-color-scheme: dark)", color: "#111A15" },
  ],
  colorScheme: "light dark",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-KE"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${fraunces.variable} ${jakarta.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
        >
          Skip to content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
          storageKey="reda-theme"
        >
          <PwaProvider>
            <CartProvider>
              <Suspense
              fallback={
                <div className="h-[59px] w-full border-b border-border/70 bg-background md:h-[83px]" />
              }
            >
                <Navbar />
              </Suspense>
              <main id="main" className="flex-1">
                {children}
              </main>
              <Footer />
              <Suspense fallback={null}>
                <BottomNav />
              </Suspense>
              </CartProvider>
              <PwaOverlays />
            </PwaProvider>
            <Toaster position="bottom-right" offset={{ bottom: 88 }} />
        </ThemeProvider>
      </body>
    </html>
  );
}