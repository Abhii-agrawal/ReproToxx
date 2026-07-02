import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Providers } from "./providers";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap"
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap"
});

export const metadata: Metadata = {
  title: "ReproToxx AI — AI-Powered Reproductive Toxicity Prediction",
  description: "Screen and predict reproductive toxicity (DART) of chemical compounds from SMILES strings using a 500-tree Random Forest Classifier, ECFP4 Morgan fingerprints, and RDKit physicochemical descriptors.",
  keywords: [
    "Reproductive Toxicity",
    "Machine Learning",
    "Cheminformatics",
    "RDKit",
    "SMILES",
    "DARTQSAR",
    "Random Forest",
    "Bioinformatics"
  ]
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col bg-bg-base text-text-primary">
        <Providers>
          <Navbar />
          <main className="flex-grow pt-20 flex flex-col">
            {children}
          </main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
