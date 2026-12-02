import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Rajesh Mampayil | Strategy in motion",
  description:
    "Rajesh Mampayil — business leadership and commercial strategy. Building brands, expanding markets and turning strategy into meaningful business growth.",
  icons: { icon: { url: "/images/favicon.webp", type: "image/webp" } },
  openGraph: {
    title: "Rajesh Mampayil | Strategy in motion",
    description:
      "Building brands. Expanding markets. Turning strategy into meaningful business growth.",
    images: ["/images/hero.webp"],
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Big+Shoulders:opsz,wght@10..72,400..900&family=Manrope:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
