"use client";

import { useState } from "react";
import { Sparkles } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { getMalaysiaDateKey } from "@/utils/format";

const BLESSING_CARDS = [
  "清风徐来，顺遂安康，今日所行皆有贵人相助。",
  "心定气闲，细水长流，稳步积累自有丰厚回报。",
  "和气生财，广结善缘，温柔坚定必得美满回响。"
];

export default function FortuneGodPage() {
  const lastBlessingDate = useDemoStore((s) => s.lastBlessingDate);
  const claimDailyBlessing = useDemoStore((s) => s.claimDailyBlessing);
  const [cardText, setCardText] = useState(BLESSING_CARDS[0]);
  const [statusMsg, setStatusMsg] = useState("");

  const today = getMalaysiaDateKey();
  const claimed = lastBlessingDate === today;

  const handleClaim = () => {
    const pick = BLESSING_CARDS[Math.floor(Math.random() * BLESSING_CARDS.length)];
    setCardText(pick);
    const res = claimDailyBlessing();
    setStatusMsg(res.message);
  };

  return (
    <MemberShell>
      <SubPageHeader title="财神每日祝福" backHref="/home" />
      <div className="mx-auto max-w-md space-y-5 px-4 pt-5 text-center">
        <div className="fujing-primary-gradient relative overflow-hidden rounded-[26px] border border-brand-primary p-6 shadow-hero">
          <div className="mx-auto h-52 w-52 animate-float-gentle overflow-hidden rounded-[28px] border-4 border-white shadow-card">
            <img
              src="/assets/mascots/fortune-god-3d.jpg"
              alt="3D 财神爷"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="mt-4 font-calligraphy text-3xl text-fujing-text">和气生财 · 福泽绵长</h1>
          <div className="mt-3 rounded-2xl bg-white/88 p-4 text-sm leading-relaxed text-fujing-text shadow-sm">
            「{cardText}」
          </div>
          <button
            type="button"
            disabled={claimed}
            onClick={handleClaim}
            className="fujing-btn-gradient mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white shadow-sm disabled:opacity-55"
          >
            <Sparkles className="h-4 w-4 text-fujing-goldLight" />
            {claimed ? "今日祝福卡已领取" : "领取今日文化祝福卡 (+10 福气值)"}
          </button>
          {statusMsg && <p className="mt-2 text-xs text-fujing-textSecondary">{statusMsg}</p>}
        </div>
      </div>
    </MemberShell>
  );
}
