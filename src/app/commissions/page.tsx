"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { AnimatedAmount } from "@/components/shared/AnimatedAmount";
import { PavilionLandscapeOverlay } from "@/components/shared/OrientalMotifs";
import { PillSelect } from "@/components/shared/PillSelect";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { demoCommissionService } from "@/services/commission";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM } from "@/utils/format";

const STATUS_TABS = [
  { id: "ALL", label: "全部" },
  { id: "SETTLED", label: "已结算" },
  { id: "PENDING", label: "待结算" },
  { id: "REVERSED", label: "已撤销" }
] as const;

export default function CommissionsPage() {
  const commissions = useDemoStore((s) => s.commissions);
  const hideAmounts = useDemoStore((s) => s.preferences.hideAmounts);

  const [month, setMonth] = useState("2026-12");
  const [statusTab, setStatusTab] = useState<string>("ALL");

  const monthList = useMemo(
    () => demoCommissionService.listByMonth(commissions, month),
    [commissions, month]
  );

  const summary = useMemo(() => demoCommissionService.summarize(monthList), [monthList]);

  const displayed = useMemo(() => {
    if (statusTab === "ALL") return monthList;
    return monthList.filter((c) => c.status === statusTab);
  }, [monthList, statusTab]);

  return (
    <MemberShell>
      <SubPageHeader
        title="佣金明细"
        backHref="/team"
        rightSlot={
          <PillSelect
            ariaLabel="选择月份"
            value={month}
            onChange={setMonth}
            options={[
              { value: "2026-12", label: "2026-12" },
              { value: "2026-11", label: "2026-11" },
              { value: "2026-10", label: "2026-10" },
              { value: "ALL", label: "全部月份" }
            ]}
          />
        }
      />

      <div className="space-y-4 px-4 pt-4 lg:px-8">
        {/* Top Summary Card with Pavilion Line-Art */}
        <section className="fujing-primary-gradient relative overflow-hidden rounded-[24px] border border-white/80 p-5 shadow-hero">
          <PavilionLandscapeOverlay />
          <div className="relative z-10">
            <div className="text-xs text-fujing-textSecondary">
              {month === "ALL" ? "累计示范佣金" : `${month} 本月佣金`}
            </div>
            <div className="mt-1 text-3xl font-bold text-fujing-text">
              <AnimatedAmount sen={summary.totalSen} hidden={hideAmounts} />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-white/80 p-3 text-xs backdrop-blur-sm">
              <div>
                <span className="text-fujing-textMuted">已结算</span>
                <div className="mt-0.5 tabular-nums font-inter text-base font-bold text-fujing-success">
                  {formatRM(summary.settledSen, hideAmounts)}
                </div>
              </div>
              <div>
                <span className="text-fujing-textMuted">待结算</span>
                <div className="mt-0.5 tabular-nums font-inter text-base font-bold text-fujing-warning">
                  {formatRM(summary.pendingSen, hideAmounts)}
                </div>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-fujing-textSecondary">
              易玺玉印 V2 制度：直推+级差封顶 20%（青玉合伙人 5% / 金印合伙人 10% / 易玺尊享总代 20%）· 平级培育奖（下级佣金 10%，金印 1% 剩 1% 上移，易玺总代 2% 封顶）· 14天防退款冷静期。
            </p>
          </div>
        </section>

        {/* Status Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusTab(tab.id)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                statusTab === tab.id
                  ? "fujing-btn-gradient text-white"
                  : "border border-fujing-border bg-white text-fujing-textSecondary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* List */}
        {displayed.length === 0 ? (
          <div className="fujing-card py-12 text-center text-xs text-fujing-textMuted">
            当前筛选条件下暂无佣金记录
          </div>
        ) : (
          <div className="space-y-2.5">
            {displayed.map((item) => {
              const badge =
                item.status === "SETTLED"
                  ? "bg-fujing-success/10 text-fujing-success"
                  : item.status === "PENDING"
                    ? "bg-fujing-goldLight text-fujing-warning"
                    : "bg-fujing-danger/10 text-fujing-danger";
              const label =
                item.status === "SETTLED"
                  ? "已结算"
                  : item.status === "PENDING"
                    ? "待结算"
                    : "已撤销";
              return (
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
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-fujing-textMuted">
                        <span className="font-inter">{item.orderNo}</span>
                        <span className={`rounded-full px-2 py-0.5 font-semibold ${badge}`}>
                          {label}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <div className="text-right">
                      <div className="tabular-nums font-inter text-base font-bold text-fujing-success">
                        +{formatRM(item.amountSen, hideAmounts)}
                      </div>
                      <div className="text-[10px] text-fujing-textMuted">
                        {item.createdAt.slice(0, 10)}
                      </div>
                    </div>
                    <ChevronRight className="h-4 w-4 text-fujing-textMuted" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </MemberShell>
  );
}
