"use client";

import { use } from "react";
import Link from "next/link";
import { Clock, Star } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact } from "@/utils/format";

export default function ConsultantDetailPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const consultant = useDemoStore((s) => s.consultants.find((c) => c.id === id));

  if (!consultant) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="顾问简介" backHref="/consultation" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该顾问。</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title={consultant.name} backHref="/consultation" />
      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="fujing-card p-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-primary to-brand-dark font-serif text-2xl font-bold text-white">
              {consultant.avatarInitials}
            </div>
            <div>
              <h1 className="font-serif text-xl font-bold text-fujing-text">{consultant.name}</h1>
              <p className="text-xs text-fujing-textSecondary">{consultant.title}</p>
              <div className="mt-1 flex items-center gap-3 text-xs text-fujing-textMuted">
                <span className="inline-flex items-center gap-1 text-fujing-warning">
                  <Star className="h-3.5 w-3.5 fill-fujing-gold text-fujing-gold" />
                  {consultant.rating}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {consultant.durationMin} 分钟
                </span>
              </div>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-fujing-textSecondary">{consultant.bio}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {consultant.specialties.map((s) => (
              <span
                key={s}
                className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-fujing-btn"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-fujing-border pt-4">
            <div className="tabular-nums font-inter text-2xl font-bold text-fujing-btn">
              {formatRMCompact(consultant.priceSen)}
            </div>
            <Link
              href={`/consultation/${consultant.id}/booking`}
              className="fujing-btn-gradient rounded-2xl px-6 py-3 text-sm font-semibold text-white"
            >
              选择时段预约
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
