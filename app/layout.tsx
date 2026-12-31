import type { Metadata, Viewport } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/components/providers";
import { CookieConsent } from "@/components/cookie-consent";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MYSIQRA HRMS | Human Resource Management",
  description:
    "MYSIQRA HRMS - Employee management, QR/GPS attendance, payroll, leave, and HR operations for MYSIQRA Event Productions.",
  applicationName: "MYSIQRA HRMS",
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  themeColor: "#D4A54A",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className="h-full">
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=amulya@300,400,500,600,700,800&f[]=hind@300,400,500,600,700&display=swap"
        />
      </head>
      <body
        suppressHydrationWarning
        className={cn(
          "min-h-full bg-background font-sans text-foreground antialiased",
          geistMono.variable
        )}
      >
        <Providers>
          {children}
          <CookieConsent />
        </Providers>
      </body>
    </html>
  );
}
