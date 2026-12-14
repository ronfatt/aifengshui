"use client";

import { use } from "react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM, maskBankAccount } from "@/utils/format";

export default function WithdrawDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const w = useDemoStore((s) => s.withdrawals.find((item) => item.id === id));

  if (!w) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="提现详情" backHref="/wallet/withdraw/history" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该提现单。</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="提现详情" backHref="/wallet/withdraw/history" />
      <main className="mx-auto max-w-xl space-y-4 px-4 pt-4">
        <div className="fujing-primary-gradient rounded-[22px] border border-brand-primary p-5 text-center shadow-hero">
          <div className="text-xs text-fujing-textSecondary">申请提现金额</div>
          <div className="mt-1 tabular-nums font-inter text-3xl font-bold text-fujing-text">
            {formatRM(w.amountSen)}
          </div>
          <span className="mt-2 inline-block rounded-full bg-white/85 px-3 py-0.5 text-xs font-semibold text-fujing-btn">
            {w.status}
          </span>
        </div>

        <div className="fujing-card divide-y divide-fujing-border/60 p-4 text-xs">
          {[
            ["提现单号", w.requestNo],
            ["收款银行", w.bankAccount.bankName],
            ["开户人", w.bankAccount.accountHolder],
            ["收款账号（已遮罩）", maskBankAccount(w.bankAccount.accountNumber)],
            ["手续费", formatRM(w.feeSen)],
            ["预计实到", formatRM(w.netAmountSen)],
            ["备注", w.note || "-"],
            ["申请时间", w.createdAt]
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between py-3">
              <span className="text-fujing-textMuted">{k}</span>
              <span className="font-medium text-fujing-text">{v}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
