"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  ChevronRight,
  Globe,
  Home,
  Landmark,
  Lock,
  MapPin,
  RefreshCcw,
  Shield,
  Sparkles,
  User
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import type { DemoIdentityPreset } from "@/types/domain";

const ROLE_SWITCH_OPTIONS: Array<{ id: DemoIdentityPreset; label: string; route: string }> = [
  { id: "customer", label: "01. 普通会员", route: "/home" },
  { id: "vip", label: "02. VIP会员", route: "/home" },
  { id: "promoter", label: "03. 推广会员", route: "/team" },
  { id: "leader", label: "04. 团队领导", route: "/team/structure" },
  { id: "admin", label: "05. 管理员 Demo", route: "/admin" }
];

export default function SettingsPage() {
  const router = useRouter();
  const locale = useDemoStore((s) => s.preferences.locale);
  const demoIdentity = useDemoStore((s) => s.demoIdentity);
  const switchDemoIdentity = useDemoStore((s) => s.switchDemoIdentity);
  const resetDemoData = useDemoStore((s) => s.resetDemoData);

  const items = [
    { label: "个人资料", href: "/settings/profile", icon: User },
    { label: "账户安全", href: "/settings/security", icon: Lock },
    {
      label: "语言切换",
      href: "/settings/language",
      icon: Globe,
      extra: BRAND_CONFIG.supportedLocales.find((l) => l.code === locale)?.label
    },
    { label: "通知设定", href: "/settings/notifications", icon: Bell },
    { label: "隐私与协议", href: "/settings/privacy", icon: Shield },
    { label: "收货地址", href: "/settings/addresses", icon: MapPin },
    { label: "银行资料", href: "/settings/bank", icon: Landmark }
  ];

  return (
    <MemberShell>
      <SubPageHeader title="系统设置" backHref="/profile" />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {/* Demo Mode Control Panel */}
        <section className="rounded-[24px] border border-brand-primary/60 bg-gradient-to-br from-[#E4FAFD] to-white p-4 shadow-card">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-serif text-base font-bold text-fujing-text">
              <Sparkles className="h-4 w-4 text-fujing-gold" />
              切换体验身份（Demo 模式）
            </div>
            <Link
              href="/demo"
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-fujing-btn shadow-sm"
            >
              <Home className="h-3 w-3" />
              返回 Demo 首页
            </Link>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {ROLE_SWITCH_OPTIONS.map((opt) => {
              const active = demoIdentity === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    switchDemoIdentity(opt.id);
                    if (opt.id === "admin") router.push(opt.route);
                  }}
                  className={`rounded-xl px-3 py-2 text-xs font-semibold transition ${
                    active
                      ? "fujing-btn-gradient text-white shadow-sm"
                      : "border border-fujing-border bg-white text-fujing-textSecondary hover:border-brand-dark/50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap gap-2 border-t border-fujing-border/60 pt-3">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-fujing-border bg-white text-xs font-semibold text-fujing-btn"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              重置体验资料
            </button>
            <Link
              href="/demo"
              className="fujing-btn-gradient inline-flex flex-1 min-h-[42px] items-center justify-center gap-1.5 rounded-xl text-xs font-semibold text-white"
            >
              <Home className="h-3.5 w-3.5" />
              返回 Demo 首页
            </Link>
          </div>
        </section>

        {/* Standard Settings List */}
        <div className="fujing-card divide-y divide-fujing-border/60 overflow-hidden">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex min-h-[52px] items-center justify-between px-4 py-3 text-sm text-fujing-text hover:bg-fujing-surfaceSecondary/60"
              >
                <span className="flex items-center gap-3 font-medium">
                  <Icon className="h-4 w-4 text-brand-dark" />
                  {item.label}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-fujing-textMuted">
                  {item.extra}
                  <ChevronRight className="h-4 w-4" />
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </MemberShell>
  );
}
