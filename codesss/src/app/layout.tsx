import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "2026 → 2027 · A Journey of Memories & New Year Wishes",
  description:
    "A 60-second cinematic passage from 2026 into 2027, and a wishing card for the one person who held the deepest space in your heart.",
  openGraph: {
    title: "Wish Your New Year To Your Best Friend",
    description:
      "Step forward into 2027 carrying the warmth forward — send a 2027 wish card.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#06120e",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Archivo:ital,wght@0,400..800;1,400..700&family=Fraunces:ital,opsz,wght@0,9..144,300..900;1,9..144,300..900&family=Noto+Sans+Malayalam:wght@400..700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="grain antialiased">{children}</body>
    </html>
  );
}
