import type { Metadata } from "next";
import { Funnel_Display, Geist } from "next/font/google";
import "./globals.css";

const display = Funnel_Display({ subsets: ["latin"], variable: "--font-display" });
const body = Geist({ subsets: ["latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Lumbra: the crypto wallet only you can open", template: "%s | Lumbra" },
  description:
    "A self-custody crypto wallet in your browser. Your keys are made and encrypted on your own device, and never sent to us. Now in testing with free test coins.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
