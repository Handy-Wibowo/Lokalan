import type { Metadata } from "next";
import { Libre_Caslon_Text, Plus_Jakarta_Sans } from "next/font/google";
import { siteUrl } from "@/lib/metadata";
import { getThemePreference } from "@/lib/theme-server";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta",
});

const libreCaslon = Libre_Caslon_Text({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-libre-caslon",
});

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: {
    default: "Lokalan",
    template: "%s | Lokalan",
  },
  description:
    "Bilingual MVP marketplace for verified Indonesian local handicrafts.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const theme = await getThemePreference();

  return (
    <html lang="id" data-theme={theme}>
      <body className={`${plusJakartaSans.variable} ${libreCaslon.variable}`}>{children}</body>
    </html>
  );
}
