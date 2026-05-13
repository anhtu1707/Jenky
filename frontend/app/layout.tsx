import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jenky - Local AI Image Generation",
  description: "Self-hosted AI generation platform with batch processing and real-time updates",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        {children}
      </body>
    </html>
  );
}
