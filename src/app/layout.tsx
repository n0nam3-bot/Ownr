import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ownr — Building complaint and violation records",
  description:
    "Search building addresses across New York City, Yonkers, and New Jersey. Review connected public housing complaints and violations before renting.",
  applicationName: "Ownr",
  openGraph: {
    title: "Ownr — Building complaint and violation records",
    description:
      "Find building addresses and review public housing complaints, violations, and agency enforcement records.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
