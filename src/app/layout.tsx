import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Geist, Geist_Mono, Noto_Sans_SC } from "next/font/google";
import "./globals.css";

import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

const notoSansSc = Noto_Sans_SC({
  variable: "--font-cjk",
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  applicationName: "Faira",
  title: {
    default: "Faira · 旅行聚会 AA 小秘书",
    template: "%s · Faira",
  },
  description: "旅行聚会，分得清。Faira 是一个面向旅行、聚会、合租和情侣消费的高颜值 AA 账本。",
  keywords: ["AA 账本", "旅行账本", "聚会分账", "合租账本", "结算海报"],
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  appleWebApp: {
    capable: true,
    title: "Faira",
    statusBarStyle: "default",
  },
  formatDetection: {
    telephone: false,
  },
  openGraph: {
    title: "Faira · 旅行聚会 AA 小秘书",
    description: "旅行聚会，分得清。记录多人支出，自动算清谁该还谁，并生成结算海报。",
    type: "website",
    locale: "zh_CN",
  },
};

export const viewport: Viewport = {
  themeColor: "#4F46E5",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  const fontVariables = [geistSans.variable, geistMono.variable, notoSansSc.variable, "antialiased"].join(" ");

  return (
    <html lang="zh-CN" className={fontVariables} suppressHydrationWarning>
      <body className="min-h-[100dvh] bg-background text-foreground">
        <ThemeProvider>
          {children}
          <Toaster richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
