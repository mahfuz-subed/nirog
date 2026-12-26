import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Manrope, Public_Sans, Geist } from "next/font/google";
import { Toaster } from "sonner";
import { Footer } from "@/components/footer";
import { Navbar } from "@/components/navbar";
import { AmbientSurface } from "@/components/ambient-surface";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const publicSans = Public_Sans({
  subsets: ["latin"],
  variable: "--font-public-sans",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nirog — Verified Specialist Care",
  description:
    "Find verified medical specialists, check consultation slots, and book care with confidence.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className={cn(publicSans.variable, manrope.variable, "font-sans", geist.variable)}>
      <body className="flex min-h-screen flex-col">
        <AmbientSurface />
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
