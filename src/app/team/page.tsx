"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  ChevronRight,
  GitBranch,
  Receipt,
  Share2,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { MemberShell } from "@/components/layout/MemberShell";
import { AnimatedAmount } from "@/components/shared/AnimatedAmount";
import { PillSelect } from "@/components/shared/PillSelect";
import { V2PoolAndPlanCard } from "@/components/shared/V2PlanSummaryCard";
import { getTeamStats } from "@/services/referral";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM, formatRMCompact } from "@/utils/format";

type RangeKey = "7d" | "month" | "last_month" | "year";

const CHART_SERIES: Record<RangeKey, Array<{ label: string; sales: number }>> = {
  "7d": [
    { label: "12/08", sales: 920 },
    { label: "12/09", sales: 1280 },
    { label: "12/10", sales: 1140 },
    { label: "12/11", sales: 1580 },
    { label: "12/12", sales: 1320 },
    { label: "12/13", sales: 1860 },
    { label: "12/14", sales: 1620 }
  ],
  month: [
    { label: "第1周", sales: 1920 },
    { label: "第2周", sales: 2480 },
    { label: "第3周", sales: 2150 },
    { label: "第4周", sales: 2130 }
  ],
  last_month: [
    { label: "第1周", sales: 1640 },
    { label: "第2周", sales: 1980 },
    { label: "第3周", sales: 2050 },
    { label: "第4周", sales: 1820 }
  ],
  year: [
    { label: "Q1", sales: 14200 },
    { label: "Q2", sales: 18900 },
    { label: "Q3", sales: 22400 },
    { label: "Q4", sales: 26800 }
  ]
};

