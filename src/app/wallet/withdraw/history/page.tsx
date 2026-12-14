"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM, maskBankAccount } from "@/utils/format";

export default function WithdrawHistoryPage() {
  const withdrawals = useDemoStore((s) => s.withdrawals);

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="提现记录" backHref="/wallet" />
      <main className="mx-auto max-w-2xl space-y-3 px-4 pt-4">
        {withdrawals.map((w) => (
          <Link
            key={w.id}
            href={`/wallet/withdraw/${w.id}`}
            className="fujing-card flex items-center justify-between gap-3 p-4 transition hover:border-brand-dark/40"
          >
            <div>
              <div className="tabular-nums font-inter text-base font-bold text-fujing-text">
                {formatRM(w.amountSen)}
              </div>
              <div className="mt-0.5 text-xs text-fujing-textSecondary">
                {w.bankAccount.bankName} ({maskBankAccount(w.bankAccount.accountNumber)})
              </div>
              <div className="mt-0.5 text-[11px] text-fujing-textMuted">
                {w.requestNo} · {w.createdAt}
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="rounded-full bg-brand-light px-2.5 py-1 text-xs font-semibold text-fujing-btn">
                {w.status}
              </span>
              <ChevronRight className="h-4 w-4 text-fujing-textMuted" />
            </div>
          </Link>
        ))}
      </main>
    </div>
  );
}
