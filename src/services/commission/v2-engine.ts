export type AgentTier = "member" | "p3_9800" | "p2_20000" | "p1_50000";

export type V2TierConfig = {
  id: AgentTier;
  rank: number;
  label: string;
  shortLabel: string;
  packagePriceSen: number;
  upgradeRule: string;
  commissionRateBps: number; // 500 = 5%, 1000 = 10%, 2000 = 20%
  peerBonusBps: number; // 0 = 0%, 100 = 1% (10% of 10%), 200 = 2% (10% of 20%)
  poolEligible: boolean;
};

export const V2_TIER_CONFIG: Record<AgentTier, V2TierConfig> = {
  member: {
    id: "member",
    rank: 0,
    label: "青云会员",
    shortLabel: "青云会员 (0%)",
    packagePriceSen: 0,
    upgradeRule: "6 个月滚动累计自购 + 直推销售满 RM 9,800 自动升级青玉合伙人",
    commissionRateBps: 0,
    peerBonusBps: 0,
    poolEligible: false
  },
  p3_9800: {
    id: "p3_9800",
    rank: 1,
    label: "青玉合伙人 · JADE PARTNER",
    shortLabel: "青玉合伙人 (5%)",
    packagePriceSen: 980_000,
    upgradeRule: "6 个月滚动累计满 RM 9,800 · 享 5% 佣金（无平级奖）",
    commissionRateBps: 500,
    peerBonusBps: 0,
    poolEligible: false
  },
  p2_20000: {
    id: "p2_20000",
    rank: 2,
    label: "金印合伙人 · GOLD SEAL",
    shortLabel: "金印合伙人 (10%)",
    packagePriceSen: 2_000_000,
    upgradeRule: "整套重买 RM 20,000（不补差价）· 10% 佣金 + 1% 平级（剩 1% 上移）+ 5% 分红池资格",
    commissionRateBps: 1000,
    peerBonusBps: 100,
    poolEligible: true
  },
  p1_50000: {
    id: "p1_50000",
    rank: 3,
    label: "易玺尊享总代 · IMPERIAL SEAL",
    shortLabel: "易玺尊享总代 (20%)",
    packagePriceSen: 5_000_000,
    upgradeRule: "整套重买 RM 50,000（不补差价）· 20% 佣金 + 2% 平级池（含上移承接）+ 5% 分红池资格",
    commissionRateBps: 2000,
    peerBonusBps: 200,
    poolEligible: true
  }
};

export const V2_SYSTEM_RULES = {
  coolingOffDays: 14,
  p3WindowDays: 180,
  p3ThresholdSen: 980_000, // RM 9,800
  poolMinVolumeSen: 6_000_000, // RM 60,000 per calendar year (initial package excluded)
  poolTotalBps: 500, // 5% of company net revenue
  poolContributionBps: 400, // 4% proportional by contribution
  poolEqualBps: 100, // 1% split evenly among eligible members
  directDiffCapBps: 2000, // 20% cap
  peerPoolCapBps: 200 // 2% cap -> grand total cap 22%
} as const;

export type V2MemberNode = {
  id: string;
  name: string;
  tier: AgentTier;
  sponsorId: string | null;
};

export type V2CommissionAllocation = {
  beneficiaryId: string;
  beneficiaryName: string;
  beneficiaryTier: AgentTier;
  type: "direct" | "override" | "self_rebate" | "peer_bonus";
  rateBps: number;
  amountSen: number;
  note: string;
};

/**
 * Confirmed V2 Commission Engine:
 * - Direct + Differential Override cap: 20% (P3 5% / P2 10% / P1 20%)
 * - Peer Bonus ("下级佣金的 10%") + Roll-Up cap: 2%
 *   - P3: 0%
 *   - P2 peer: 1% (remaining 1% rolls up to P1 peer above)
 *   - P1 peer: up to remaining pool (2% if no P2 peer claimed, 1% if P2 peer claimed 1%)
 * - Grand total per order strictly capped at 22%
 */
