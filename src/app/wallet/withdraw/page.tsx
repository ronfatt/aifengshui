"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, Landmark } from "lucide-react";
import { DEMO_WITHDRAWAL_CONFIG } from "@/config/features";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM, maskBankAccount } from "@/utils/format";

export default function WithdrawPage() {
  const router = useRouter();
  const availableBalanceSen = useDemoStore((s) => s.availableBalanceSen);
  const bankAccounts = useDemoStore((s) => s.bankAccounts);
  const submitWithdrawal = useDemoStore((s) => s.submitWithdrawal);

  const [amountRm, setAmountRm] = useState("");
  const [selectedBankId, setSelectedBankId] = useState(
    bankAccounts.find((b) => b.isDefault)?.id || bankAccounts[0]?.id || ""
  );
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const amountSen = Math.round(Number(amountRm || 0) * 100);
  const feeSen = Math.round((Math.max(0, amountSen) * DEMO_WITHDRAWAL_CONFIG.feeRatePercent) / 100);
  const netSen = Math.max(0, amountSen - feeSen);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    const res = submitWithdrawal({
      amountSen,
      bankAccountId: selectedBankId,
      note
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error || "提现失败");
      return;
    }
    router.push(`/wallet/withdraw/${res.withdrawalId}`);
  };

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader
        title="申请提现"
        backHref="/wallet"
        rightSlot={
          <Link href="/wallet/withdraw/history" className="text-xs font-semibold text-fujing-btn">
            提现记录
          </Link>
        }
      />

      <main className="mx-auto max-w-xl space-y-4 px-4 pt-4">
        <div className="flex items-start gap-2 rounded-2xl border border-fujing-gold/50 bg-fujing-goldLight p-3 text-xs text-fujing-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            DEMO MODE：当前为模拟提现流程，不会产生真实银行转账。最低提现额、手续费及处理周期均为后台可配置参数。
          </span>
        </div>

        <form onSubmit={handleSubmit} className="fujing-card space-y-4 p-5">
          <div>
            <div className="flex items-center justify-between text-xs text-fujing-textSecondary">
              <span>当前可提现余额</span>
              <span className="tabular-nums font-inter font-bold text-fujing-btn">
                {formatRM(availableBalanceSen)}
              </span>
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="font-inter text-lg font-bold text-fujing-text">RM</span>
              <input
                type="number"
                step="0.01"
                min="1"
                required
                value={amountRm}
                onChange={(e) => setAmountRm(e.target.value)}
                placeholder="输入提现金额"
                className="h-12 flex-1 rounded-2xl border border-fujing-border bg-fujing-bg px-4 font-inter text-lg font-bold text-fujing-text outline-none focus:border-brand-dark"
              />
              <button
                type="button"
                onClick={() => setAmountRm((availableBalanceSen / 100).toFixed(2))}
                className="h-12 shrink-0 rounded-2xl bg-brand-light px-3.5 text-xs font-semibold text-fujing-btn"
              >
                全部提现
              </button>
            </div>
          </div>

          {/* Bank Selector */}
          <div>
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-fujing-text">选择收款银行账户</span>
              <Link href="/wallet/bank-accounts" className="text-fujing-btn">
                管理账户
              </Link>
            </div>
            <div className="mt-2 space-y-2">
              {bankAccounts.map((bank) => (
                <label
                  key={bank.id}
                  className={`flex cursor-pointer items-center justify-between rounded-2xl border p-3 text-xs transition ${
                    selectedBankId === bank.id
                      ? "border-fujing-btn bg-brand-light/50"
                      : "border-fujing-border bg-white"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Landmark className="h-4 w-4 text-brand-dark" />
                    <div>
                      <div className="font-semibold text-fujing-text">{bank.bankName}</div>
                      <div className="font-inter text-[11px] text-fujing-textMuted">
                        {bank.accountHolder} · {maskBankAccount(bank.accountNumber)}
                      </div>
                    </div>
                  </div>
                  <input
                    type="radio"
                    name="bank"
                    checked={selectedBankId === bank.id}
                    onChange={() => setSelectedBankId(bank.id)}
                    className="accent-[#006D82]"
                  />
                </label>
              ))}
            </div>
          </div>

          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="提现备注（选填）"
            className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
          />

          <div className="space-y-1.5 rounded-2xl bg-fujing-surfaceSecondary p-3.5 text-xs">
            <div className="flex justify-between text-fujing-textSecondary">
              <span>手续费（可配置）</span>
              <span className="tabular-nums font-inter">{formatRM(feeSen)}</span>
            </div>
            <div className="flex justify-between font-bold text-fujing-text">
              <span>预计到账金额</span>
              <span className="tabular-nums font-inter text-fujing-btn">{formatRM(netSen)}</span>
            </div>
            <div className="text-[11px] text-fujing-textMuted">
              {DEMO_WITHDRAWAL_CONFIG.estimatedProcessingNote}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-fujing-danger/10 px-3.5 py-2.5 text-xs font-medium text-fujing-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="fujing-btn-gradient min-h-[48px] w-full rounded-2xl text-sm font-semibold text-white shadow-sm disabled:opacity-50"
          >
            {submitting ? "提交中..." : "确认提现（模拟）"}
          </button>
        </form>
      </main>
    </div>
  );
}
