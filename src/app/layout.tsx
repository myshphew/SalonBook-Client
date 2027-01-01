import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { belleza, figtree } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "SalonBook: salon appointments that fit your day",
    template: "%s, SalonBook",
  },
  description:
    "Choose a salon service, see the price and duration, and request a time online.",
};

export const viewport: Viewport = {
  themeColor: "#32113a",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${belleza.variable} ${figtree.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
