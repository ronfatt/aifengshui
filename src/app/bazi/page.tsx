"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

export default function BaziPage() {
  const member = useDemoStore((s) => s.member);
  const [birthDate, setBirthDate] = useState(member.birthDate || "1990-08-18");
  const [birthTime, setBirthTime] = useState(member.birthTime || "09:30");
  const [birthPlace, setBirthPlace] = useState(member.birthPlace || "Kuala Lumpur, Malaysia");
  const [timezone, setTimezone] = useState("Asia/Kuala_Lumpur");
  const [knowsTime, setKnowsTime] = useState(true);
  const [submitted, setSubmitted] = useState(false);

  return (
    <MemberShell>
      <SubPageHeader title="八字文化分析（示范版）" backHref="/home" />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <div className="flex items-start gap-2 rounded-2xl border border-brand-primary bg-brand-light/70 p-3.5 text-xs text-fujing-textSecondary">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-fujing-btn" />
          <span>
            Phase 1 示范提示：当前使用静态示范文化解读内容，未接入正式排盘算法前不声称生成精确命盘。所有内容仅供东方传统文化与生活娱乐参考。
          </span>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
          className="fujing-card space-y-3 p-5"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-fujing-textSecondary">出生日期</label>
              <input
                type="date"
                value={birthDate}
                onChange={(e) => setBirthDate(e.target.value)}
                className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fujing-textSecondary">出生时间</label>
              <input
                type="time"
                disabled={!knowsTime}
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs disabled:opacity-40"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-fujing-textSecondary">
            <input
              type="checkbox"
              checked={knowsTime}
              onChange={(e) => setKnowsTime(e.target.checked)}
              className="accent-[#006D82]"
            />
            知道准确出生时辰
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={birthPlace}
              onChange={(e) => setBirthPlace(e.target.value)}
              placeholder="出生地点"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
            />
            <input
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              placeholder="时区"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
            />
          </div>

          <button
            type="submit"
            className="fujing-btn-gradient min-h-[44px] w-full rounded-2xl text-sm font-semibold text-white"
          >
            查看传统文化示范解读
          </button>
        </form>

        {submitted && (
          <div className="fujing-card space-y-3 p-5">
            <h2 className="font-serif text-lg font-bold text-fujing-text">
              东方五行生活美学参考（示范内容）
            </h2>
            <p className="text-xs leading-relaxed text-fujing-textSecondary">
              提交资料：{birthDate} {knowsTime ? birthTime : "时辰未知"} · {birthPlace} ({timezone})
            </p>
            <div className="grid grid-cols-5 gap-2 text-center text-xs">
              {[
                ["木", "清雅舒展"],
                ["火", "温暖积极"],
                ["土", "稳重包容"],
                ["金", "条理清晰"],
                ["水", "灵动通达"]
              ].map(([el, note]) => (
                <div key={el} className="rounded-xl bg-fujing-surfaceSecondary p-2.5">
                  <div className="font-serif text-base font-bold text-fujing-btn">{el}</div>
                  <div className="mt-0.5 text-[10px] text-fujing-textMuted">{note}</div>
                </div>
              ))}
            </div>
            <p className="text-xs leading-relaxed text-fujing-textSecondary">
              生活建议：日常空间可选用浅青、米白与原木色系，保持书桌整洁与自然采光，定期参与静心香道或家居整理有助于舒缓节奏。
            </p>
          </div>
        )}
      </div>
    </MemberShell>
  );
}
