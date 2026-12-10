import { Archivo, Mrs_Saint_Delafield } from "next/font/google";

/**
 * Display face for the Studio design's headings. Archivo's width axis lets
 * headings run extended (font-stretch is set in globals.css).
 */
export const studioDisplay = Archivo({
  subsets: ["latin"],
  variable: "--font-studio-display",
  axes: ["wdth"],
  display: "swap",
});

/** Handwritten face for the signature in the navbar logo. */
export const studioSignature = Mrs_Saint_Delafield({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-studio-signature",
  display: "swap",
});
