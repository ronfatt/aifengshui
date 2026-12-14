"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Coins, Landmark, X } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { AnimatedAmount } from "@/components/shared/AnimatedAmount";
import { PillSelect } from "@/components/shared/PillSelect";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { filterLedger } from "@/services/wallet";
import { useDemoStore } from "@/store/useDemoStore";
import type { WalletLedgerEntry } from "@/types/domain";
import { formatRM } from "@/utils/format";

const FILTER_TABS = [
  { id: "ALL", label: "全部" },
  { id: "INCOME", label: "收入" },
  { id: "WITHDRAWAL", label: "提现" },
  { id: "REFUND", label: "退款" },
  { id: "ADJUSTMENT", label: "调整" }
] as const;

export default function WalletPage() {
  const availableBalanceSen = useDemoStore((s) => s.availableBalanceSen);
  const pendingCommissionSen = useDemoStore((s) => s.pendingCommissionSen);
  const withdrawalProcessingSen = useDemoStore((s) => s.withdrawalProcessingSen);
  const totalWithdrawnSen = useDemoStore((s) => s.totalWithdrawnSen);
  const points = useDemoStore((s) => s.member.points);
  const walletLedger = useDemoStore((s) => s.walletLedger);
  const hideAmounts = useDemoStore((s) => s.preferences.hideAmounts);

  const [typeFilter, setTypeFilter] = useState<string>("ALL");
  const [monthFilter, setMonthFilter] = useState<string>("ALL");
  const [selectedEntry, setSelectedEntry] = useState<WalletLedgerEntry | null>(null);

  const filtered = useMemo(
    () => filterLedger(walletLedger, { type: typeFilter, month: monthFilter }),
    [walletLedger, typeFilter, monthFilter]
  );

  return (
    <MemberShell>
      <SubPageHeader
        title="我的钱包"
        backHref="/profile"
        rightSlot={
          <Link
            href="/wallet/withdraw/history"
            className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
          >
            提现记录 <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        }
      />

      <div className="space-y-4 px-4 pt-4 lg:px-8">
        {/* Main Light Cyan Wallet Card */}
        <section className="fujing-primary-gradient relative overflow-hidden rounded-[24px] border border-brand-primary p-5 shadow-hero">
          <img
            src="/assets/landscape/hero-ink-cyan.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35"
          />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-fujing-textSecondary">可提现余额</div>
              <div className="mt-1 text-3xl font-bold text-fujing-text sm:text-4xl">
                <AnimatedAmount sen={availableBalanceSen} hidden={hideAmounts} />
              </div>
              {withdrawalProcessingSen > 0 && (
                <div className="mt-1.5 text-xs text-fujing-warning">
                  提现处理中（已冻结）：{formatRM(withdrawalProcessingSen, hideAmounts)}
                </div>
              )}
            </div>
            <Link
              href="/wallet/withdraw"
              className="fujing-btn-gradient inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-full px-5 text-sm font-semibold text-white shadow-sm active:scale-95"
            >
              申请提现
            </Link>
          </div>
        </section>

        {/* Stat Cards */}
        <section className="grid grid-cols-2 gap-3">
          <div className="fujing-card p-4">
            <div className="text-xs text-fujing-textMuted">待结算佣金</div>
            <div className="mt-1.5 tabular-nums font-inter text-xl font-bold text-fujing-text">
              {formatRM(pendingCommissionSen, hideAmounts)}
            </div>
          </div>
          <div className="fujing-card p-4">
            <div className="text-xs text-fujing-textMuted">累计提现</div>
            <div className="mt-1.5 tabular-nums font-inter text-xl font-bold text-fujing-text">
              {formatRM(totalWithdrawnSen, hideAmounts)}
            </div>
          </div>
        </section>

        {/* Segregated Points Notice + Bank Accounts Link */}
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="fujing-card flex items-center justify-between p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-fujing-goldLight text-fujing-warning">
                <Coins className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-fujing-text">
                  福气值 {points.toLocaleString()}
                </div>
                <div className="text-[11px] text-fujing-textMuted">
                  独立于现金钱包 · 不可直接兑换现金
                </div>
              </div>
            </div>
          </div>

          <Link
            href="/wallet/bank-accounts"
            className="fujing-card flex items-center justify-between p-3.5 transition hover:border-brand-dark/40"
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-light text-fujing-btn">
                <Landmark className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-fujing-text">提现银行账户管理</div>
                <div className="text-[11px] text-fujing-textMuted">默认遮罩显示 · Demo 账户</div>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 text-fujing-textMuted" />
          </Link>
        </section>

        {/* Wallet Ledger */}
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-lg font-semibold text-fujing-text">钱包流水</h2>
            <PillSelect
              ariaLabel="月份筛选"
              value={monthFilter}
              onChange={setMonthFilter}
              options={[
                { value: "ALL", label: "全部月份" },
                { value: "2026-12", label: "2026-12" },
                { value: "2026-11", label: "2026-11" },
                { value: "2026-10", label: "2026-10" }
              ]}
            />
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  typeFilter === tab.id
                    ? "fujing-btn-gradient text-white"
                    : "border border-fujing-border bg-white text-fujing-textSecondary"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filtered.map((entry) => {
              const isPositive = entry.amountSen >= 0;
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setSelectedEntry(entry)}
                  className="fujing-card flex w-full items-center justify-between gap-3 p-3.5 text-left transition hover:border-brand-dark/40"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        isPositive
                          ? "bg-fujing-success/10 text-fujing-success"
                          : "bg-fujing-surfaceSecondary text-fujing-btn"
                      }`}
                    >
                      {isPositive ? (
                        <ArrowDownLeft className="h-5 w-5" />
                      ) : (
                        <ArrowUpRight className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-semibold text-fujing-text">
                        {entry.title}
                      </div>
                      <div className="mt-0.5 whitespace-nowrap text-[11px] text-fujing-textMuted">
                        {entry.createdAt}
                      </div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div
                      className={`tabular-nums font-inter text-sm font-bold ${
                        isPositive ? "text-fujing-success" : "text-fujing-text"
                      }`}
                    >
                      {isPositive ? "+" : "-"}
                      {formatRM(Math.abs(entry.amountSen), hideAmounts)}
                    </div>
                    <div className="tabular-nums text-[10px] text-fujing-textMuted">
                      余额 {formatRM(entry.balanceAfterSen, hideAmounts)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Ledger Detail Modal */}
      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-fujing-text/35 p-0 sm:items-center sm:p-4"
          onClick={() => setSelectedEntry(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-t-[26px] bg-white p-6 shadow-hero sm:rounded-[26px]"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-fujing-text">账本流水详情</h3>
              <button
                type="button"
                onClick={() => setSelectedEntry(null)}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-fujing-surfaceSecondary"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-fujing-textMuted">交易编号</span>
                <span className="font-inter font-medium">{selectedEntry.txNo}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-fujing-textMuted">交易类型</span>
                <span>{selectedEntry.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-fujing-textMuted">金额</span>
                <span className="tabular-nums font-inter font-bold text-fujing-btn">
                  {selectedEntry.amountSen >= 0 ? "+" : "-"}
                  {formatRM(Math.abs(selectedEntry.amountSen))}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-fujing-textMuted">交易后余额</span>
                <span className="tabular-nums font-inter">
                  {formatRM(selectedEntry.balanceAfterSen)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-fujing-textMuted">状态</span>
                <span>{selectedEntry.status}</span>
              </div>
              {selectedEntry.relatedOrderNo && (
                <div className="flex justify-between">
                  <span className="text-fujing-textMuted">关联订单</span>
                  <span>{selectedEntry.relatedOrderNo}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-fujing-textMuted">时间</span>
                <span>{selectedEntry.createdAt}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </MemberShell>
  );
}
