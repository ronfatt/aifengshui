"use client";

import { CalendarDays, ChevronRight } from "lucide-react";
import { getAutoLunarDateText, getMingliCalendar } from "@/lib/mingli-calendar";
import type { SavedReport } from "@/components/dashboard/report-helpers";
import type { MemberProfile } from "@/lib/member-profile";
import type { MembershipTier, PartnerPackage } from "@/lib/types";
import type { DailyFortuneMatrix } from "@/lib/daily-fortune-engine";

export type DashboardModule =
  | "divination"
  | "ai"
  | "fortune"
  | "sigil"
  | "wallet"
  | "invite"
  | "team"
  | "partner"
  | "profile";

export type DashboardTab = "divination" | "ai" | "fortune" | "sigil" | "wallet";

export const partnerPackageLabels: Record<PartnerPackage, string> = {
  none: "未购买创业配套",
  startup_8888: "RM9,800 创业启动包",
  partner_16888: "RM16,800 事业合伙人",
  regional_38888: "RM38,000 区域代理商"
};

export const membershipTiers: {
  id: MembershipTier;
  name: string;
  price: string;
  positioning: string;
  aiMode: string;
  dataDepth: string;
  features: string[];
  locked?: string[];
}[] = [
  {
    id: "free",
    name: "Free 免费版",
    price: "RM0",
    positioning: "情绪晴雨表",
    aiMode: "低算力 · 静态短句库",
    dataDepth: "注册赠 50 点",
    features: ["50 点起始体验额度", "今日财运/事业/人缘星级", "一句话宜忌", "每日打卡", "基础收藏"],
    locked: ["每周运势", "AI 深度解析", "流月/流年战略"]
  },
  {
    id: "tactical",
    name: "进阶会员版",
    price: "RM29/月",
    positioning: "紫微 + 梅花战术指南",
    aiMode: "中算力 · 紫微矩阵 + 梅花象意",
    dataDepth: "每月 1,200 点 + 每日/每周 AI 解读",
    features: ["每月 1,200 点", "每日/每周运势", "紫微 + 梅花双引擎", "幸运色与贵人方", "谈判时辰", "报告中心"],
    locked: ["流月/流年", "战略顾问问答", "商业策略报告"]
  },
  {
    id: "strategic",
    name: "高阶战略版",
    price: "RM49/月",
    positioning: "紫微 + 梅花私人顾问",
    aiMode: "高算力 · 紫微/梅花 + 本命/流年/流月/流日",
    dataDepth: "每月 3,000 点 + 全周期趋势",
    features: ["每月 3,000 点", "流月/流年趋势", "梅花易数即时决策", "战略顾问 AI 对话", "化解与布局建议", "商业五行策略", "高级报告额度"]
  }
];

export const creditSourceLabels: Record<string, string> = {
  admin_adjustment: "后台调整",
  ai_chat: "AI 问答",
  bazi_destiny_report: "八字报告",
  course_bonus: "课程赠点",
  credit_topup: "点数充值",
  divination_checkin_reward: "问卦打卡",
  general_report_generation: "综合报告",
  hexagram64: "64卦一字",
  integrated_destiny_report: "综合命理报告",
  jiuyun_oracle: "九运策局",
  meihua_divination_report: "梅花报告",
  member_reward: "会员奖励",
  member_usage: "会员功能",
  numerology_life_path_report: "数字命理报告",
  product_bonus: "产品赠点",
  referral_reward: "推荐奖励",
  report_generation: "AI 报告",
  report_generation_refund: "报告退款",
  sigil: "Sigil 符印",
  ziwei_destiny_report: "紫微报告"
};

export function formatCreditSource(source: string) {
  return (
    creditSourceLabels[source] ||
    source
      .split("_")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ")
  );
}

export function formatCreditAmount(amount: number) {
  return `${amount > 0 ? "+" : ""}${amount.toLocaleString("en-US")} 点`;
}

export function formatCreditRecordTime(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleString("zh-CN", { hour12: false });
}


export type CreditHistoryRecord = {
  id: string;
  amount: number;
  source: string;
  description: string;
  createdAt: string;
};

type IntegratedAiContent = Pick<SavedReport, "summary" | "sections"> & {
  scores?: Record<string, number>;
  actions?: Record<string, string[]>;
};

export type DailyFortuneResponse = {
  configured: boolean;
  model: string;
  fallbackUsed?: boolean;
  reading: string;
  matrix: DailyFortuneMatrix;
};


export const placeholderBirthDates = new Set(["2000-01-01"]);
export const placeholderBirthTimes = new Set(["08:30", "08:30 AM", "--:--"]);

export function parseHourFromTime(time?: string) {
  const trimmed = (time || "").trim();

  if (!trimmed) {
    return null;
  }

  const amPmMatch = trimmed.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(AM|PM)$/i);
  if (amPmMatch) {
    let hour = Number(amPmMatch[1]);
    const period = amPmMatch[3].toUpperCase();

    if (period === "PM" && hour < 12) hour += 12;
    if (period === "AM" && hour === 12) hour = 0;

    return hour;
  }

  const match = trimmed.match(/^(\d{1,2})(?::\d{2})?/);
  if (!match) {
    return null;
  }

  const hour = Number(match[1]);
  return Number.isFinite(hour) ? hour : null;
}

