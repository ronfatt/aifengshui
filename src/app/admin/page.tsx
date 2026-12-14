"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  GitBranch,
  LayoutDashboard,
  Package,
  Receipt,
  RefreshCcw,
  Settings,
  ShoppingBag,
  Users,
  Wallet
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { BRAND_CONFIG } from "@/config/brand";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM, formatRMCompact, maskBankAccount } from "@/utils/format";

const ALL_25_MODULES = [
  { id: "dashboard", label: "01. Dashboard", interactive: true },
  { id: "members", label: "02. 会员管理", interactive: true },
  { id: "tiers", label: "03. 会员等级管理" },
  { id: "team", label: "04. 团队架构管理", interactive: true },
  { id: "products", label: "05. 产品管理", interactive: true },
  { id: "inventory", label: "06. 库存管理", interactive: true },
  { id: "orders", label: "07. 订单管理", interactive: true },
  { id: "courses", label: "08. 课程管理", interactive: true },
  { id: "instructors", label: "09. 讲师管理" },
  { id: "bookings", label: "10. 预约管理", interactive: true },
  { id: "commission-plans", label: "11. 佣金制度管理" },
  { id: "commission-settlements", label: "12. 佣金结算管理", interactive: true },
  { id: "wallet-ledger", label: "13. 钱包账目", interactive: true },
  { id: "withdrawals", label: "14. 提现审批", interactive: true },
  { id: "points", label: "15. 积分管理" },
  { id: "coupons", label: "16. 优惠券管理" },
  { id: "promo", label: "17. 推广素材管理" },
  { id: "banners", label: "18. Banner管理" },
  { id: "fortune", label: "19. 命理内容管理" },
  { id: "notifications", label: "20. 通知管理" },
  { id: "finance", label: "21. 财务报表" },
  { id: "roles", label: "22. 管理员权限" },
  { id: "settings", label: "23. 系统设定" },
  { id: "audit", label: "24. 操作日志" },
  { id: "migration", label: "25. 旧数据迁移中心" }
];

const MONTHLY_CHART = [
  { month: "Jul", revenue: 18400 },
  { month: "Aug", revenue: 21200 },
  { month: "Sep", revenue: 24800 },
  { month: "Oct", revenue: 27900 },
  { month: "Nov", revenue: 31500 },
  { month: "Dec", revenue: 36800 }
];