export function calculateV2OrderCommissions(params: {
  buyerId: string;
  commissionBaseSen: number;
  isInitialPackage: boolean;
  membersById: Map<string, V2MemberNode>;
}): V2CommissionAllocation[] {
  const { buyerId, commissionBaseSen, isInitialPackage, membersById } = params;
  if (commissionBaseSen <= 0) return [];

  const buyer = membersById.get(buyerId);
  if (!buyer) return [];

  const results: V2CommissionAllocation[] = [];
  const visited = new Set<string>([buyer.id]);

  let allocatedRateBps = 0;
  let peerPoolRemainingBps: number = V2_SYSTEM_RULES.peerPoolCapBps; // 200 bps (2%)
  let p2PeerAwarded = false;
  let p1PeerAwarded = false;

  const buyerRate = V2_TIER_CONFIG[buyer.tier].commissionRateBps;
  if (!isInitialPackage && buyerRate > 0) {
    results.push({
      beneficiaryId: buyer.id,
      beneficiaryName: buyer.name,
      beneficiaryTier: buyer.tier,
      type: "self_rebate",
      rateBps: buyerRate,
      amountSen: Math.round((commissionBaseSen * buyerRate) / 10_000),
      note: `${V2_TIER_CONFIG[buyer.tier].shortLabel} 自购复购返佣`
    });
    allocatedRateBps = buyerRate;
  }

  let curSponsorId = buyer.sponsorId;
  let depth = 0;
  while (curSponsorId && depth < 50) {
    if (visited.has(curSponsorId)) break;
    visited.add(curSponsorId);
    depth += 1;

    const upline = membersById.get(curSponsorId);
    if (!upline) break;

    const uplineRate = V2_TIER_CONFIG[upline.tier].commissionRateBps;

    if (uplineRate > allocatedRateBps && allocatedRateBps < V2_SYSTEM_RULES.directDiffCapBps) {
      const target = Math.min(uplineRate, V2_SYSTEM_RULES.directDiffCapBps);
      const diffBps = target - allocatedRateBps;
      const isDirect = allocatedRateBps === 0;
      results.push({
        beneficiaryId: upline.id,
        beneficiaryName: upline.name,
        beneficiaryTier: upline.tier,
        type: isDirect ? "direct" : "override",
        rateBps: diffBps,
        amountSen: Math.round((commissionBaseSen * diffBps) / 10_000),
        note: isDirect
          ? `${V2_TIER_CONFIG[upline.tier].shortLabel} 直推销售佣金 (${diffBps / 100}%)`
          : `${V2_TIER_CONFIG[upline.tier].shortLabel} 团队级差 (${target / 100}% - ${allocatedRateBps / 100}% = ${diffBps / 100}%)`
      });
      allocatedRateBps = target;
    } else if (uplineRate > 0 && uplineRate === allocatedRateBps && peerPoolRemainingBps > 0) {
      if (upline.tier === "p2_20000" && !p2PeerAwarded) {
        const peerBps = Math.min(100, peerPoolRemainingBps);
        results.push({
          beneficiaryId: upline.id,
          beneficiaryName: upline.name,
          beneficiaryTier: upline.tier,
          type: "peer_bonus",
          rateBps: peerBps,
          amountSen: Math.round((commissionBaseSen * peerBps) / 10_000),
          note: `P2 平级培育奖（下级佣金 10% = 1%，剩 1% 上移）`
        });
        peerPoolRemainingBps -= peerBps;
        p2PeerAwarded = true;
      } else if (upline.tier === "p1_50000" && !p1PeerAwarded) {
        const peerBps = Math.min(200, peerPoolRemainingBps);
        results.push({
          beneficiaryId: upline.id,
          beneficiaryName: upline.name,
          beneficiaryTier: upline.tier,
          type: "peer_bonus",
          rateBps: peerBps,
          amountSen: Math.round((commissionBaseSen * peerBps) / 10_000),
          note:
            peerBps < 200
              ? `P1 平级培育奖（承接上移剩余 ${peerBps / 100}%）`
              : `P1 平级培育奖（下级佣金 10% = 2%）`
        });
        peerPoolRemainingBps -= peerBps;
        p1PeerAwarded = true;
      }
    }

    if (allocatedRateBps >= V2_SYSTEM_RULES.directDiffCapBps && peerPoolRemainingBps <= 0) {
      break;
    }
    curSponsorId = upline.sponsorId;
  }

  return results;
}

export type V2AnnualPoolMember = {
  userId: string;
  name: string;
  tier: AgentTier;
  annualQualifiedVolumeSen: number; // Calendar year, excluding initial package
};

export function calculateV2AnnualPool(params: {
  companyNetRevenueSen: number;
  members: V2AnnualPoolMember[];
}) {
  const netRev = Math.max(0, Math.round(params.companyNetRevenueSen));
  const pool5PctSen = Math.round((netRev * V2_SYSTEM_RULES.poolTotalBps) / 10_000);
  const contribution4PctSen = Math.round((netRev * V2_SYSTEM_RULES.poolContributionBps) / 10_000);
  const equal1PctSen = Math.max(0, pool5PctSen - contribution4PctSen);

  const eligible = params.members.filter(
    (m) =>
      (m.tier === "p1_50000" || m.tier === "p2_20000") &&
      m.annualQualifiedVolumeSen >= V2_SYSTEM_RULES.poolMinVolumeSen
  );

  const totalEligibleVolumeSen = eligible.reduce((s, m) => s + m.annualQualifiedVolumeSen, 0);
  const qualifiedCount = eligible.length;

  const allocations = eligible.map((m) => {
    const ratio = totalEligibleVolumeSen > 0 ? m.annualQualifiedVolumeSen / totalEligibleVolumeSen : 0;
    const share4PctSen = Math.round(contribution4PctSen * ratio);
    const share1PctSen = qualifiedCount > 0 ? Math.floor(equal1PctSen / qualifiedCount) : 0;
    return {
      ...m,
      contributionRatio: ratio,
      share4PctSen,
      share1PctSen,
      totalPayoutSen: share4PctSen + share1PctSen
    };
  });

  return {
    netRevenueSen: netRev,
    pool5PctSen,
    contribution4PctSen,
    equal1PctSen,
    totalEligibleVolumeSen,
    qualifiedCount,
    allocations
  };
}
