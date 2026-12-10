import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ownr — Know who owns the property",
  description:
    "Free housing complaints and building violations lookup for renters in NYC, with Yonkers and New Jersey planned.",
  applicationName: "Ownr",
  openGraph: {
    title: "Ownr — Know who owns the property",
    description:
      "Check public housing complaints and violations before you rent. Free NYC building history search, with Yonkers and New Jersey planned.",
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
