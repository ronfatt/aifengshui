import type { WalletLedgerEntry } from "@/types/domain";

/**
 * PHASE 1 / PHASE 2 — Immutable Ledger Wallet Service Interface
 *
 * Production balances are derived from append-only `ledger_entries` inside
 * database transactions. Reward points (`points_accounts`) are strictly
 * segregated from cash wallet balances.
 */
export function filterLedger(
  entries: WalletLedgerEntry[],
  opts: { type?: string; month?: string }
): WalletLedgerEntry[] {
  return entries.filter((entry) => {
    if (opts.type && opts.type !== "ALL" && entry.type !== opts.type) return false;
    if (opts.month && opts.month !== "ALL" && entry.month !== opts.month) return false;
    return true;
  });
}
