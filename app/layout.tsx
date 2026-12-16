import type { Metadata } from "next";
import { Amiri, Geist, Geist_Mono, IBM_Plex_Sans_Arabic, Instrument_Serif } from "next/font/google";
import { SmoothScroll } from "./components/smooth-scroll";
import { SiteHeader } from "./components/header/SiteHeader";
import { I18nProvider } from "./lib/i18n";
import { THEME_INIT_SCRIPT } from "./lib/theme";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" });
const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument",
});
const amiri = Amiri({ subsets: ["arabic"], weight: ["400", "700"], variable: "--font-amiri" });
const plexArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500"],
  variable: "--font-plex-arabic",
});

export const metadata: Metadata = {
  title: "Welcome to Kairo — time, well spent",
  description: "Set up Kairo, the focus companion for people who make things.",
};

const fontVars = [geist, geistMono, instrument, amiri, plexArabic].map((f) => f.variable).join(" ");

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-theme is set before paint by the inline script, so React must not warn about it.
    <html lang="en" dir="ltr" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="grain bg-canvas">
        <I18nProvider>
          <SmoothScroll>
            <SiteHeader />
            {children}
          </SmoothScroll>
        </I18nProvider>
      </body>
    </html>
  );
}
