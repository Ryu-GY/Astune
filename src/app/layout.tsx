import "./globals.css";
import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Noto_Serif_KR } from "next/font/google";
import { SiteNavigation } from "@/components/SiteNavigation";
import { Icon } from "@/components/ui/Icon";
import Link from "next/link";
import { connection } from "next/server";

const editorial = Noto_Serif_KR({ weight: ["400", "500"], subsets: ["latin"], display: "swap", variable: "--font-editorial" });
const display = Cormorant_Garamond({ weight: ["400", "500"], subsets: ["latin"], display: "swap", variable: "--font-display" });

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f5ee"
};

export const metadata: Metadata = {
  title: "Astune · 태어난 순간, 나의 별",
  description: "태어난 날짜와 시각, 장소로 그 순간 머리 위에 있던 별을 찾고 성향·연애·일·재물 이야기를 읽어 보세요.",
  appleWebApp: { capable: true, title: "Astune", statusBarStyle: "default" },
  formatDetection: { telephone: false }
};

export default async function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  // Nonce-based CSP (src/proxy.ts) needs every page rendered per request; static HTML has no nonce.
  await connection();
  return (
    <html lang="ko" className={`${editorial.variable} ${display.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">본문으로 바로가기</a>
        <SiteNavigation />
        <main id="main-content" className="container page">{children}</main>
        <footer className="site-footer container"><Link href="/" className="footer-brand">Astune</Link><p><a href="https://github.com/Ryu-GY" target="_blank" rel="noopener noreferrer" className="footer-link">github.com/Ryu-GY</a></p><Icon name="star" /></footer>
      </body>
    </html>
  );
}
