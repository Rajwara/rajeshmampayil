import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Nest Bali - A Private Villa Sanctuary in Buwit, Tabanan",
  description:
    "The Nest - a private villa sanctuary for slow, intentional living in Buwit, Tabanan, Bali. Reservations opening soon.",
  icons: { icon: { url: "/img/logo-forest.png", type: "image/png" } },
  openGraph: {
    title: "The Nest Bali - A Private Villa Sanctuary in Buwit, Tabanan",
    description:
      "A private villa sanctuary for slow, intentional living in Buwit, Tabanan, Bali. Reservations opening soon.",
    images: ["/img/hero-jungle.jpg"],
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
        <link rel="preload" href="/fonts/Marcellus-Regular.ttf" as="font" type="font/ttf" crossOrigin="" />
        <link rel="preload" href="/fonts/WorkSans-Variable.ttf" as="font" type="font/ttf" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
