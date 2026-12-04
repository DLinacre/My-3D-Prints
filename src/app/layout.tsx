import type { Metadata, Viewport } from "next";
import "./globals.css";
import { PreferencesProvider } from "@/components/PreferencesProvider";
import { PrinterProvider } from "@/components/PrinterProvider";
import { ToastProvider } from "@/components/Toast";
import { AppShell } from "@/components/AppShell";
import { ServiceWorkerRegister } from "@/components/PWA";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "My 3D Prints — Your patient 3D printing instructor",
    template: "%s · My 3D Prints",
  },
  description:
    "Learn 3D printing one simple step at a time. Verified Polaroid PlaySmart & ModelSmart 250S guidance, read-aloud lessons, safe software downloads and a private local project library.",
  applicationName: "My 3D Prints",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "My 3D Prints",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "My 3D Prints — Your patient 3D printing instructor",
    description:
      "One picture and one simple instruction at a time. Built for complete beginners with a Polaroid 3D printer.",
    type: "website",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "My 3D Prints" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#101317" },
    { media: "(prefers-color-scheme: light)", color: "#f4f6f8" },
  ],
};

const themeInitScript = `(function(){try{var p=JSON.parse(localStorage.getItem("my3dprints:prefs:v1")||"{}");document.documentElement.setAttribute("data-theme",p.theme==="light"?"light":"graphite");document.documentElement.setAttribute("data-text-size",p.textSize==="large"||p.textSize==="xlarge"?p.textSize:"normal");document.documentElement.setAttribute("data-reduce-motion",p.reduceMotion?"true":"false");}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB" data-theme="graphite" data-text-size="normal" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <PreferencesProvider>
          <PrinterProvider>
            <ToastProvider>
              <AppShell>{children}</AppShell>
              <ServiceWorkerRegister />
            </ToastProvider>
          </PrinterProvider>
        </PreferencesProvider>
      </body>
    </html>
  );
}
