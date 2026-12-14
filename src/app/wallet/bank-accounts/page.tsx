"use client";

import { useState } from "react";
import { Landmark, Plus } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { maskBankAccount } from "@/utils/format";

export default function BankAccountsPage() {
  const bankAccounts = useDemoStore((s) => s.bankAccounts);
  const addBankAccount = useDemoStore((s) => s.addBankAccount);

  const [bankName, setBankName] = useState("");
  const [accountHolder, setAccountHolder] = useState("");
  const [accountNumber, setAccountNumber] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !accountHolder || !accountNumber) return;
    addBankAccount({ bankName, accountHolder, accountNumber, isDefault: false });
    setBankName("");
    setAccountHolder("");
    setAccountNumber("");
  };

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="银行账户管理" backHref="/wallet" />
      <main className="mx-auto max-w-xl space-y-4 px-4 pt-4">
        <div className="space-y-2.5">
          {bankAccounts.map((b) => (
            <div key={b.id} className="fujing-card flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-fujing-btn">
                  <Landmark className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold text-fujing-text">{b.bankName}</div>
                  <div className="font-inter text-xs text-fujing-textMuted">
                    {b.accountHolder} · {maskBankAccount(b.accountNumber)}
                  </div>
                </div>
              </div>
              {b.isDefault && (
                <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-semibold text-fujing-btn">
                  默认
                </span>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleAdd} className="fujing-card space-y-3 p-4">
          <h2 className="flex items-center gap-1.5 font-serif text-base font-semibold text-fujing-text">
            <Plus className="h-4 w-4 text-fujing-btn" /> 新增示范银行账户（请勿填真实账号）
          </h2>
          <input
            required
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            placeholder="银行名称（如 CIMB / RHB）"
            className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
          />
          <input
            required
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value)}
            placeholder="户名（示范名称）"
            className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
          />
          <input
            required
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value)}
            placeholder="示范账号（如 8800123456）"
            className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
          />
          <button
            type="submit"
            className="fujing-btn-gradient w-full rounded-2xl py-2.5 text-xs font-semibold text-white"
          >
            添加示范账户
          </button>
        </form>
      </main>
    </div>
  );
}
