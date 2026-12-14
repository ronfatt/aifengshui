import type { CommissionRecord, CommissionStatus, CommissionType } from "@/types/domain";

/**
 * PHASE 1 PLACEHOLDER — Commission Engine Interface
 *
 * Formal commission percentages, tier upgrade rules, and payout caps are
 * intentionally NOT hardcoded in Phase 1. All Phase 1 records come from
 * static Demo fixtures. Formal rule evaluation will be activated in Phase 3
 * once business rules in docs/BUSINESS_RULES_PENDING.md are signed off.
 */
export interface CommissionRuleInput {
  eventId: string;
  orderNo: string;
  itemType: "product" | "course" | "service";
  orderAmountSen: number;
  commissionableBaseSen: number;
  planVersion: string;
}

export interface CommissionService {
  listByMonth(records: CommissionRecord[], month: string): CommissionRecord[];
  summarize(records: CommissionRecord[]): {
    totalSen: number;
    settledSen: number;
    pendingSen: number;
    reversedSen: number;
  };
  simulateDryRun(input: CommissionRuleInput): {
    mode: "demo_disabled";
    note: string;
    supportedTypes: CommissionType[];
    statuses: CommissionStatus[];
  };
}

export const demoCommissionService: CommissionService = {
  listByMonth(records, month) {
    if (!month || month === "ALL") return records;
    return records.filter((r) => r.month === month);
  },
  summarize(records) {
    return records.reduce(
      (acc, r) => {
        if (r.status === "SETTLED") {
          acc.settledSen += r.amountSen;
          acc.totalSen += r.amountSen;
        } else if (r.status === "PENDING" || r.status === "APPROVED") {
          acc.pendingSen += r.amountSen;
          acc.totalSen += r.amountSen;
        } else if (r.status === "REVERSED" || r.status === "CANCELLED") {
          acc.reversedSen += r.amountSen;
        }
        return acc;
      },
      { totalSen: 0, settledSen: 0, pendingSen: 0, reversedSen: 0 }
    );
  },
  simulateDryRun() {
    return {
      mode: "demo_disabled",
      note: "Phase 1 演示模式不启用真实佣金计算，待正式制度确认后于 Phase 3 启用。",
      supportedTypes: [
        "Direct Sales Commission",
        "Product Commission",
        "Course Commission",
        "Team Sales Commission",
        "Service Commission",
        "Manual Adjustment"
      ],
      statuses: ["PENDING", "APPROVED", "SETTLED", "REVERSED", "CANCELLED"]
    };
  }
};
