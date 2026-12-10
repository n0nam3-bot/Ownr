import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ownr — Check the building before you move in",
  description:
    "Free public housing complaints and building violations lookup for renters in NYC. Yonkers and New Jersey coverage is being developed.",
  applicationName: "Ownr",
  openGraph: {
    title: "Ownr — Check the building before you move in",
    description:
      "Check public housing complaints and violations before you rent. Free NYC building history search, with Yonkers and New Jersey coverage planned.",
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
