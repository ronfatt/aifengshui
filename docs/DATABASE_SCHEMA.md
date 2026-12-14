# FUJING 2.0 — Supabase PostgreSQL Database Architecture (Phase 2 Blueprint)

All tables use UUID primary keys, UTC timestamps (`created_at`, `updated_at`), integer `sen` (1 MYR = 100 sen) for monetary amounts, Row Level Security (RLS), and immutable audit/ledger records.

## Core Table Groups
1. **Identity & Membership**: `profiles`, `members`, `membership_tiers`, `member_memberships`, `member_roles`, `member_birth_profiles`, `member_addresses`
2. **Referral & Team (Unilevel Sponsorship Only)**: `referral_relationships` (cycle-guarded), `team_ranks`, `team_performance`, `promotion_codes`, `referral_clicks`
3. **Shop & Inventory**: `product_categories`, `products`, `product_variants`, `product_images`, `inventory_movements`
4. **Cart, Orders & Payments**: `carts`, `cart_items`, `orders`, `order_items`, `payments`, `refunds`, `shipments`
5. **Academy & Courses**: `courses`, `course_sessions`, `course_chapters`, `course_enrollments`, `course_progress`, `course_tickets`
6. **Consultations**: `consultants`, `consultation_services`, `consultation_slots`, `bookings`
7. **Immutable Wallet Ledger**: `wallet_accounts`, `wallet_transactions`, `ledger_entries` (append-only), `withdrawal_requests`, `bank_accounts`
8. **Versioned Commission Engine**: `commission_plans`, `commission_plan_versions`, `commission_rules`, `commission_events`, `commission_entries`, `commission_settlements`
9. **Engagement & System**: `points_accounts` (strictly separate from cash), `points_transactions`, `daily_checkins`, `wishes`, `fortune_content`, `coupons`, `member_coupons`, `favorites`, `notifications`, `announcements`, `promotion_materials`, `system_settings`, `audit_logs`