export default function TeamPage() {
  const member = useDemoStore((s) => s.member);
  const hideAmounts = useDemoStore((s) => s.preferences.hideAmounts);
  const availableBalanceSen = useDemoStore((s) => s.availableBalanceSen);
  const pendingCommissionSen = useDemoStore((s) => s.pendingCommissionSen);
  const teamMembers = useDemoStore((s) => s.teamMembers);
  const commissions = useDemoStore((s) => s.commissions);
  const switchDemoIdentity = useDemoStore((s) => s.switchDemoIdentity);

  const [period, setPeriod] = useState<"month" | "last_month" | "year">("month");
  const [chartRange, setChartRange] = useState<RangeKey>("month");

  const stats = useMemo(() => getTeamStats(teamMembers), [teamMembers]);
  const rootNode = teamMembers.find((m) => m.id === "tm-root");
  const thisMonthCommSen = commissions
    .filter((c) => c.month === "2026-12" && c.status !== "REVERSED")
    .reduce((sum, c) => sum + c.amountSen, 0);

  if (!member.promoterActive) {
    return (
      <MemberShell>
        <div className="space-y-5 px-4 pt-4 safe-top lg:px-8 lg:pt-6">
          <h1 className="font-serif text-2xl font-bold text-fujing-text">我的团队</h1>
          <div className="fujing-primary-gradient relative overflow-hidden rounded-[24px] border border-brand-primary p-6 shadow-hero">
            <img
              src="/assets/landscape/hero-ink-cyan.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
            />
            <div className="relative z-10 max-w-md space-y-3">
              <span className="inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-fujing-btn">
                <Sparkles className="h-3.5 w-3.5 text-fujing-gold" />
                推广大使权益
              </span>
              <h2 className="font-serif text-2xl font-bold text-fujing-text">
                开启福境分享推广权限
              </h2>
              <p className="text-sm leading-relaxed text-fujing-textSecondary">
                您当前为普通消费/VIP 身份，尚未开通推广与团队组织视图。申请开通后即可查看专属推荐关系树、推广海报与业绩报表（正式制度以公司公布为准）。
              </p>
              <button
                type="button"
                onClick={() => switchDemoIdentity("promoter")}
                className="fujing-btn-gradient inline-flex min-h-[44px] items-center gap-2 rounded-2xl px-6 text-sm font-semibold text-white shadow-sm"
              >
                <ShieldCheck className="h-4 w-4" />
                体验推广会员视图 (Demo)
              </button>
            </div>
          </div>
        </div>
      </MemberShell>
    );
  }

  return (
    <MemberShell>
      <div className="space-y-5 px-4 pt-4 safe-top lg:px-8 lg:pt-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-fujing-text">我的团队</h1>
          <PillSelect
            ariaLabel="统计周期"
            value={period}
            onChange={(v) => setPeriod(v as "month" | "last_month" | "year")}
            options={[
              { value: "month", label: "本月" },
              { value: "last_month", label: "上个月" },
              { value: "year", label: "本年度" }
            ]}
          />
        </header>

        {/* Light Cyan Landscape Commission Card */}
        <section className="fujing-primary-gradient relative overflow-hidden rounded-[24px] border border-brand-primary p-5 shadow-hero">
          <img
            src="/assets/landscape/hero-ink-cyan.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40"
          />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-fujing-textSecondary">可提现佣金</div>
              <div className="mt-1 text-3xl font-bold text-fujing-text sm:text-4xl">
                <AnimatedAmount sen={availableBalanceSen} hidden={hideAmounts} />
              </div>
              <div className="mt-2.5 inline-flex items-center gap-2 rounded-full bg-white/75 px-3 py-1 text-xs text-fujing-textSecondary backdrop-blur-sm">
                <span>待结算</span>
                <strong className="tabular-nums font-inter text-fujing-text">
                  {formatRM(pendingCommissionSen, hideAmounts)}
                </strong>
              </div>
            </div>
            <Link
              href="/wallet/withdraw"
              className="fujing-btn-gradient inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full px-6 text-sm font-semibold text-white shadow-sm transition active:scale-95"
            >
              提现
            </Link>
          </div>
        </section>

        {/* Row 2: Team Count + Team Sales */}
        <section className="grid grid-cols-2 gap-3">
          <Link href="/team/structure" className="fujing-card p-4 transition hover:border-brand-dark/40">
            <div className="flex items-center justify-between text-xs text-fujing-textMuted">
              <span>团队人数</span>
              <Users className="h-4 w-4 text-brand-dark" />
            </div>
            <div className="mt-2 tabular-nums font-inter text-2xl font-bold text-fujing-text">
              {stats.totalMembers}
            </div>
            <div className="mt-1 text-[11px] text-fujing-textSecondary">
              直属 {stats.directMembers} · 间接 {stats.indirectMembers}
            </div>
          </Link>

          <div className="fujing-card p-4">
            <div className="flex items-center justify-between text-xs text-fujing-textMuted">
              <span>团队销售额</span>
              <TrendingUp className="h-4 w-4 text-brand-dark" />
            </div>
            <div className="mt-2 tabular-nums font-inter text-2xl font-bold text-fujing-text">
              {formatRMCompact(stats.teamSalesSen, hideAmounts)}
            </div>
            <div className="mt-1 text-[11px] text-fujing-success">较上月 +14.2%</div>
          </div>
        </section>

        {/* Row 3: 4 Compact Metrics */}
        <section className="fujing-card grid grid-cols-2 gap-3 p-4 sm:grid-cols-4">
          <div>
            <div className="text-[11px] text-fujing-textMuted">个人销售额</div>
            <div className="mt-1 tabular-nums font-inter text-base font-bold text-fujing-text">
              {formatRMCompact(rootNode?.personalSalesSen || 168000, hideAmounts)}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-fujing-textMuted">直属成员</div>
            <div className="mt-1 tabular-nums font-inter text-base font-bold text-fujing-text">
              {stats.directMembers} 人
            </div>
          </div>
          <div>
            <div className="text-[11px] text-fujing-textMuted">本月新增</div>
            <div className="mt-1 tabular-nums font-inter text-base font-bold text-fujing-success">
              +5 人
            </div>
          </div>
          <div>
            <div className="text-[11px] text-fujing-textMuted">本月佣金</div>
            <div className="mt-1 tabular-nums font-inter text-base font-bold text-fujing-btn">
              {formatRM(thisMonthCommSen, hideAmounts)}
            </div>
          </div>
        </section>

        {/* V2 Annual 5% Revenue Pool & Differential + Peer Roll-Up Summary */}
        <V2PoolAndPlanCard />

        {/* Sales Trend Area Chart */}
        <section className="fujing-card p-4 sm:p-5">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-serif text-base font-bold text-fujing-text">销售趋势</h2>
            <div className="grid grid-cols-4 gap-1 rounded-full bg-fujing-surfaceSecondary p-1">
              {(
                [
                  ["7d", "近7天"],
                  ["month", "本月"],
                  ["last_month", "上月"],
                  ["year", "本年"]
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setChartRange(key)}
                  className={`rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition ${
                    chartRange === key
                      ? "bg-white text-fujing-btn shadow-sm"
                      : "text-fujing-textMuted"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CHART_SERIES[chartRange]} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="fujingArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#58D2E8" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#DDF9FC" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#D5EDF2" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: "#627D89", fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: "#627D89", fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 14,
                    border: "1px solid #D5EDF2",
                    fontSize: 12
                  }}
                  formatter={(value: number) => [`RM ${value.toLocaleString()}`, "团队销售"]}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#006D82"
                  strokeWidth={2.5}
                  fill="url(#fujingArea)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Quick Actions */}
        <section className="grid grid-cols-4 gap-2.5">
          {[
            { label: "团队架构", href: "/team/structure", icon: GitBranch },
            { label: "佣金明细", href: "/commissions", icon: Receipt },
            { label: "推广中心", href: "/promotion", icon: Share2 },
            { label: "我的钱包", href: "/wallet", icon: BarChart3 }
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className="fujing-card flex min-h-[78px] flex-col items-center justify-center gap-2 p-2 text-center transition hover:border-brand-dark/40 active:scale-95"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-fujing-btn">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-fujing-text">{item.label}</span>
              </Link>
            );
          })}
        </section>

        {/* Latest Commission */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-fujing-text">最新佣金</h2>
            <Link
              href="/commissions"
              className="inline-flex items-center gap-0.5 text-xs font-medium text-fujing-btn"
            >
              全部明细
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="space-y-2.5">
            {commissions.slice(0, 3).map((item) => (
              <Link
                key={item.id}
                href={`/commissions/${item.id}`}
                className="fujing-card flex items-center justify-between gap-3 p-3.5 transition hover:border-brand-dark/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover bg-fujing-surfaceSecondary"
                  />
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-fujing-text">
                      {item.title}
                    </div>
                    <div className="mt-0.5 text-xs text-fujing-textMuted">
                      {item.orderNo} · {item.status === "SETTLED" ? "已结算" : "待结算"}
                    </div>
                  </div>
                </div>
                <div className="shrink-0 text-right">
                  <div className="tabular-nums font-inter text-base font-bold text-fujing-success">
                    +{formatRM(item.amountSen, hideAmounts)}
                  </div>
                  <div className="text-[11px] text-fujing-textMuted">{item.createdAt.slice(5, 10)}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MemberShell>
  );
}
