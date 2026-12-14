"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle } from "lucide-react";

function FailedInner() {
  const params = useSearchParams();
  const reason = params.get("reason") || "模拟付款未完成（演示场景）。";

  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <div className="fujing-card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-fujing-danger/12 text-fujing-danger">
          <XCircle className="h-9 w-9" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-fujing-text">模拟付款失败</h1>
        <p className="mt-2 text-xs text-fujing-textSecondary">{reason}</p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href="/checkout"
            className="fujing-btn-gradient rounded-2xl py-3 text-sm font-semibold text-white"
          >
            重新付款
          </Link>
          <Link
            href="/cart"
            className="rounded-2xl border border-fujing-border bg-white py-3 text-sm font-semibold text-fujing-textSecondary"
          >
            返回购物车
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutFailedPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">加载中...</div>}>
      <FailedInner />
    </Suspense>
  );
}
