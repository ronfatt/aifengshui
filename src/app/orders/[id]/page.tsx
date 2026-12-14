"use client";

import { use } from "react";
import Link from "next/link";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM } from "@/utils/format";

export default function OrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const order = useDemoStore((s) => s.orders.find((o) => o.id === id));

  if (!order) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="订单详情" backHref="/orders" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该订单。</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="订单详情" backHref="/orders" />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="fujing-primary-gradient rounded-[22px] border border-brand-primary p-5 shadow-card">
          <div className="text-xs text-fujing-textSecondary">订单状态</div>
          <div className="mt-1 font-serif text-2xl font-bold text-fujing-text">{order.status}</div>
          <div className="mt-1 font-inter text-xs text-fujing-textSecondary">
            订单编号：{order.orderNo} · {order.createdAt}
          </div>
        </div>

        <div className="fujing-card space-y-3 p-4">
          <h2 className="font-serif text-base font-semibold text-fujing-text">商品清单</h2>
          {order.items.map((item) => (
            <div key={item.productId} className="flex items-center gap-3">
              <img
                src={item.image}
                alt={item.name}
                className="h-16 w-16 rounded-xl object-cover bg-fujing-surfaceSecondary"
              />
              <div className="flex-1">
                <div className="text-sm font-semibold text-fujing-text">{item.name}</div>
                <div className="text-xs text-fujing-textMuted">
                  {item.spec} × {item.quantity}
                </div>
              </div>
              <div className="tabular-nums font-inter text-sm font-bold text-fujing-btn">
                {formatRM(item.priceSen * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        <div className="fujing-card space-y-2 p-4 text-xs">
          <div className="flex justify-between">
            <span className="text-fujing-textMuted">收货人</span>
            <span>{order.address.recipient} · {order.address.phone}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-fujing-textMuted">收货地址</span>
            <span className="text-right">
              {order.address.addressLine}, {order.address.postcode} {order.address.city}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-fujing-textMuted">付款方式</span>
            <span>{order.paymentMethod} (Demo)</span>
          </div>
          <div className="flex justify-between border-t border-fujing-border pt-2 text-sm font-bold text-fujing-btn">
            <span>实付总额</span>
            <span className="tabular-nums font-inter">{formatRM(order.totalSen)}</span>
          </div>
        </div>

        <div className="flex gap-2.5">
          {order.trackingNo && (
            <Link
              href={`/orders/${order.id}/tracking`}
              className="fujing-card flex-1 py-3 text-center text-xs font-semibold text-fujing-btn"
            >
              查看物流 ({order.trackingNo})
            </Link>
          )}
          {order.status !== "Refunded" && order.status !== "Refund Requested" && (
            <Link
              href={`/orders/${order.id}/refund`}
              className="flex-1 rounded-2xl border border-fujing-danger/35 bg-white py-3 text-center text-xs font-semibold text-fujing-danger"
            >
              申请模拟退款
            </Link>
          )}
        </div>
      </main>
    </div>
  );
}
