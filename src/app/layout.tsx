import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "The Apex Club",
    template: "%s | The Apex Club",
  },
  description:
    "Track session booking platform and high-performance fleet management for The Apex Club.",
  applicationName: "The Apex Club",
  keywords: [
    "The Apex Club",
    "track sessions",
    "driving club",
    "fleet management",
    "motorsport booking",
  ],
  openGraph: {
    title: "The Apex Club",
    description:
      "Track session booking platform and high-performance fleet management for The Apex Club.",
    type: "website",
    siteName: "The Apex Club",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
