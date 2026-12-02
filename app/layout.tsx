// free signals: https://194-242-56-10.sslip.io/m/gh
import type { Metadata, Viewport } from "next";
import "./globals.css";

const title = "Quant Events — recruiting events from quant trading firms";
const description =
  "Every insight day, competition, hackathon and fellowship run by the world's quantitative trading firms — filterable by region, country and what level of study you're at.";

export const metadata: Metadata = {
  title: { default: title, template: "%s · Quant Events" },
  description,
  keywords: [
    "quant events",
    "quant trading",
    "insight day",
    "trading competition",
    "quant internship",
    "Jane Street",
    "Citadel Securities",
    "Optiver",
    "IMC",
    "Jump Trading",
  ],
  openGraph: { title, description, type: "website", siteName: "Quant Events" },
  twitter: { card: "summary_large_image", title, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#05070d",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
