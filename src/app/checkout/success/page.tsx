"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";

function SuccessInner() {
  const params = useSearchParams();
  const orderId = params.get("orderId");

  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <div className="fujing-card w-full max-w-md p-8 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-fujing-success/12 text-fujing-success">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h1 className="mt-4 font-serif text-2xl font-bold text-fujing-text">模拟付款成功</h1>
        <p className="mt-2 text-xs leading-relaxed text-fujing-textSecondary">
          DEMO MODE：已自动创建模拟订单并更新库存与福气值，未产生真实扣款。
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <Link
            href={orderId ? `/orders/${orderId}` : "/orders"}
            className="fujing-btn-gradient rounded-2xl py-3 text-sm font-semibold text-white"
          >
            查看订单详情
          </Link>
          <Link
            href="/shop"
            className="rounded-2xl border border-fujing-border bg-white py-3 text-sm font-semibold text-fujing-textSecondary"
          >
            继续逛福境商城
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">加载中...</div>}>
      <SuccessInner />
    </Suspense>
  );
}
