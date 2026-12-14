"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact } from "@/utils/format";

export default function ConsultationBookingPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const consultant = useDemoStore((s) => s.consultants.find((c) => c.id === id));
  const createBooking = useDemoStore((s) => s.createBooking);

  const [serviceType, setServiceType] = useState(consultant?.specialties[0] || "居家风水");
  const [mode, setMode] = useState<"线上咨询" | "线下咨询">(consultant?.modes[0] || "线上咨询");
  const [date, setDate] = useState("2026-12-24");
  const [timeSlot, setTimeSlot] = useState(consultant?.availableSlots[0] || "14:00");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");

  if (!consultant) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="预约咨询" backHref="/consultation" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该顾问。</div>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = createBooking({
      consultantId: consultant.id,
      serviceType,
      mode,
      date,
      timeSlot,
      notes
    });
    if (!res.ok) {
      setError(res.error || "预约失败");
      return;
    }
    router.push("/my-bookings");
  };

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title={`预约 · ${consultant.name}`} backHref={`/consultation/${consultant.id}`} />
      <main className="mx-auto max-w-xl px-4 pt-4">
        <form onSubmit={handleSubmit} className="fujing-card space-y-4 p-5">
          <div>
            <label className="text-xs font-semibold text-fujing-text">咨询服务项目</label>
            <div className="mt-2 flex flex-wrap gap-2">
              {consultant.specialties.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => setServiceType(sp)}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold ${
                    serviceType === sp
                      ? "border-fujing-btn bg-brand-light text-fujing-btn"
                      : "border-fujing-border bg-white text-fujing-textSecondary"
                  }`}
                >
                  {sp}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-fujing-text">咨询方式</label>
            <div className="mt-2 flex gap-2">
              {consultant.modes.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMode(m)}
                  className={`flex-1 rounded-xl border py-2.5 text-xs font-semibold ${
                    mode === m
                      ? "border-fujing-btn bg-brand-light text-fujing-btn"
                      : "border-fujing-border bg-white text-fujing-textSecondary"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-fujing-text">预约日期</label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-11 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-sm"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-fujing-text">可选时段（防重复预约）</label>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {consultant.availableSlots.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setTimeSlot(slot)}
                  className={`rounded-xl border py-2.5 font-inter text-xs font-semibold ${
                    timeSlot === slot
                      ? "fujing-btn-gradient border-transparent text-white"
                      : "border-fujing-border bg-white text-fujing-textSecondary"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="补充咨询背景（如户型方向、想了解的问题等，选填）"
            className="w-full rounded-xl border border-fujing-border bg-fujing-bg p-3 text-xs"
          />

          {error && (
            <div className="rounded-xl bg-fujing-danger/10 p-3 text-xs font-medium text-fujing-danger">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-fujing-border pt-3">
            <div>
              <div className="text-[11px] text-fujing-textMuted">咨询费用（Demo 模拟）</div>
              <div className="tabular-nums font-inter text-xl font-bold text-fujing-btn">
                {formatRMCompact(consultant.priceSen)}
              </div>
            </div>
            <button
              type="submit"
              className="fujing-btn-gradient min-h-[46px] rounded-2xl px-7 text-sm font-semibold text-white"
            >
              确认预约
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
