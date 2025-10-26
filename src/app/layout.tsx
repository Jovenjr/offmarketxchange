import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { MaterialSymbols } from "@/components/MaterialSymbols";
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
        {children}
      </body>
    </html>
  );
}
