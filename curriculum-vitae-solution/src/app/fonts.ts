import { Geist, Geist_Mono, Syne } from "next/font/google";

/** Fuentes del sitio. Las comparten el layout raíz y `global-not-found`. */
export const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const syne = Syne({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const fontVariables = `${geistSans.variable} ${geistMono.variable} ${syne.variable}`;