export function getChineseHourBranch(time?: string) {
  const hour = parseHourFromTime(time);

  if (hour === null) {
    return "时辰未填写";
  }

  if (hour >= 23 || hour < 1) return "子时";
  if (hour < 3) return "丑时";
  if (hour < 5) return "寅时";
  if (hour < 7) return "卯时";
  if (hour < 9) return "辰时";
  if (hour < 11) return "巳时";
  if (hour < 13) return "午时";
  if (hour < 15) return "未时";
  if (hour < 17) return "申时";
  if (hour < 19) return "酉时";
  if (hour < 21) return "戌时";
  return "亥时";
}

export function normalizeDateForInput(date?: string) {
  const trimmed = (date || "").trim();

  if (!trimmed) {
    return "";
  }

  const slashMatch = trimmed.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (slashMatch) {
    const [, day, month, year] = slashMatch;
    return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  }

  return trimmed;
}

export function buildLocalDate(birthDate?: string, birthTime?: string) {
  const normalizedDate = normalizeDateForInput(birthDate);
  const [year, month, day] = normalizedDate.split("-").map(Number);

  if (!year || !month || !day) {
    return null;
  }

  const hour = parseHourFromTime(birthTime) ?? 12;
  const minuteMatch = (birthTime || "").match(/:(\d{2})/);
  const minute = minuteMatch ? Number(minuteMatch[1]) : 0;

  return new Date(year, month - 1, day, hour, minute);
}

export function getAutoLunarDate(birthDate?: string, birthTime?: string, calendarType: "Gregorian" | "Lunar" = "Gregorian") {
  return getAutoLunarDateText(birthDate, birthTime, calendarType);
}

export function attachLunarFields<T extends { birthDate: string; birthTime: string; calendarType?: "Gregorian" | "Lunar"; lunarDate?: string; birthHourBranch?: string }>(input: T): T {
  const birthDate = normalizeDateForInput(input.birthDate);
  const birthTime = input.birthTime;
  const calendarType = input.calendarType || "Gregorian";

  return {
    ...input,
    birthDate,
    lunarDate: getAutoLunarDate(birthDate, birthTime, calendarType),
    birthHourBranch: getMingliCalendar(birthDate, birthTime, calendarType)?.birthHourBranch || getChineseHourBranch(birthTime)
  };
}

export function preferProfileDate(current: string, profileValue: string) {
  const normalizedCurrent = normalizeDateForInput(current);
  const normalizedProfile = normalizeDateForInput(profileValue);

  if (!normalizedProfile) {
    return normalizedCurrent;
  }

  if (!normalizedCurrent || placeholderBirthDates.has(normalizedCurrent)) {
    return normalizedProfile;
  }

  return normalizedCurrent;
}

export function preferProfileTime(current: string, profileValue: string) {
  if (!profileValue) {
    return current;
  }

  if (!current || placeholderBirthTimes.has(current)) {
    return profileValue;
  }

  return current;
}


export function isProfileReady(profile: MemberProfile) {
  return Boolean(
    profile.name &&
      profile.name !== "未填写" &&
      profile.birthDate &&
      profile.birthDate !== "2000-01-01" &&
      profile.gender &&
      profile.gender !== "未填写"
  );
}


export function EmptyStateCard({
  icon: Icon,
  title,
  desc,
  action,
  onAction
}: {
  icon: typeof CalendarDays;
  title: string;
  desc: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#C79A54]/45 bg-gradient-to-br from-white to-[#F5FAFA] p-5 text-center shadow-[0_14px_34px_rgba(6,63,74,0.06)]">
      <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#DDEFF2] text-[#063F4A] text-[#0F172A] font-bold">
        <Icon className="size-5" />
      </span>
      <h3 className="mt-4 font-semibold text-[#063F4A] text-[#0F172A] font-bold">{title}</h3>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#334155] font-medium">{desc}</p>
      {action && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 inline-flex items-center gap-1 rounded-full bg-[#063F4A] px-4 py-2 text-sm font-semibold text-white"
        >
          {action} <ChevronRight className="size-4" />
        </button>
      ) : null}
    </div>
  );
}



export function ScoreRing({ score, label, desc }: { score: number; label: string; desc: string }) {
  return (
    <div className="grid place-items-center">
      <div
        className="grid size-40 place-items-center rounded-full shadow-[0_0_30px_rgba(199,154,84,0.35)]"
        style={{ background: `conic-gradient(#C79A54 ${score * 3.6}deg, rgba(255,255,255,0.1) 0deg)` }}
      >
        <div className="grid size-32 place-items-center rounded-full border border-[#E8D4A8]/40 bg-[#080A0C] text-center shadow-inner">
          <span className="font-serif text-5xl font-black gold-gradient-text text-[#0F172A] font-bold">{score}</span>
          <span className="-mt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-white/85 font-medium">{label}</span>
        </div>
      </div>
      <p className="mt-3 text-center text-sm font-bold text-[#04c9db]">{desc}</p>
    </div>
  );
}
