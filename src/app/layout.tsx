import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dead Pixel Birthday",
  description: "A broken-display birthday CTF built as an interactive desk.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
