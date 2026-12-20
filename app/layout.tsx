import type { Metadata } from "next";
import { Funnel_Display, Geist } from "next/font/google";
import "./globals.css";

const display = Funnel_Display({ subsets: ["latin"], variable: "--font-display" });
const body = Geist({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  // Link previews need a full address, so set SITE_URL to the live domain when building.
  metadataBase: new URL(process.env.SITE_URL ?? "http://localhost:3012"),
  title: { default: "Lumbra: the crypto wallet only you can open", template: "%s | Lumbra" },
  description:
    "A self-custody crypto wallet in your browser. Your keys are made and encrypted on your own device, and never sent to us. Now in testing with free test coins.",
  openGraph: { type: "website", siteName: "Lumbra" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
