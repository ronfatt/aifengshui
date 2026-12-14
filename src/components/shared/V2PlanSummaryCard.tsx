"use client";

import { Award, Layers, ShieldCheck } from "lucide-react";
import { V2_SYSTEM_RULES, V2_TIER_CONFIG } from "@/services/commission/v2-engine";
import { formatRMCompact } from "@/utils/format";

type Props = {
  annualQualifiedSen?: number;
  estimatedCompanyNetRevSen?: number;
};

export function V2PoolAndPlanCard({
  annualQualifiedSen = 4200000, // RM 42,000 demo progress toward RM 60,000
  estimatedCompanyNetRevSen = 120000000 // RM 1,200,000 demo annual net rev -> RM 60,000 5% pool
}: Props) {
  const targetSen = V2_SYSTEM_RULES.poolMinVolumeSen; // RM 60,000
  const pct = Math.min(100, Math.round((annualQualifiedSen / targetSen) * 1000) / 10);
  const remainingSen = Math.max(0, targetSen - annualQualifiedSen);
  const pool5PctSen = Math.round((estimatedCompanyNetRevSen * 500) / 10_000);
  const pool4PctSen = Math.round((estimatedCompanyNetRevSen * 400) / 10_000);
  const pool1PctSen = pool5PctSen - pool4PctSen;

  return (
    <section className="space-y-3">
      {/* Annual 5% Revenue Pool Progress Card */}
      <div className="rounded-[22px] border border-fujing-gold/50 bg-gradient-to-br from-[#FFF9EC] via-white to-[#E6FBFE] p-4 shadow-card">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-fujing-gold" />
            <h3 className="font-serif text-base font-bold text-fujing-text">
              2026 年度 5% 净营收分红池
            </h3>
          </div>
          <span className="rounded-full bg-fujing-goldLight px-2.5 py-0.5 text-[10px] font-bold text-fujing-warning">
            金印 / 易玺总代专属 · 自然年
          </span>
        </div>

        <div className="mt-3 flex items-baseline justify-between text-xs">
          <span className="text-fujing-textSecondary">
            本年合格业绩（不含首购）：
            <strong className="ml-1 tabular-nums font-inter text-fujing-text">
              {formatRMCompact(annualQualifiedSen)}
            </strong>
          </span>
          <span className="tabular-nums font-inter font-bold text-fujing-btn">
            目标 {formatRMCompact(targetSen)}
          </span>
        </div>

        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-brand-light">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-dark to-fujing-gold"
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-fujing-textSecondary">
          <span>
            {remainingSen === 0
              ? "已达标入池！"
              : `距 RM 60,000 入池还差 ${formatRMCompact(remainingSen)}`}
          </span>
          <span className="font-semibold text-fujing-btn">
            预估 5% 总池：{formatRMCompact(pool5PctSen)}（4% 贡献 {formatRMCompact(pool4PctSen)} + 1% 平分{" "}
            {formatRMCompact(pool1PctSen)}）
          </span>
        </div>
      </div>

      {/* V2 Compensation Tier & Differential + Peer Roll-up Summary */}
      <div className="fujing-card p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 font-serif text-sm font-bold text-fujing-text">
            <Layers className="h-4 w-4 text-brand-dark" />
            新版 V2 代理与分成制度（单笔封顶 22%）
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-fujing-success">
            <ShieldCheck className="h-3.5 w-3.5" /> 14天冷静期
          </span>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {(["p3_9800", "p2_20000", "p1_50000"] as const).map((tierKey) => {
            const cfg = V2_TIER_CONFIG[tierKey];
            return (
              <div
                key={tierKey}
                className="rounded-2xl border border-fujing-border/80 bg-fujing-surfaceSecondary/65 p-3 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-fujing-text">{cfg.shortLabel}</span>
                  <span className="tabular-nums font-inter font-bold text-fujing-btn">
                    {formatRMCompact(cfg.packagePriceSen)}
                  </span>
                </div>
                <div className="mt-1 text-[11px] leading-relaxed text-fujing-textSecondary">
                  {cfg.upgradeRule}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
