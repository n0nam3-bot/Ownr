import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ownr — NYC building complaints and violations",
  description:
    "Free NYC building-record research for renters. Search public housing complaints, HPD violations, and Department of Buildings records before you rent.",
  applicationName: "Ownr",
  openGraph: {
    title: "Ownr — NYC building complaints and violations",
    description:
      "Search free public NYC housing complaints, HPD violations, and Department of Buildings records before signing a lease.",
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
