"use client";

import Link from "next/link";
import {
  BookOpen,
  CalendarClock,
  ChevronRight,
  CreditCard,
  Crown,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  QrCode,
  RefreshCcw,
  RotateCcw,
  Settings,
  Share2,
  Truck,
  UserCheck,
  Wallet
} from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { getBrowserSupabaseClient } from "@/lib/supabase/client";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM } from "@/utils/format";

export default function ProfilePage() {
  const member = useDemoStore((s) => s.member);
  const demoIdentity = useDemoStore((s) => s.demoIdentity);
  const availableBalanceSen = useDemoStore((s) => s.availableBalanceSen);
  const favoriteCount = useDemoStore((s) => s.favoriteProductIds.length);
  const hideAmounts = useDemoStore((s) => s.preferences.hideAmounts);
  const toggleHideAmounts = useDemoStore((s) => s.toggleHideAmounts);
  const switchDemoIdentity = useDemoStore((s) => s.switchDemoIdentity);
  const resetDemoData = useDemoStore((s) => s.resetDemoData);
  const logoutDemo = useDemoStore((s) => s.logoutDemo);

  const orderShortcuts = [
    { label: "待付款", status: "Pending Payment", icon: CreditCard },
    { label: "待发货", status: "Processing", icon: Package },
    { label: "待收货", status: "Shipped", icon: Truck },
    { label: "已完成", status: "Completed", icon: UserCheck },
    { label: "退款售后", status: "Refunded", icon: RotateCcw }
  ];

  const menuItems = [
    {
      label: "我的钱包",
      href: "/wallet",
      icon: Wallet,
      extra: formatRM(availableBalanceSen, hideAmounts)
    },
    { label: "我的课程", href: "/my-courses", icon: BookOpen },
    { label: "预约记录", href: "/my-bookings", icon: CalendarClock },
    { label: "推广中心", href: "/promotion", icon: Share2 },
    { label: "收货地址", href: "/settings/addresses", icon: MapPin },
    { label: "个人资料", href: "/settings/profile", icon: UserCheck },
    { label: "管理后台 Demo", href: "/admin", icon: LayoutDashboard },
    { label: "系统设置", href: "/settings", icon: Settings },
    { label: "帮助中心", href: "/settings/privacy", icon: HelpCircle }
  ];

  return (
    <MemberShell>
      <div className="space-y-5 px-4 pt-5 safe-top lg:px-8 lg:pt-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-fujing-text">我的</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleHideAmounts}
              aria-label="隐藏或显示金额"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-fujing-border bg-white text-fujing-text shadow-card"
            >
              {hideAmounts ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
            <Link
              href="/settings"
              aria-label="系统设置"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-fujing-border bg-white text-fujing-text shadow-card"
            >
              <Settings className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* VIP Member Card */}
        <section className="fujing-primary-gradient relative overflow-hidden rounded-[24px] border border-brand-primary p-5 shadow-hero">
          <img
            src="/assets/landscape/hero-ink-cyan.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative z-10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-white bg-fujing-btn font-inter text-lg font-bold text-white shadow-sm">
                {member.avatarInitials}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xl font-bold text-fujing-text">
                    {member.displayName}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-fujing-goldLight px-2.5 py-0.5 text-[11px] font-semibold text-fujing-warning">
                    <Crown className="h-3 w-3 text-fujing-gold" />
                    {member.membershipTier}
                  </span>
                  {member.promoterActive && (
                    <span className="rounded-full bg-white/85 px-2 py-0.5 text-[10px] font-semibold text-fujing-btn">
                      推广大使
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-inter text-xs text-fujing-textSecondary">
                  ID {member.memberNo} · 邀请码 {member.referralCode}
                </p>
              </div>
            </div>

            <Link
              href="/promotion"
              aria-label="我的会员二维码"
              className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/85 text-fujing-text shadow-sm"
            >
              <QrCode className="h-5 w-5" />
            </Link>
          </div>

          {/* 3 Stats: 福气值 / 优惠券 / 收藏 */}
          <div className="relative z-10 mt-5 grid grid-cols-3 divide-x divide-fujing-text/10 rounded-2xl bg-white/80 py-3 text-center backdrop-blur-sm">
            <Link href="/check-in">
              <div className="tabular-nums font-inter text-lg font-bold text-fujing-text">
                {member.points.toLocaleString()}
              </div>
              <div className="text-[11px] text-fujing-textSecondary">福气值</div>
            </Link>
            <Link href="/cart">
              <div className="tabular-nums font-inter text-lg font-bold text-fujing-text">
                {member.couponsCount}
              </div>
              <div className="text-[11px] text-fujing-textSecondary">优惠券</div>
            </Link>
            <Link href="/shop">
              <div className="tabular-nums font-inter text-lg font-bold text-fujing-text">
                {favoriteCount}
              </div>
              <div className="text-[11px] text-fujing-textSecondary">收藏</div>
            </Link>
          </div>
        </section>

        {/* Demo Identity Switcher Bar */}
        <section className="fujing-card p-3.5">
          <div className="flex items-center justify-between text-xs font-semibold text-fujing-text">
            <span>Demo 身份快速切换</span>
            <div className="flex items-center gap-3">
              <Link href="/demo" className="text-[11px] font-semibold text-fujing-btn hover:underline">
                Demo 首页
              </Link>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1 text-[11px] font-medium text-fujing-btn hover:underline"
              >
                <RefreshCcw className="h-3 w-3" />
                重置 Demo 数据
              </button>
            </div>
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            {(
              [
                ["customer", "普通会员"],
                ["vip", "VIP 会员"],
                ["promoter", "推广会员"]
              ] as const
            ).map(([preset, label]) => (
              <button
                key={preset}
                type="button"
                onClick={() => switchDemoIdentity(preset)}
                className={`rounded-xl py-2 text-xs font-semibold transition ${
                  demoIdentity === preset
                    ? "fujing-btn-gradient text-white shadow-sm"
                    : "bg-fujing-surfaceSecondary text-fujing-textSecondary"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* My Orders */}
        <section className="fujing-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-semibold text-fujing-text">我的订单</h2>
            <Link href="/orders" className="inline-flex items-center text-xs text-fujing-btn">
              全部订单 <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-5 gap-1 text-center">
            {orderShortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={`/orders?status=${encodeURIComponent(item.status)}`}
                  className="flex flex-col items-center gap-1.5 rounded-xl py-1.5 transition hover:bg-fujing-surfaceSecondary"
                >
                  <Icon className="h-5 w-5 text-fujing-btn" />
                  <span className="text-[11px] font-medium text-fujing-textSecondary">
                    {item.label}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Menu List */}
        <section className="fujing-card divide-y divide-fujing-border/60 overflow-hidden">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="flex min-h-[52px] items-center justify-between px-4 py-3 transition hover:bg-fujing-surfaceSecondary/60"
              >
                <span className="flex items-center gap-3 text-sm font-medium text-fujing-text">
                  <Icon className="h-4.5 w-4.5 text-brand-dark" />
                  {item.label}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-fujing-textSecondary">
                  {item.extra && (
                    <span className="tabular-nums font-inter font-semibold text-fujing-btn">
                      {item.extra}
                    </span>
                  )}
                  <ChevronRight className="h-4 w-4 text-fujing-textMuted" />
                </span>
              </Link>
            );
          })}

          <Link
            href="/login"
            onClick={() => {
              getBrowserSupabaseClient()?.auth.signOut().catch(() => {});
              logoutDemo();
            }}
            className="flex min-h-[52px] items-center justify-between px-4 py-3 text-sm font-medium text-fujing-danger hover:bg-fujing-danger/5"
          >
            <span className="flex items-center gap-3">
              <LogOut className="h-4.5 w-4.5" />
              退出登录
            </span>
            <ChevronRight className="h-4 w-4" />
          </Link>
        </section>
      </div>
    </MemberShell>
  );
}
