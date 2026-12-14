"use client";

import { use } from "react";
import { Truck } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

export default function OrderTrackingPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const order = useDemoStore((s) => s.orders.find((o) => o.id === id));

  const timeline = [
    { time: "2026-12-14 09:20", desc: "包裹已到达 Kuala Lumpur 派送站，准备派送" },
    { time: "2026-12-13 21:10", desc: "包裹已从 Shah Alam 分拨中心发出" },
    { time: "2026-12-13 15:05", desc: "商家已完成防震礼盒打包并交由承运商揽收" },
    { time: order?.createdAt || "2026-12-13 14:20", desc: "订单创建并模拟付款成功" }
  ];

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="物流追踪" backHref={`/orders/${id}`} />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="fujing-card flex items-center gap-3 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-light text-fujing-btn">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <div className="text-sm font-bold text-fujing-text">J&T Express Malaysia (Demo)</div>
            <div className="font-inter text-xs text-fujing-textMuted">
              运单号：{order?.trackingNo || "JT-MY-882910442"}
            </div>
          </div>
        </div>

        <div className="fujing-card space-y-4 p-5">
          {timeline.map((step, idx) => (
            <div key={step.time} className="flex gap-3">
              <div className="flex flex-col items-center">
                <div
                  className={`h-3 w-3 rounded-full ${
                    idx === 0 ? "bg-fujing-btn ring-4 ring-brand-light" : "bg-brand-primary"
                  }`}
                />
                {idx < timeline.length - 1 && <div className="mt-1 h-full w-0.5 bg-fujing-border" />}
              </div>
              <div className="pb-3">
                <div className="text-sm font-medium text-fujing-text">{step.desc}</div>
                <div className="mt-0.5 font-inter text-xs text-fujing-textMuted">{step.time}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
