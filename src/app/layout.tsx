import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Toaster from "@/components/Toaster";
import CompareBar from "@/components/CompareBar";

const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope", display: "swap" });
const serif = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://estately.example.com"),
  title: { default: "ESTATELY | Find Your Dream Property. Live Your Dream Life.", template: "%s | ESTATELY" },
  description: "ESTATELY is a premium real estate platform to buy, rent and sell apartments, houses, villas, offices, commercial space and land in Dhaka, Sylhet, Dubai, London and New York.",
  keywords: ["real estate", "property for sale", "apartments for rent", "villas Dubai", "Dhaka property", "London homes", "New York real estate", "property listing platform"],
  openGraph: { title: "ESTATELY: Find Your Dream Property", description: "Premium homes, offices and land in five international cities.", type: "website", siteName: "ESTATELY" },
  twitter: { card: "summary_large_image", title: "ESTATELY", description: "Find Your Dream Property. Live Your Dream Life." },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1117" },
  ],
};

const themeScript = `try{var s=JSON.parse(localStorage.getItem('estately-state-v1')||'null');var t=s&&s.prefs&&s.prefs.theme;if(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)t='dark';if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${manrope.variable} ${serif.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-brand-700 focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <StoreProvider>
          <Navbar />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
          <CompareBar />
          <Toaster />
        </StoreProvider>
      </body>
    </html>
  );
}
