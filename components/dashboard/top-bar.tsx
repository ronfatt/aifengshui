"use client";

import { AlertCircle, ChevronRight, Coins, Sparkles, UserRound } from "lucide-react";
import { buildDailyFortuneMatrix } from "@/lib/daily-fortune-engine";
import type { MemberProfile } from "@/lib/member-profile";
import { isProfileReady, type DashboardModule } from "@/components/dashboard/shared";

export function DashboardTopBar({
  memberProfile,
  planName,
  pointBalance,
  onOpenModule
}: {
  memberProfile: MemberProfile;
  planName: string;
  pointBalance: number;
  onOpenModule: (module: DashboardModule) => void;
}) {
  const displayName = memberProfile.name?.trim() || "会员";
  const initial = displayName.slice(0, 1).toUpperCase();
  const dailyScore = buildDailyFortuneMatrix(memberProfile, planName).overall;

  return (
    <header className="sticky top-0 z-30 -mx-3 border-b border-white/10 bg-[#050607]/90 px-3 py-2.5 backdrop-blur-xl sm:static sm:mx-0 sm:rounded-2xl sm:border sm:bg-[#0D1012]/90 sm:px-5 sm:py-3.5 sm:shadow-[0_12px_32px_rgba(0,0,0,0.45)]">
      <div className="flex items-center justify-between gap-2.5">
        {/* Left: Avatar + Name + Tier */}
        <button
          type="button"
          onClick={() => onOpenModule("profile")}
          className="flex min-w-0 items-center gap-2.5 text-left transition active:scale-[0.98]"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full border border-[#C79A54]/50 bg-gradient-to-br from-[#1A1F24] to-[#080A0C] text-sm font-bold text-[#E8D4A8] shadow-[0_0_16px_rgba(199,154,84,0.2)]">
            {initial}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-bold text-white sm:text-base">{displayName}</span>
              <UserRound className="size-3.5 shrink-0 text-white/40" />
            </div>
            <span className="inline-block rounded-full border border-[#C79A54]/30 bg-[#C79A54]/10 px-2 py-0.5 text-[10px] font-semibold text-[#E8D4A8]">
              {planName}
            </span>
          </div>
        </button>

        {/* Right: Today Score + Points */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={() => onOpenModule("fortune")}
            className="flex items-center gap-1.5 rounded-xl border border-[#C79A54]/30 bg-[#14181D] px-2.5 py-1.5 transition hover:border-[#C79A54]/60 active:scale-95 sm:px-3"
            title="查看今日运势"
          >
            <Sparkles className="size-3.5 text-[#C79A54]" />
            <div className="text-left leading-tight">
              <span className="block text-[10px] text-white/55">今日运势</span>
              <span className="text-xs font-bold text-[#E8D4A8] sm:text-sm">{dailyScore} 分</span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenModule("wallet")}
            className="flex items-center gap-1.5 rounded-xl border border-[#04c9db]/35 bg-[#04c9db]/10 px-2.5 py-1.5 transition hover:border-[#04c9db]/60 active:scale-95 sm:px-3"
            title="进入钱包与报告"
          >
            <Coins className="size-3.5 text-[#04c9db]" />
            <div className="text-left leading-tight">
              <span className="block text-[10px] text-[#04c9db]/80">可用点数</span>
              <span className="text-xs font-bold text-white sm:text-sm">{pointBalance} 点</span>
            </div>
          </button>
        </div>
      </div>
    </header>
  );
}

export function ProfileCompletionAlert({
  memberProfile,
  onOpenProfile
}: {
  memberProfile: MemberProfile;
  onOpenProfile: () => void;
}) {
  if (isProfileReady(memberProfile)) {
    return null;
  }

  return (
    <div className="mt-3 flex items-center justify-between gap-3 rounded-2xl border border-[#C79A54]/40 bg-[#C79A54]/10 px-3.5 py-2.5 text-xs text-[#FFF0D0] sm:px-4">
      <div className="flex min-w-0 items-center gap-2">
        <AlertCircle className="size-4 shrink-0 text-[#C79A54]" />
        <p className="truncate font-medium">
          生辰资料尚未完善，补充后可解锁更精准的运势与报告。
        </p>
      </div>
      <button
        type="button"
        onClick={onOpenProfile}
        className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#C79A54] px-3 py-1.5 text-[11px] font-bold text-[#050607] transition active:scale-95"
      >
        去完善 <ChevronRight className="size-3.5" />
      </button>
    </div>
  );
}
