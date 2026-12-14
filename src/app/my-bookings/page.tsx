"use client";

import Link from "next/link";
import { Calendar, Clock } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact } from "@/utils/format";

export default function MyBookingsPage() {
  const bookings = useDemoStore((s) => s.bookings);
  const cancelBooking = useDemoStore((s) => s.cancelBooking);
  const rescheduleBooking = useDemoStore((s) => s.rescheduleBooking);

  return (
    <MemberShell>
      <SubPageHeader
        title="我的预约记录"
        backHref="/consultation"
        rightSlot={
          <Link href="/consultation" className="text-xs font-semibold text-fujing-btn">
            新建预约
          </Link>
        }
      />
      <div className="mx-auto max-w-2xl space-y-3 px-4 pt-4">
        {bookings.length === 0 ? (
          <div className="fujing-card py-14 text-center text-xs text-fujing-textMuted">
            暂无预约记录。
          </div>
        ) : (
          bookings.map((b) => (
            <div key={b.id} className="fujing-card space-y-2.5 p-4">
              <div className="flex items-center justify-between">
                <div className="font-serif text-base font-bold text-fujing-text">
                  {b.consultantName} · {b.serviceType}
                </div>
                <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-[11px] font-semibold text-fujing-btn">
                  {b.status}
                </span>
              </div>
              <div className="flex flex-wrap gap-3 text-xs text-fujing-textSecondary">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-brand-dark" /> {b.date}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brand-dark" /> {b.timeSlot}
                </span>
                <span>{b.mode}</span>
                <span className="font-inter font-semibold text-fujing-btn">
                  {formatRMCompact(b.priceSen)}
                </span>
              </div>
              {b.notes && <p className="text-xs text-fujing-textMuted">备注：{b.notes}</p>}
              {b.status !== "Cancelled" && (
                <div className="flex gap-2 border-t border-fujing-border/60 pt-2.5">
                  <button
                    type="button"
                    onClick={() => rescheduleBooking(b.id, "2026-12-28", "15:00")}
                    className="rounded-xl border border-fujing-border bg-fujing-surfaceSecondary px-3.5 py-1.5 text-xs font-semibold text-fujing-btn"
                  >
                    模拟改期
                  </button>
                  <button
                    type="button"
                    onClick={() => cancelBooking(b.id)}
                    className="rounded-xl border border-fujing-danger/30 px-3.5 py-1.5 text-xs font-semibold text-fujing-danger"
                  >
                    取消预约
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </MemberShell>
  );
}
