"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCheck } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import type { NotificationCategory } from "@/types/domain";

const CATEGORIES: ("全部" | NotificationCategory)[] = [
  "全部",
  "系统通知",
  "订单通知",
  "佣金通知",
  "课程通知",
  "活动通知"
];

export default function NotificationsPage() {
  const notifications = useDemoStore((s) => s.notifications);
  const markRead = useDemoStore((s) => s.markNotificationRead);
  const markAllRead = useDemoStore((s) => s.markAllNotificationsRead);

  const [cat, setCat] = useState<"全部" | NotificationCategory>("全部");

  const filtered = useMemo(
    () => notifications.filter((n) => (cat === "全部" ? true : n.category === cat)),
    [notifications, cat]
  );

  return (
    <MemberShell>
      <SubPageHeader
        title="通知中心"
        backHref="/home"
        rightSlot={
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1 text-xs font-semibold text-fujing-btn"
          >
            <CheckCheck className="h-4 w-4" /> 全部已读
          </button>
        }
      />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold ${
                cat === c
                  ? "fujing-btn-gradient text-white"
                  : "border border-fujing-border bg-white text-fujing-textSecondary"
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="space-y-2.5">
          {filtered.map((n) => (
            <Link
              key={n.id}
              href={n.href}
              onClick={() => markRead(n.id)}
              className={`fujing-card block p-4 transition hover:border-brand-dark/40 ${
                !n.read ? "border-brand-dark/40 bg-brand-light/30" : ""
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {!n.read && <span className="h-2 w-2 rounded-full bg-fujing-danger" />}
                  <span className="rounded-full bg-fujing-surfaceSecondary px-2 py-0.5 text-[10px] font-semibold text-fujing-btn">
                    {n.category}
                  </span>
                </div>
                <span className="text-[11px] text-fujing-textMuted">{n.createdAt}</span>
              </div>
              <h3 className="mt-2 text-sm font-semibold text-fujing-text">{n.title}</h3>
              <p className="mt-1 text-xs text-fujing-textSecondary">{n.body}</p>
            </Link>
          ))}
        </div>
      </div>
    </MemberShell>
  );
}
