# Phase 5 Migration & Cutover Plan

1. **Zero-Impact Coexistence**: `fujing-platform` is built as a completely independent project and does not touch any legacy codebase or database.
2. **Dry-Run ETL**: Export legacy members, referral links, orders, and wallet balances into staging Supabase tables; run cycle checks on sponsorship trees and balance reconciliation against ledger totals.
3. **Parallel Reconciliation**: Run financial balance parity check (`sum(ledger_entries) == legacy_available_balance`) before opening production cutover.
4. **Feature Flag Switch**: Flip `NEXT_PUBLIC_APP_MODE=production`, bind Supabase Repository implementation, and disable Demo Mode fallback in production builds.
