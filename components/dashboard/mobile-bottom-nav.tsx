"use client";

import { Bot, CalendarDays, Flame, Sparkles, WalletCards } from "lucide-react";
import type { DashboardModule, DashboardTab } from "@/components/dashboard/shared";

const navTabs: {
  id: DashboardTab;
  label: string;
  shortLabel: string;
  icon: typeof Flame;
}[] = [
  { id: "divination", label: "九运策局", shortLabel: "策局", icon: Flame },
  { id: "ai", label: "AI 命理师", shortLabel: "AI 命理", icon: Bot },
  { id: "fortune", label: "今日运势", shortLabel: "运势", icon: CalendarDays },
  { id: "sigil", label: "Sigil 符印", shortLabel: "符印", icon: Sparkles },
  { id: "wallet", label: "钱包与报告", shortLabel: "我的", icon: WalletCards }
];

function resolveActiveTab(activeModule: DashboardModule): DashboardTab {
  if (activeModule === "invite" || activeModule === "team" || activeModule === "partner" || activeModule === "profile") {
    return "wallet";
  }
  return activeModule;
}

export function DesktopTabBar({
  activeModule,
  onSelectTab
}: {
  activeModule: DashboardModule;
  onSelectTab: (tab: DashboardTab) => void;
}) {
  const currentTab = resolveActiveTab(activeModule);

  return (
    <nav className="mt-4 hidden items-center gap-2 rounded-2xl border border-white/10 bg-[#0D1012]/80 p-1.5 backdrop-blur-md sm:flex">
      {navTabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = currentTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onSelectTab(tab.id)}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
              isActive
                ? "bg-gradient-to-r from-[#C79A54]/25 to-[#C79A54]/10 text-[#FFF0D0] border border-[#C79A54]/45 shadow-[0_0_16px_rgba(199,154,84,0.18)]"
                : "text-white/65 hover:bg-white/5 hover:text-white border border-transparent"
            }`}
          >
            <Icon className={`size-4 ${isActive ? "text-[#C79A54]" : "text-white/55"}`} />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function MobileBottomNav({
  activeModule,
  onSelectTab
}: {
  activeModule: DashboardModule;
  onSelectTab: (tab: DashboardTab) => void;
}) {
  const currentTab = resolveActiveTab(activeModule);

  return (
    <nav
      aria-label="会员功能底部导航"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-white/10 bg-[#080A0C]/95 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5 backdrop-blur-2xl shadow-[0_-10px_30px_rgba(0,0,0,0.85)] sm:hidden"
    >
      <div className="mx-auto grid max-w-md grid-cols-5 items-center gap-1">
        {navTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 py-1 transition active:scale-95 ${
                isActive
                  ? "bg-[#C79A54]/15 text-[#FFF0D0]"
                  : "text-white/55 hover:text-white/85"
              }`}
            >
              <Icon className={`size-5 ${isActive ? "text-[#C79A54]" : ""}`} />
              <span className={`text-[10px] font-semibold leading-tight ${isActive ? "text-[#E8D4A8]" : ""}`}>
                {tab.shortLabel}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
