"use client";

import Link from "next/link";
import { RefreshCw } from "lucide-react";

export default function GlobalError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <div className="fujing-card w-full max-w-sm p-7 text-center">
        <div className="mx-auto h-24 w-24 overflow-hidden rounded-full border-2 border-brand-primary bg-brand-light">
          <img
            src="/assets/mascots/fortune-god-3d.jpg"
            alt="福境提示"
            className="h-full w-full object-cover"
          />
        </div>
        <h1 className="mt-4 font-serif text-xl font-bold text-fujing-text">页面开了一点小差</h1>
        <p className="mt-2 text-xs leading-relaxed text-fujing-textSecondary">
          网络波动或临时异常导致页面未能正常加载，请点击下方按钮重试。
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="fujing-btn-gradient inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white"
          >
            <RefreshCw className="h-4 w-4" />
            重新加载
          </button>
          <Link
            href="/home"
            className="rounded-2xl border border-fujing-border bg-white py-3 text-xs font-semibold text-fujing-textSecondary"
          >
            返回福境首页
          </Link>
        </div>
      </div>
    </div>
  );
}
