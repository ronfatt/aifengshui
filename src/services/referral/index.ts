import type { TeamMember } from "@/types/domain";

/**
 * Referral Tree Service (Unilevel Sponsorship Tree Only)
 * No binary / left-right / pairing logic is introduced.
 */
export function buildReferralUrl(origin: string, referralCode: string): string {
  const cleanOrigin = origin.replace(/\/$/, "");
  return `${cleanOrigin}/register?ref=${encodeURIComponent(referralCode)}`;
}

export function getTeamStats(members: TeamMember[], rootId = "tm-root") {
  const withoutRoot = members.filter((m) => m.id !== rootId);
  const direct = withoutRoot.filter((m) => m.parentId === rootId);
  const indirect = withoutRoot.filter((m) => m.parentId !== rootId);
  const totalSalesSen = direct.reduce((sum, m) => sum + m.teamSalesSen, 0);
  return {
    totalMembers: withoutRoot.length,
    directMembers: direct.length,
    indirectMembers: indirect.length,
    teamSalesSen: totalSalesSen
  };
}
