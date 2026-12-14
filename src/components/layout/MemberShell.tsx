"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  Home,
  LayoutDashboard,
  ShieldCheck,
  ShoppingBag,
  User,
  Users
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { MESSAGES } from "@/i18n/messages";
import { useDemoStore } from "@/store/useDemoStore";

type Props = {
  children: React.ReactNode;
  hideBottomNav?: boolean;
};

export function MemberShell({ children, hideBottomNav = false }: Props) {
  const pathname = usePathname();
  const locale = useDemoStore((s) => s.preferences.locale);
  const cartCount = useDemoStore((s) => s.cart.reduce((sum, i) => sum + i.quantity, 0));
  const t = MESSAGES[locale] || MESSAGES["zh-CN"];

  const navItems = [
    { href: "/home", label: t.nav.home, icon: Home },
    {
      href: "/shop",
      label: t.nav.shop,
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : undefined
    },
    { href: "/academy", label: t.nav.academy, icon: BookOpen },
    { href: "/team", label: t.nav.team, icon: Users },
    { href: "/profile", label: t.nav.profile, icon: User }
  ];

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <div className="min-h-screen bg-transparent lg:flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between lg:border-r lg:border-fujing-border lg:bg-white/90 lg:px-4 lg:py-6">
        <div>
          <Link href="/home" className="flex items-center gap-3 px-2">
            <img
              src="/assets/brand/logo.jpg"
              alt={BRAND_CONFIG.fullName}
              className="h-10 w-10 rounded-2xl object-cover shadow-sm"
            />
            <div className="min-w-0">
              <div className="truncate font-serif text-sm font-bold tracking-wide text-fujing-text">
                {BRAND_CONFIG.nameZh}
              </div>
              <div className="truncate font-inter text-[10px] text-fujing-textMuted">
                {BRAND_CONFIG.nameEn}
              </div>
            </div>
          </Link>

          <nav className="mt-8 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between rounded-2xl px-3.5 py-3 text-sm font-medium transition ${
                    active
                      ? "bg-brand-light text-fujing-btn shadow-sm"
                      : "text-fujing-textSecondary hover:bg-fujing-surfaceSecondary hover:text-fujing-text"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon className="h-5 w-5" strokeWidth={active ? 2.3 : 1.8} />
                    {item.label}
                  </span>
                  {item.badge ? (
                    <span className="rounded-full bg-fujing-btn px-2 py-0.5 text-[11px] font-semibold text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <div className="mt-6 space-y-1 border-t border-fujing-border pt-4">
            <Link
              href="/fortune"
              className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm text-fujing-textSecondary hover:bg-fujing-surfaceSecondary hover:text-fujing-text"
            >
              <Compass className="h-4 w-4 text-brand-dark" />
              每日运势 & 互动
            </Link>
            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm text-fujing-textSecondary hover:bg-fujing-surfaceSecondary hover:text-fujing-text"
            >
              <LayoutDashboard className="h-4 w-4 text-brand-dark" />
              管理后台 Demo
            </Link>
          </div>
        </div>

        <div className="rounded-2xl border border-brand-primary/60 bg-fujing-surfaceSecondary p-3.5 text-xs text-fujing-textSecondary">
          <div className="flex items-center gap-1.5 font-semibold text-fujing-btn">
            <ShieldCheck className="h-4 w-4" />
            {t.common.demoBadge}
          </div>
          <p className="mt-1 text-[11px] leading-relaxed">
            Phase 1 交互演示 · 所有支付、提现与佣金均为模拟体验。
          </p>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={`min-w-0 flex-1 ${hideBottomNav ? "pb-8" : "pb-28 lg:pb-10"}`}>
        <div className="mx-auto w-full max-w-[1200px]">{children}</div>
      </div>

      {/* Mobile Floating Frosted-Glass Capsule Dock */}
      {!hideBottomNav && (
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-40 px-3 pb-3 safe-bottom lg:hidden">
          <nav
            aria-label="主导航"
            className="pointer-events-auto mx-auto grid h-[64px] max-w-md grid-cols-5 items-center rounded-[26px] border border-white/80 bg-white/86 px-1.5 shadow-[0_10px_32px_rgba(7,56,76,0.12)] backdrop-blur-xl"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-[20px] transition-all duration-200 active:scale-95 ${
                    active
                      ? "bg-gradient-to-b from-brand-light to-[#C6F4FA] text-fujing-btn shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]"
                      : "text-fujing-textMuted hover:text-fujing-text"
                  }`}
                >
                  <div className="relative">
                    <Icon
                      className="h-[19px] w-[19px]"
                      strokeWidth={active ? 2.4 : 1.8}
                      fill={active ? "rgba(0, 155, 178, 0.14)" : "none"}
                    />
                    {item.badge ? (
                      <span className="absolute -right-2.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-fujing-danger px-1 text-[10px] font-bold text-white ring-2 ring-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                  <span className={`text-[10px] ${active ? "font-bold" : "font-medium"}`}>
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>
      )}
    </div>
  );
}
