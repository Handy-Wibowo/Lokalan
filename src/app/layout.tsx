import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PasarKriya",
  description:
    "Bilingual MVP marketplace for verified Indonesian local handicrafts.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
