import type { Metadata, Viewport } from "next";
import { BRAND_CONFIG } from "@/config/brand";
import { Providers } from "@/components/shared/Providers";
import "./globals.css";

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:5002";
const isProductionMode = process.env.NEXT_PUBLIC_APP_MODE === "production";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: "AI 东方智慧决策系统 | AI Eastern Wisdom Decision System",
  description: "探索东方智慧，体验命理文化、精选好物、专业课程及会员专属服务。",
  icons: {
    icon: "/icons/favicon.png",
    apple: "/icons/apple-touch-icon.png"
  },
  robots: isProductionMode
    ? { index: true, follow: true }
    : {
        index: false,
        follow: false,
        googleBot: {
          index: false,
          follow: false
        }
      },
  openGraph: {
    type: "website",
    locale: "zh_CN",
    siteName: BRAND_CONFIG.fullName,
    title: "AI 东方智慧决策系统 | AI Eastern Wisdom Decision System",
    description: "探索东方智慧，体验命理文化、精选好物、专业课程及会员专属服务。",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "AI 东方智慧决策系统"
      }
    ]
  },
  twitter: {
    card: "summary_large_image",
    title: "AI 东方智慧决策系统 | AI Eastern Wisdom Decision System",
    description: "探索东方智慧，体验命理文化、精选好物、专业课程及会员专属服务。",
    images: ["/opengraph-image"]
  },
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: BRAND_CONFIG.nameZh
  }
};

export const viewport: Viewport = {
  themeColor: "#A5EDF5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <head>
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/apple-touch-icon.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Ma+Shan+Zheng&family=Noto+Sans+SC:wght@400;500;600;700&family=Noto+Serif+SC:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans bg-fujing-bg text-fujing-text antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
