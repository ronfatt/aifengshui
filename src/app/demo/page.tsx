"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Check,
  Copy,
  Crown,
  GitBranch,
  LayoutDashboard,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { useDemoStore } from "@/store/useDemoStore";
import type { DemoIdentityPreset } from "@/types/domain";

type RoleCard = {
  no: string;
  role: DemoIdentityPreset;
  title: string;
  badge: string;
  description: string;
  highlights: string[];
  targetRoute: string;
  shareable: boolean;
  icon: typeof Crown;
  accent: string;
};

const DEMO_ROLES: RoleCard[] = [
  {
    no: "01",
    role: "customer",
    title: "普通会员",
    badge: "FREE MEMBER",
    description: "体验购物、课程、每日运势及预约。",
    highlights: ["每日运势 & 盲盒福签", "商城下单模拟", "命理师预约"],
    targetRoute: "/home",
    shareable: true,
    icon: ShoppingBag,
    accent: "from-[#E6FBFE] to-white border-brand-primary/60"
  },
  {
    no: "02",
    role: "vip",
    title: "VIP会员",
    badge: "VIP MEMBER",
    description: "体验会员权益、会员优惠及专属内容。",
    highlights: ["VIP 会员专属价", "电子会员卡 & 优惠券", "精品课程学习"],
    targetRoute: "/home",
    shareable: true,
    icon: Crown,
    accent: "from-[#FFF8E8] to-white border-fujing-gold/50"
  },
  {
    no: "03",
    role: "promoter",
    title: "推广会员",
    badge: "PROMOTER",
    description: "体验团队架构、销售业绩、佣金及推广中心。",
    highlights: ["专属二维码海报", "示范佣金明细", "钱包模拟提现"],
    targetRoute: "/team",
    shareable: true,
    icon: Users,
    accent: "from-[#DDF9FC] to-white border-brand-dark/45"
  },
  {
    no: "04",
    role: "leader",
    title: "团队领导",
    badge: "TEAM LEADER",
    description: "体验团队管理、团队销售统计及业绩分析。",
    highlights: ["36 人可展开架构图", "销售趋势图表", "多层级成员检索"],
    targetRoute: "/team/structure",
    shareable: true,
    icon: GitBranch,
    accent: "from-[#E0F7F4] to-white border-fujing-success/40"
  },
  {
    no: "05",
    role: "admin",
    title: "管理员",
    badge: "DEMO SANDBOX",
    description: "体验后台管理及订单管理（独立模拟环境，无正式后台权限）。",
    highlights: ["商品/课程实时联动", "模拟订单与提现审批", "25 大后台模块框架"],
    targetRoute: "/admin",
    shareable: false,
    icon: LayoutDashboard,
    accent: "from-[#EEF6F9] to-white border-fujing-text/20"
  }
];

function DemoPortalInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const switchDemoIdentity = useDemoStore((s) => s.switchDemoIdentity);
  const resetDemoData = useDemoStore((s) => s.resetDemoData);
  const showToast = useDemoStore((s) => s.showToast);

  const [copiedRole, setCopiedRole] = useState<string | null>(null);
  const queryRole = searchParams.get("role") as DemoIdentityPreset | null;

  useEffect(() => {
    if (process.env.NEXT_PUBLIC_APP_MODE === "production") {
      router.replace("/home");
      return;
    }
    if (queryRole && ["customer", "vip", "promoter", "leader"].includes(queryRole)) {
      const matched = DEMO_ROLES.find((r) => r.role === queryRole);
      if (matched) {
        switchDemoIdentity(matched.role);
      }
    }
  }, [queryRole, router, switchDemoIdentity]);

  const handleEnterRole = (item: RoleCard) => {
    switchDemoIdentity(item.role);
    router.push(item.targetRoute);
  };

  const handleCopyRoleLink = async (e: React.MouseEvent, role: DemoIdentityPreset) => {
    e.stopPropagation();
    const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:5002";
    const url = `${origin}/demo?role=${role}`;
    await navigator.clipboard.writeText(url).catch(() => {});
    setCopiedRole(role);
    showToast(`已复制分享链接：/demo?role=${role}`);
    setTimeout(() => setCopiedRole(null), 2000);
  };

  return (
    <div className="min-h-screen pb-14">
      {/* Top Light Cyan Ink Landscape Hero */}
      <section className="relative overflow-hidden border-b border-brand-primary/50">
        <img
          src="/assets/landscape/hero-ink-cyan.svg"
          alt="福境浅青水墨山水背景"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="animate-cloud-drift pointer-events-none absolute -top-4 left-12 h-20 w-44 rounded-full bg-white/50 blur-xl" />

        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center justify-between gap-5 px-5 py-9 sm:flex-row sm:py-12">
          <div className="space-y-2.5 text-center sm:text-left">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/90 bg-white/88 px-3.5 py-1 text-xs font-semibold text-fujing-btn shadow-sm backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-fujing-gold" />
              {BRAND_CONFIG.fullName} · 独立交互体验模式
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-wide text-fujing-text sm:text-4xl">
              {BRAND_CONFIG.nameZh}
            </h1>
            <p className="font-inter text-xs font-medium tracking-wide text-brand-dark">
              {BRAND_CONFIG.nameEn}
            </p>
            <p className="text-base font-medium text-fujing-textSecondary sm:text-lg">
              体验不同的会员身份
            </p>
            <p className="max-w-md text-xs leading-relaxed text-fujing-textMuted">
              无需输入真实账号密码，点击下方任意角色即刻进入对应视角。每位访问者的模拟数据均独立保存于本地浏览器，不影响任何正式数据库。
            </p>
          </div>

          <div className="animate-float-gentle relative shrink-0">
            <div className="h-32 w-32 overflow-hidden rounded-full border-4 border-white/90 bg-brand-light shadow-hero sm:h-40 sm:w-40">
              <img
                src="/assets/mascots/fortune-god-3d.jpg"
                alt="福境 3D 财神爷"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Role Cards Grid */}
      <main className="mx-auto max-w-4xl space-y-5 px-4 pt-6">
        {queryRole && ["customer", "vip", "promoter", "leader"].includes(queryRole) && (
          <div className="flex items-center justify-between rounded-2xl border border-brand-dark/35 bg-brand-light/70 px-4 py-3 text-xs text-fujing-btn">
            <span>
              已通过分享链接自动预选角色：<strong>{DEMO_ROLES.find((r) => r.role === queryRole)?.title}</strong>
            </span>
            <button
              type="button"
              onClick={() => {
                const matched = DEMO_ROLES.find((r) => r.role === queryRole);
                if (matched) router.push(matched.targetRoute);
              }}
              className="fujing-btn-gradient rounded-full px-3.5 py-1.5 font-semibold text-white"
            >
              立即进入
            </button>
          </div>
        )}

        <div className="grid gap-3.5 sm:grid-cols-2">
          {DEMO_ROLES.map((item) => {
            const Icon = item.icon;
            const isHighlighted = queryRole === item.role;
            return (
              <div
                key={item.role}
                onClick={() => handleEnterRole(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") handleEnterRole(item);
                }}
                className={`group relative flex cursor-pointer flex-col justify-between rounded-[24px] border bg-gradient-to-br p-5 shadow-card transition hover:-translate-y-0.5 hover:shadow-hero active:scale-[0.99] ${
                  item.accent
                } ${isHighlighted ? "ring-2 ring-fujing-btn" : ""} ${
                  item.role === "admin" ? "sm:col-span-2" : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="font-inter text-xs font-bold text-brand-dark">
                        {item.no}.
                      </span>
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-fujing-btn shadow-sm">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h2 className="font-serif text-lg font-bold text-fujing-text">
                          {item.title}
                        </h2>
                        <span className="font-inter text-[10px] font-semibold tracking-wider text-fujing-textMuted">
                          {item.badge}
                        </span>
                      </div>
                    </div>

                    {item.shareable && (
                      <button
                        type="button"
                        onClick={(e) => handleCopyRoleLink(e, item.role)}
                        aria-label={`复制 ${item.title} 体验链接`}
                        className="inline-flex items-center gap-1 rounded-full border border-fujing-border bg-white/90 px-2.5 py-1 text-[11px] font-medium text-fujing-textSecondary hover:border-brand-dark hover:text-fujing-btn"
                      >
                        {copiedRole === item.role ? (
                          <>
                            <Check className="h-3 w-3 text-fujing-success" /> 已复制
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" /> 分享链接
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-fujing-textSecondary">
                    {item.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {item.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-fujing-border/80 bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-fujing-textSecondary"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-fujing-border/60 pt-3">
                  <span className="font-inter text-[11px] text-fujing-textMuted">
                    {item.shareable ? `/demo?role=${item.role}` : "独立模拟沙箱 · 无正式权限"}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-fujing-btn transition group-hover:translate-x-0.5">
                    一键进入体验
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Isolation Notice + Reset */}
        <section className="fujing-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
          <div className="flex items-start gap-2.5 text-fujing-textSecondary">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-fujing-btn" />
            <span>
              <strong>安全隔离说明：</strong>
              当前处于本地预览与独立 Demo 环境（已配置 noindex），不同访问者数据完全隔离，不涉及真实资金与正式数据库。
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1 rounded-xl border border-fujing-border bg-fujing-surfaceSecondary px-3 py-2 font-semibold text-fujing-btn"
            >
              <RefreshCcw className="h-3.5 w-3.5" />
              重置体验资料
            </button>
            <Link
              href="/home"
              className="fujing-btn-gradient rounded-xl px-4 py-2 font-semibold text-white"
            >
              直接进入首页
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}

export default function DemoPortalPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-sm text-fujing-textMuted">正在加载福境体验入口...</div>}>
      <DemoPortalInner />
    </Suspense>
  );
}
