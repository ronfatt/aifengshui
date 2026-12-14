"use client";

import { useState } from "react";
import { CalendarCheck, CheckCircle2, Sparkles } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { getMalaysiaDateKey } from "@/utils/format";

export default function CheckInPage() {
  const checkedInDates = useDemoStore((s) => s.checkedInDates);
  const streak = useDemoStore((s) => s.checkInStreak);
  const points = useDemoStore((s) => s.member.points);
  const performCheckIn = useDemoStore((s) => s.performDailyCheckIn);

  const [feedback, setFeedback] = useState("");
  const todayMYT = getMalaysiaDateKey();
  const alreadyCheckedIn = checkedInDates.includes(todayMYT);

  const handleCheckIn = () => {
    const res = performCheckIn();
    setFeedback(res.message);
  };

  return (
    <MemberShell>
      <SubPageHeader title="每日签到" backHref="/home" />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <section className="fujing-primary-gradient rounded-[24px] border border-brand-primary p-6 text-center shadow-hero">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3 py-1 text-xs font-semibold text-fujing-btn">
            <Sparkles className="h-3.5 w-3.5 text-fujing-gold" />
            马来西亚时间 (Asia/Kuala_Lumpur) · {todayMYT}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-white/85 p-3.5">
            <div>
              <div className="text-[11px] text-fujing-textMuted">连续签到</div>
              <div className="mt-1 tabular-nums font-inter text-xl font-bold text-fujing-btn">
                {streak} 天
              </div>
            </div>
            <div>
              <div className="text-[11px] text-fujing-textMuted">累计签到</div>
              <div className="mt-1 tabular-nums font-inter text-xl font-bold text-fujing-text">
                {checkedInDates.length} 天
              </div>
            </div>
            <div>
              <div className="text-[11px] text-fujing-textMuted">当前福气值</div>
              <div className="mt-1 tabular-nums font-inter text-xl font-bold text-fujing-warning">
                {points.toLocaleString()}
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={alreadyCheckedIn}
            onClick={handleCheckIn}
            className="fujing-btn-gradient mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white shadow-sm disabled:opacity-55"
          >
            {alreadyCheckedIn ? (
              <>
                <CheckCircle2 className="h-4 w-4" /> 今日已签到
              </>
            ) : (
              <>
                <CalendarCheck className="h-4 w-4" /> 立即签到（+20 福气值）
              </>
            )}
          </button>
          {feedback && <p className="mt-2.5 text-xs font-medium text-fujing-text">{feedback}</p>}
        </section>

        {/* 7-Day Reward Strip */}
        <section className="fujing-card p-5">
          <h2 className="font-serif text-base font-semibold text-fujing-text">7 日连签礼遇</h2>
          <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => {
              const done = day <= streak;
              return (
                <div
                  key={day}
                  className={`rounded-xl border py-2.5 text-xs ${
                    done
                      ? "border-fujing-btn bg-brand-light font-bold text-fujing-btn"
                      : "border-fujing-border bg-fujing-bg text-fujing-textMuted"
                  }`}
                >
                  <div>D{day}</div>
                  <div className="mt-1 text-[10px]">+{day === 7 ? 80 : 20}</div>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-[11px] text-fujing-textMuted">
            注：福气值为会员互动积分，独立于现金钱包，不可直接默认兑换现金。
          </p>
        </section>
      </div>
    </MemberShell>
  );
}
