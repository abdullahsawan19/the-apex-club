import AppToaster from "@/components/providers/AppToaster";
import ThemeProvider from "@/components/providers/ThemeProvider";
import type { Metadata } from "next";
import { Geist_Mono, Inter, Sora } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  display: "swap",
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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${sora.variable} ${geistMono.variable}`}
    >
      <body className="antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <AppToaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
