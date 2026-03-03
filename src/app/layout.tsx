import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeHeader } from "@/src/ui/theme/ThemeHeader";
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
  title: "Maquina Electoral",
  description: "Onboarding y estrategia para campañas electorales",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        <div className="min-h-screen bg-background text-foreground">
          <ThemeHeader />
          <main className="pt-12">{children}</main>
        </div>
      </body>
    </html>
  );
}
