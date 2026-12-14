"use client";

import Link from "next/link";
import { CalendarClock, Clock, Star } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact } from "@/utils/format";

export default function ConsultationPage() {
  const consultants = useDemoStore((s) => s.consultants);

  return (
    <MemberShell>
      <SubPageHeader
        title="命理师预约"
        backHref="/home"
        rightSlot={
          <Link
            href="/my-bookings"
            className="inline-flex items-center gap-1 rounded-full bg-brand-light px-3 py-1.5 text-xs font-semibold text-fujing-btn"
          >
            <CalendarClock className="h-3.5 w-3.5" /> 我的预约
          </Link>
        }
      />

      <div className="space-y-4 px-4 pt-4 lg:px-8">
        <div className="grid gap-3 md:grid-cols-2">
          {consultants.map((c) => (
            <div key={c.id} className="fujing-card flex flex-col justify-between p-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-primary to-brand-dark font-serif text-xl font-bold text-white shadow-sm">
                  {c.avatarInitials}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-serif text-base font-bold text-fujing-text">{c.name}</h2>
                    <span className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-warning">
                      <Star className="h-3.5 w-3.5 fill-fujing-gold text-fujing-gold" />
                      {c.rating}
                    </span>
                  </div>
                  <p className="text-xs text-fujing-textSecondary">{c.title}</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {c.specialties.map((sp) => (
                      <span
                        key={sp}
                        className="rounded-full bg-fujing-surfaceSecondary px-2.5 py-0.5 text-[10px] font-semibold text-fujing-btn"
                      >
                        {sp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-fujing-border/60 pt-3">
                <div>
                  <span className="tabular-nums font-inter text-base font-bold text-fujing-btn">
                    {formatRMCompact(c.priceSen)}
                  </span>
                  <span className="ml-2 inline-flex items-center gap-1 text-[11px] text-fujing-textMuted">
                    <Clock className="h-3 w-3" /> {c.durationMin} 分钟
                  </span>
                </div>
                <div className="flex gap-2">
                  <Link
                    href={`/consultation/${c.id}`}
                    className="rounded-xl border border-fujing-border px-3 py-2 text-xs font-semibold text-fujing-textSecondary"
                  >
                    简介
                  </Link>
                  <Link
                    href={`/consultation/${c.id}/booking`}
                    className="fujing-btn-gradient rounded-xl px-4 py-2 text-xs font-semibold text-white"
                  >
                    立即预约
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MemberShell>
  );
}
