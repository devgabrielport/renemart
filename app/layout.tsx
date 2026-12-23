import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReneMart | Tell us what you're looking for",
  description:
    "Upload a product photo and let ReneMart help you find a supplier. Product sourcing made simple.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
