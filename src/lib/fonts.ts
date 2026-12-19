import { Archivo } from "next/font/google";

// condensed display face for headings and collector cards (variable width axis); shared by the storefront pages
export const display = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], variable: "--font-display", display: "swap" });
