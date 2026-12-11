"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountNavigation } from "@/components/auth/AccountNavigation";
import { Icon, type IconName } from "@/components/ui/Icon";
const items: { href: string; label: string; short?: string; icon: IconName; mobile: boolean }[] = [
  { href: "/", label: "홈", icon: "home", mobile: false }, // the logo is the way home on phones
  { href: "/readings/preview", label: "별 찾기", icon: "star", mobile: true },
  { href: "/compatibility", label: "궁합", icon: "heart", mobile: true },
  { href: "/horoscope", label: "오늘의 운세", short: "운세", icon: "sun", mobile: true },
  { href: "/tonight", label: "오늘 밤 하늘", short: "밤하늘", icon: "moon", mobile: true },
  { href: "/stars", label: "별 도감", short: "도감", icon: "grid", mobile: true },
  { href: "/me/readings", label: "내 리딩", icon: "book", mobile: true },
];
const isActive = (pathname: string, href: string) => pathname === href || (href === "/stars" && pathname.startsWith("/stars/"));
export function SiteNavigation() {
  const pathname = usePathname();
  return <>
    <header className="site-header container">
      <Link href="/" className="brand" aria-label="Astune 홈">Astune<Icon name="star" /></Link>
      <nav className="desktop-nav" aria-label="주 메뉴">{items.slice(1).map(item => <Link key={item.href} href={item.href} className={isActive(pathname, item.href) ? "active" : ""} aria-current={pathname === item.href ? "page" : undefined}>{item.label}</Link>)}</nav>
      <AccountNavigation pathname={pathname} />
    </header>
    <nav className="mobile-nav" aria-label="모바일 주 메뉴">{items.filter(item => item.mobile).map(item => <Link key={item.href} href={item.href} className={isActive(pathname, item.href) ? "active" : ""} aria-current={pathname === item.href ? "page" : undefined}><Icon name={item.icon} /><span>{item.short ?? item.label}</span></Link>)}</nav>
  </>;
}
