"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

export default function OrderRefundPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const order = useDemoStore((s) => s.orders.find((o) => o.id === id));
  const requestRefund = useDemoStore((s) => s.requestOrderRefund);
  const [reason, setReason] = useState("拍错规格 / 想更换其他款式");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!order) return;
    requestRefund(order.id, reason);
    router.push(`/orders/${order.id}`);
  };

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="申请退款（模拟）" backHref={`/orders/${id}`} />
      <main className="mx-auto max-w-xl px-4 pt-4">
        <form onSubmit={handleSubmit} className="fujing-card space-y-4 p-5">
          <div className="text-xs text-fujing-textSecondary">
            订单号：<strong className="font-inter text-fujing-text">{order?.orderNo}</strong>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-fujing-text">退款原因</label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-2xl border border-fujing-border bg-fujing-bg p-3 text-sm text-fujing-text"
            />
          </div>
          <p className="text-[11px] text-fujing-textMuted">
            Demo 模拟提示：提交后订单将切换为 Refund Requested，并同步更新关联示范佣金状态。
          </p>
          <button
            type="submit"
            className="w-full rounded-2xl bg-fujing-danger py-3 text-sm font-semibold text-white"
          >
            确认提交模拟退款
          </button>
        </form>
      </main>
    </div>
  );
}