export default function AdminDashboardPage() {
  const products = useDemoStore((s) => s.products);
  const courses = useDemoStore((s) => s.courses);
  const orders = useDemoStore((s) => s.orders);
  const teamMembers = useDemoStore((s) => s.teamMembers);
  const bookings = useDemoStore((s) => s.bookings);
  const commissions = useDemoStore((s) => s.commissions);
  const withdrawals = useDemoStore((s) => s.withdrawals);
  const walletLedger = useDemoStore((s) => s.walletLedger);
  const adminUpdateProduct = useDemoStore((s) => s.adminUpdateProduct);
  const adminUpdateCourse = useDemoStore((s) => s.adminUpdateCourse);
  const adminUpdateWithdrawalStatus = useDemoStore((s) => s.adminUpdateWithdrawalStatus);
  const resetDemoData = useDemoStore((s) => s.resetDemoData);

  const [activeMod, setActiveMod] = useState("dashboard");

  const totalOrderSen = orders.reduce((s, o) => s + o.totalSen, 0);
  const pendingWithdrawals = withdrawals.filter((w) => w.status === "Pending").length;

  return (
    <div className="min-h-screen bg-fujing-bg lg:flex">
      {/* Desktop Sidebar */}
      <aside className="border-b border-fujing-border bg-white lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:overflow-y-auto lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between border-b border-fujing-border p-4">
          <div className="flex items-center gap-2.5">
            <img src="/assets/brand/logo.jpg" alt={BRAND_CONFIG.fullName} className="h-9 w-9 rounded-xl object-cover" />
            <div>
              <div className="font-serif text-sm font-bold text-fujing-text">
                {BRAND_CONFIG.fullName}
              </div>
              <div className="text-[10px] font-semibold text-brand-dark">ADMIN DEMO · PHASE 1</div>
            </div>
          </div>
          <Link
            href="/home"
            className="inline-flex items-center gap-1 rounded-xl bg-brand-light px-2.5 py-1.5 text-[11px] font-semibold text-fujing-btn"
          >
            <ArrowLeft className="h-3 w-3" /> 会员端
          </Link>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-2 lg:block lg:space-y-0.5">
          {ALL_25_MODULES.map((mod) => (
            <button
              key={mod.id}
              type="button"
              onClick={() => setActiveMod(mod.id)}
              className={`flex shrink-0 items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition lg:w-full ${
                activeMod === mod.id
                  ? "bg-brand-light font-semibold text-fujing-btn"
                  : "text-fujing-textSecondary hover:bg-fujing-surfaceSecondary"
              }`}
            >
              <span>{mod.label}</span>
              {mod.interactive && (
                <span className="ml-2 h-1.5 w-1.5 rounded-full bg-brand-dark" />
              )}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 p-5 lg:p-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-2xl font-bold text-fujing-text">
              {ALL_25_MODULES.find((m) => m.id === activeMod)?.label}
            </h1>
            <p className="text-xs text-fujing-textMuted">
              管理后台 Demo：在此修改商品或课程将立即实时同步至会员前端页面
            </p>
          </div>
          <button
            type="button"
            onClick={resetDemoData}
            className="inline-flex items-center gap-1.5 rounded-xl border border-fujing-border bg-white px-3.5 py-2 text-xs font-semibold text-fujing-btn shadow-card"
          >
            <RefreshCcw className="h-3.5 w-3.5" />
            重置 Demo 数据
          </button>
        </header>

        {/* 01. Dashboard */}
        {activeMod === "dashboard" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: "团队示范总会员", val: `${teamMembers.length} 人`, icon: Users },
                { label: "商城累计示范订单额", val: formatRMCompact(totalOrderSen), icon: ShoppingBag },
                { label: "在架商品 / 课程", val: `${products.length} / ${courses.length}`, icon: BookOpen },
                { label: "待审批提现单", val: `${pendingWithdrawals} 笔`, icon: Wallet }
              ].map((kpi) => {
                const Icon = kpi.icon;
                return (
                  <div key={kpi.label} className="fujing-card p-5">
                    <div className="flex items-center justify-between text-xs text-fujing-textMuted">
                      <span>{kpi.label}</span>
                      <Icon className="h-4 w-4 text-brand-dark" />
                    </div>
                    <div className="mt-2 tabular-nums font-inter text-2xl font-bold text-fujing-text">
                      {kpi.val}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="fujing-card p-5">
              <h2 className="font-serif text-base font-semibold text-fujing-text">
                月度示范营收趋势（MYR）
              </h2>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={MONTHLY_CHART}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#D5EDF2" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: "#627D89", fontSize: 12 }} />
                    <YAxis tick={{ fill: "#627D89", fontSize: 12 }} />
                    <Tooltip />
                    <Bar dataKey="revenue" fill="#009BB2" radius={[10, 10, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* 05 & 06. Products & Inventory (Live Sync!) */}
        {(activeMod === "products" || activeMod === "inventory") && (
          <div className="fujing-card overflow-x-auto p-5">
            <p className="mb-4 text-xs text-fujing-btn">
              提示：点击「+RM10」或「补货 +10」后，切换到会员端 `/shop` 即可看到实时更新！
            </p>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-fujing-border text-fujing-textMuted">
                <tr>
                  <th className="pb-3">商品</th>
                  <th className="pb-3">分类</th>
                  <th className="pb-3">零售价</th>
                  <th className="pb-3">VIP 价</th>
                  <th className="pb-3">库存</th>
                  <th className="pb-3">实时同步操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fujing-border/50">
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 font-semibold text-fujing-text">{p.name}</td>
                    <td className="py-3">{p.category}</td>
                    <td className="py-3 tabular-nums font-inter font-bold text-fujing-btn">
                      {formatRMCompact(p.priceSen)}
                    </td>
                    <td className="py-3 tabular-nums font-inter">
                      {formatRMCompact(p.memberPriceSen)}
                    </td>
                    <td className="py-3 tabular-nums font-inter">{p.stock}</td>
                    <td className="py-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          adminUpdateProduct(p.id, {
                            priceSen: p.priceSen + 1000,
                            memberPriceSen: p.memberPriceSen + 1000
                          })
                        }
                        className="rounded-lg bg-brand-light px-2.5 py-1 font-semibold text-fujing-btn"
                      >
                        调价 +RM10
                      </button>
                      <button
                        type="button"
                        onClick={() => adminUpdateProduct(p.id, { stock: p.stock + 10 })}
                        className="rounded-lg border border-fujing-border px-2.5 py-1 font-medium text-fujing-text"
                      >
                        补货 +10
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 08. Courses (Live Sync!) */}
        {activeMod === "courses" && (
          <div className="fujing-card overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-fujing-border text-fujing-textMuted">
                <tr>
                  <th className="pb-3">课程名称</th>
                  <th className="pb-3">形式</th>
                  <th className="pb-3">讲师</th>
                  <th className="pb-3">价格</th>
                  <th className="pb-3">余位</th>
                  <th className="pb-3">实时操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fujing-border/50">
                {courses.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 font-semibold text-fujing-text">{c.title}</td>
                    <td className="py-3">{c.format}</td>
                    <td className="py-3">{c.instructor}</td>
                    <td className="py-3 tabular-nums font-inter font-bold text-fujing-btn">
                      {formatRMCompact(c.priceSen)}
                    </td>
                    <td className="py-3 tabular-nums">{c.seatsLeft}</td>
                    <td className="py-3">
                      <button
                        type="button"
                        onClick={() => adminUpdateCourse(c.id, { seatsLeft: c.seatsLeft + 5 })}
                        className="rounded-lg bg-brand-light px-2.5 py-1 font-semibold text-fujing-btn"
                      >
                        增加 5 个名额
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 14. Withdrawals */}
        {activeMod === "withdrawals" && (
          <div className="space-y-3">
            {withdrawals.map((w) => (
              <div key={w.id} className="fujing-card flex flex-wrap items-center justify-between gap-3 p-4 text-xs">
                <div>
                  <div className="font-inter text-base font-bold text-fujing-text">
                    {formatRM(w.amountSen)} · {w.requestNo}
                  </div>
                  <div className="text-fujing-textSecondary">
                    {w.bankAccount.bankName} ({maskBankAccount(w.bankAccount.accountNumber)}) · 状态：{w.status}
                  </div>
                </div>
                {w.status === "Pending" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => adminUpdateWithdrawalStatus(w.id, "Completed")}
                      className="inline-flex items-center gap-1 rounded-xl bg-fujing-success px-3.5 py-2 font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> 批准并模拟完成
                    </button>
                    <button
                      type="button"
                      onClick={() => adminUpdateWithdrawalStatus(w.id, "Rejected")}
                      className="rounded-xl border border-fujing-danger/40 px-3.5 py-2 font-semibold text-fujing-danger"
                    >
                      驳回并退回余额
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* 02 & 04. Members & Team */}
        {(activeMod === "members" || activeMod === "team") && (
          <div className="fujing-card overflow-x-auto p-5">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs text-fujing-textSecondary">共 {teamMembers.length} 名示范会员</span>
              <Link href="/team/structure" className="inline-flex items-center gap-1 text-xs font-semibold text-fujing-btn">
                <GitBranch className="h-3.5 w-3.5" /> 查看交互团队架构图
              </Link>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="border-b border-fujing-border text-fujing-textMuted">
                <tr>
                  <th className="pb-2">编号</th>
                  <th className="pb-2">姓名</th>
                  <th className="pb-2">等级</th>
                  <th className="pb-2">层级</th>
                  <th className="pb-2">个人销售</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fujing-border/50">
                {teamMembers.slice(0, 15).map((m) => (
                  <tr key={m.id}>
                    <td className="py-2.5 font-inter">{m.memberNo}</td>
                    <td className="py-2.5 font-semibold text-fujing-text">{m.name}</td>
                    <td className="py-2.5">{m.tier}</td>
                    <td className="py-2.5">L{m.depth}</td>
                    <td className="py-2.5 tabular-nums font-inter">{formatRMCompact(m.personalSalesSen)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 07. Orders */}
        {activeMod === "orders" && (
          <div className="fujing-card overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-fujing-border text-fujing-textMuted">
                <tr>
                  <th className="pb-2">订单号</th>
                  <th className="pb-2">状态</th>
                  <th className="pb-2">金额</th>
                  <th className="pb-2">付款方式</th>
                  <th className="pb-2">日期</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fujing-border/50">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="py-2.5 font-inter font-semibold text-fujing-btn">{o.orderNo}</td>
                    <td className="py-2.5">{o.status}</td>
                    <td className="py-2.5 tabular-nums font-inter font-bold">{formatRM(o.totalSen)}</td>
                    <td className="py-2.5">{o.paymentMethod}</td>
                    <td className="py-2.5 text-fujing-textMuted">{o.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 10. Bookings */}
        {activeMod === "bookings" && (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div key={b.id} className="fujing-card flex justify-between p-4 text-xs">
                <div>
                  <div className="font-semibold text-fujing-text">
                    {b.consultantName} · {b.serviceType} ({b.mode})
                  </div>
                  <div className="text-fujing-textMuted">{b.date} {b.timeSlot} · {b.bookingNo}</div>
                </div>
                <span className="h-fit rounded-full bg-brand-light px-2.5 py-0.5 font-semibold text-fujing-btn">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* 12 & 13. Commissions & Wallet Ledger */}
        {(activeMod === "commission-settlements" || activeMod === "wallet-ledger") && (
          <div className="fujing-card overflow-x-auto p-5">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-fujing-border text-fujing-textMuted">
                <tr>
                  <th className="pb-2">编号</th>
                  <th className="pb-2">项目</th>
                  <th className="pb-2">金额</th>
                  <th className="pb-2">状态</th>
                  <th className="pb-2">时间</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-fujing-border/50">
                {(activeMod === "commission-settlements" ? commissions : walletLedger.slice(0, 15)).map((row) => (
                  <tr key={row.id}>
                    <td className="py-2.5 font-inter">{"commissionNo" in row ? row.commissionNo : row.txNo}</td>
                    <td className="py-2.5 font-medium text-fujing-text">{row.title}</td>
                    <td className="py-2.5 tabular-nums font-inter font-bold text-fujing-btn">
                      {formatRM(Math.abs(row.amountSen))}
                    </td>
                    <td className="py-2.5">{row.status}</td>
                    <td className="py-2.5 text-fujing-textMuted">{row.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 11. V2 Commission & Annual 5% Pool Plan */}
        {activeMod === "commission-plans" && (
          <div className="space-y-4">
            <div className="fujing-card space-y-3 p-5 text-xs">
              <h2 className="font-serif text-base font-bold text-fujing-text">
                新版 V2 正式分润与年度 5% 分红池制度（已锁定参数）
              </h2>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl bg-fujing-surfaceSecondary p-3.5">
                  <div className="font-bold text-fujing-text">青玉合伙人（JADE PARTNER）· RM 9,800</div>
                  <div className="mt-1 text-fujing-textSecondary">
                    6 个月滚动累计（自购+直推）达标 · 5% 佣金 · 无平级奖 · 无分红池
                  </div>
                </div>
                <div className="rounded-2xl bg-fujing-surfaceSecondary p-3.5">
                  <div className="font-bold text-fujing-text">金印合伙人（GOLD SEAL）· RM 20,000</div>
                  <div className="mt-1 text-fujing-textSecondary">
                    整套重买（不补差价）· 10% 佣金 + 1% 平级奖（剩 1% 上移）· 自然年业绩 ≥ RM 60,000 进 5% 分红池
                  </div>
                </div>
                <div className="rounded-2xl border border-fujing-gold/50 bg-fujing-goldLight/60 p-3.5">
                  <div className="font-bold text-fujing-text">易玺尊享总代（IMPERIAL SEAL）· RM 50,000</div>
                  <div className="mt-1 text-fujing-textSecondary">
                    整套重买（不补差价）· 20% 佣金 + 2% 平级池（含上移承接）· 自然年业绩 ≥ RM 60,000 进 5% 分红池
                  </div>
                </div>
              </div>
              <div className="rounded-2xl border border-brand-primary/50 bg-brand-light/40 p-3.5 text-fujing-text">
                <strong>年度 5% 公司净营收分红池（自然年 1月1日–12月31日）：</strong>
                首购配套不计入 RM 60,000；入池后 <strong>4% 按个人贡献占比分配</strong>，<strong>1% 由所有入池者平分</strong>。单笔订单总拨比严格封顶 <strong>22%</strong>（20% 直推级差 + 2% 平级池），设 14 天冷静期。
              </div>
            </div>
          </div>
        )}

        {/* Remaining Reserved Phase 2-5 Admin Modules */}
        {![
          "dashboard",
          "products",
          "inventory",
          "courses",
          "withdrawals",
          "members",
          "team",
          "orders",
          "bookings",
          "commission-plans",
          "commission-settlements",
          "wallet-ledger"
        ].includes(activeMod) && (
          <div className="fujing-card p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-fujing-btn">
              <Settings className="h-6 w-6" />
            </div>
            <h2 className="mt-3 font-serif text-lg font-bold text-fujing-text">
              {ALL_25_MODULES.find((m) => m.id === activeMod)?.label}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-fujing-textSecondary">
              该后台管理模块已在架构与数据库规划中预留完整接口（详见 docs/DATABASE_SCHEMA.md 与 docs/BUSINESS_RULES_PENDING.md），将在 Phase 2–5 接入正式 Supabase 数据库与已确认商业规则后启用。
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
