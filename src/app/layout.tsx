import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ownr — Know who owns the property",
  description:
    "Evidence-led property ownership and building research across New York City, Yonkers, and New Jersey.",
  applicationName: "Ownr",
  openGraph: {
    title: "Ownr — Know who owns the property",
    description:
      "Explore public property records, ownership connections, and building histories across the New York region.",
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
