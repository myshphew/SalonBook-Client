import { Belleza, Figtree } from "next/font/google";

/** Headings. Belleza has one weight, so never make it bold. */
export const belleza = Belleza({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-belleza",
});

/** Everything else. */
export const figtree = Figtree({
  subsets: ["latin"],
  variable: "--font-figtree",
});
