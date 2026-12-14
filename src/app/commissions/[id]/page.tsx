"use client";

import { use } from "react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM } from "@/utils/format";

export default function CommissionDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const record = useDemoStore((s) => s.commissions.find((c) => c.id === id));

  if (!record) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="佣金详情" backHref="/commissions" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该佣金记录。</div>
      </div>
    );
  }

  const rows = [
    ["佣金编号", record.commissionNo],
    ["关联订单", record.orderNo],
    ["佣金来源", record.sourceMemberName],
    ["交易类型", record.type],
    ["订单金额", formatRM(record.orderAmountSen)],
    ["可计佣金额", formatRM(record.commissionableBaseSen)],
    ["适用制度版本", record.planVersion],
    ["计算方式说明", record.calcNote],
    ["结算日期", record.settledAt || "待冷静期结束后结算"],
    ["当前状态", record.status],
    ["创建时间", record.createdAt]
  ];

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="佣金详情" backHref="/commissions" />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="fujing-primary-gradient rounded-[22px] border border-brand-primary p-5 text-center shadow-hero">
          <div className="text-xs text-fujing-textSecondary">{record.title}</div>
          <div className="mt-1 tabular-nums font-inter text-3xl font-bold text-fujing-text">
            +{formatRM(record.amountSen)}
          </div>
          <span className="mt-2 inline-block rounded-full bg-white/85 px-3 py-0.5 text-xs font-semibold text-fujing-btn">
            {record.status}
          </span>
        </div>

        <div className="fujing-card divide-y divide-fujing-border/60 p-4 text-xs">
          {rows.map(([k, v]) => (
            <div key={k} className="flex items-start justify-between gap-4 py-3">
              <span className="shrink-0 text-fujing-textMuted">{k}</span>
              <span className="text-right font-medium text-fujing-text">{v}</span>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
