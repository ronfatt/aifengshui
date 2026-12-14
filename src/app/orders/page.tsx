"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM } from "@/utils/format";

const FILTER_OPTIONS = [
  { key: "ALL", label: "全部" },
  { key: "Pending Payment", label: "待付款" },
  { key: "Processing", label: "待发货" },
  { key: "Shipped", label: "待收货" },
  { key: "Completed", label: "已完成" },
  { key: "Refunded", label: "退款售后" }
] as const;

function OrdersInner() {
  const params = useSearchParams();
  const initialStatus = params.get("status") || "ALL";
  const orders = useDemoStore((s) => s.orders);
  const updateOrderStatus = useDemoStore((s) => s.updateOrderStatus);
  const addToCart = useDemoStore((s) => s.addToCart);

  const [statusFilter, setStatusFilter] = useState(initialStatus);

  const filtered = useMemo(() => {
    if (statusFilter === "ALL") return orders;
    if (statusFilter === "Refunded") {
      return orders.filter(
        (o) => o.status === "Refunded" || o.status === "Refund Requested"
      );
    }
    if (statusFilter === "Processing") {
      return orders.filter((o) => o.status === "Processing" || o.status === "Paid");
    }
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  return (
    <MemberShell>
      <SubPageHeader title="我的订单" backHref="/profile" />
      <div className="mx-auto max-w-3xl space-y-4 px-4 pt-4">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              onClick={() => setStatusFilter(opt.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                statusFilter === opt.key
                  ? "fujing-btn-gradient text-white"
                  : "border border-fujing-border bg-white text-fujing-textSecondary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {filtered.length === 0 ? (
          <div className="fujing-card py-14 text-center text-xs text-fujing-textMuted">
            暂无该状态订单
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((order) => (
              <div key={order.id} className="fujing-card p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-inter font-semibold text-fujing-text">
                    {order.orderNo}
                  </span>
                  <span className="rounded-full bg-brand-light px-2.5 py-0.5 font-semibold text-fujing-btn">
                    {order.status}
                  </span>
                </div>

                {order.items.map((item) => (
                  <Link
                    key={`${order.id}-${item.productId}`}
                    href={`/orders/${order.id}`}
                    className="flex items-center gap-3"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 shrink-0 rounded-xl object-cover bg-fujing-surfaceSecondary"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold text-fujing-text">
                        {item.name}
                      </div>
                      <div className="text-xs text-fujing-textMuted">
                        {item.spec} × {item.quantity}
                      </div>
                    </div>
                    <div className="tabular-nums font-inter text-sm font-bold text-fujing-text">
                      {formatRM(item.priceSen * item.quantity)}
                    </div>
                  </Link>
                ))}

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-fujing-border/60 pt-3 text-xs">
                  <span className="text-fujing-textSecondary">
                    实付：<strong className="tabular-nums font-inter text-fujing-btn">{formatRM(order.totalSen)}</strong>
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {order.status === "Pending Payment" && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, "Paid")}
                          className="fujing-btn-gradient rounded-xl px-3 py-1.5 font-semibold text-white"
                        >
                          继续付款
                        </button>
                        <button
                          type="button"
                          onClick={() => updateOrderStatus(order.id, "Cancelled")}
                          className="rounded-xl border border-fujing-border px-3 py-1.5 text-fujing-textSecondary"
                        >
                          取消订单
                        </button>
                      </>
                    )}
                    {order.trackingNo && (
                      <Link
                        href={`/orders/${order.id}/tracking`}
                        className="rounded-xl border border-fujing-border px-3 py-1.5 font-medium text-fujing-text"
                      >
                        查看物流
                      </Link>
                    )}
                    {order.status === "Shipped" && (
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(order.id, "Completed")}
                        className="fujing-btn-gradient rounded-xl px-3 py-1.5 font-semibold text-white"
                      >
                        确认收货
                      </button>
                    )}
                    {(order.status === "Paid" || order.status === "Completed" || order.status === "Processing") && (
                      <Link
                        href={`/orders/${order.id}/refund`}
                        className="rounded-xl border border-fujing-danger/30 px-3 py-1.5 text-fujing-danger"
                      >
                        申请退款
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const first = order.items[0];
                        if (first) addToCart(first.productId, 1, first.spec);
                      }}
                      className="rounded-xl bg-fujing-surfaceSecondary px-3 py-1.5 font-semibold text-fujing-btn"
                    >
                      再次购买
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </MemberShell>
  );
}

export default function OrdersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">加载订单中...</div>}>
      <OrdersInner />
    </Suspense>
  );
}
