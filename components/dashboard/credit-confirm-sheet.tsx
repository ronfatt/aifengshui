"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Coins, ShieldCheck, X } from "lucide-react";

type ConfirmPayload = {
  cost: number;
  action: string;
  points: number;
};

type CreditConfirmContextValue = {
  requestConfirm: (payload: ConfirmPayload) => Promise<boolean>;
};

const CreditConfirmContext = createContext<CreditConfirmContextValue | null>(null);

export function useCreditConfirm() {
  const ctx = useContext(CreditConfirmContext);
  if (!ctx) {
    return {
      requestConfirm: async ({ cost, action, points }: ConfirmPayload) => {
        if (typeof window === "undefined") return true;
        return window.confirm(`${action}将消耗 ${cost} 点，当前余额 ${points} 点，确认继续吗？`);
      }
    };
  }
  return ctx;
}

export function CreditConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<ConfirmPayload | null>(null);
  const resolverRef = useRef<((confirmed: boolean) => void) | null>(null);

  const requestConfirm = useCallback((payload: ConfirmPayload) => {
    return new Promise<boolean>((resolve) => {
      resolverRef.current = resolve;
      setPending(payload);
    });
  }, []);

  function settle(result: boolean) {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setPending(null);
    resolve?.(result);
  }

  const remaining = pending ? Math.max(0, pending.points - pending.cost) : 0;
  const insufficient = pending ? pending.points < pending.cost : false;

  return (
    <CreditConfirmContext.Provider value={{ requestConfirm }}>
      {children}
      {pending ? (
        <div
          className="fixed inset-0 z-[100] flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="credit-confirm-title"
          onClick={() => settle(false)}
        >
          <div
            className="w-full max-w-md rounded-t-3xl border border-[#C79A54]/35 bg-[#0D1012] p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white shadow-[0_-20px_60px_rgba(0,0,0,0.85)] sm:rounded-3xl sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Drag Handle */}
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#C79A54]/40 bg-[#C79A54]/15 text-[#E8D4A8]">
                  <Coins className="size-5 text-[#C79A54]" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#C79A54]">
                    点数确认
                  </p>
                  <h3 id="credit-confirm-title" className="mt-0.5 text-base font-bold text-white">
                    {pending.action}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => settle(false)}
                className="grid size-9 place-items-center rounded-full bg-white/5 text-white/60 transition hover:bg-white/10 hover:text-white"
                aria-label="关闭"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="mt-5 space-y-2.5 rounded-2xl border border-white/10 bg-[#13171A] p-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-white/60">本次消耗</span>
                <span className="font-bold text-[#E8D4A8]">-{pending.cost} 点</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/60">当前可用余额</span>
                <span className="font-semibold text-white">{pending.points} 点</span>
              </div>
              <div className="border-t border-white/10 pt-2.5 flex items-center justify-between">
                <span className="text-white/60">确认后剩余</span>
                <span className={`font-bold ${insufficient ? "text-rose-400" : "text-[#04c9db]"}`}>
                  {insufficient ? "余额不足" : `${remaining} 点`}
                </span>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => settle(false)}
                className="min-h-[48px] rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-sm font-semibold text-white/80 transition active:scale-[0.98]"
              >
                取消
              </button>
              <button
                type="button"
                disabled={insufficient}
                onClick={() => settle(true)}
                className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#E8D4A8] via-[#C79A54] to-[#997233] px-4 py-3 text-sm font-bold text-[#050607] shadow-[0_6px_20px_rgba(199,154,84,0.3)] transition active:scale-[0.98] disabled:opacity-40"
              >
                <ShieldCheck className="size-4" />
                <span>确认开启</span>
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </CreditConfirmContext.Provider>
  );
}
