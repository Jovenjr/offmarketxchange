import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { MaterialSymbols } from "@/components/MaterialSymbols";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { FilterProvider } from "@/contexts/FilterContext";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "900"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "OffMarketXchange - Premier Off-Market Property Exchange",
  description: "Gain access to exclusive listings and powerful tools designed for the modern real estate professional.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="light">
      <body className={`${inter.variable} antialiased`}>
        <MaterialSymbols />
        <FilterProvider>
          <div className="relative flex h-auto min-h-screen w-full flex-col">
            <div className="layout-container flex h-full grow flex-col">
              <Header />
              <main className="flex flex-col items-center flex-1">
                {children}
              </main>
              <Footer />
            </div>
          </div>
        </FilterProvider>
      </body>
    </html>
  );
}
