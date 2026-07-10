import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BabyAndMom Readiness OS",
  description: "Fertility and mom readiness quiz with LINE CRM capture for BabyAndMom.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body>{children}</body>
    </html>
  );
}
