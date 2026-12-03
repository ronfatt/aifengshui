"use client";

import { useEffect, useState } from "react";
import {
  Archive,
  CheckCircle2,
  Coins,
  CreditCard,
  Download,
  Eye,
  FileText,
  Sparkles,
  ChevronRight,
  LockKeyhole,
  WalletCards
} from "lucide-react";
import { StatusPill } from "@/components/shell";
import { reportTypes } from "@/lib/data";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { emptyMemberProfile, type MemberProfile } from "@/lib/member-profile";
import type { BaziAnalysis } from "@/lib/bazi-engine";
import type { MembershipTier } from "@/lib/types";
import {
  attachLunarFields,
  formatCreditAmount,
  formatCreditRecordTime,
  formatCreditSource,
  membershipTiers,
  preferProfileDate,
  preferProfileTime,
  EmptyStateCard,
  getAutoLunarDate,
  getChineseHourBranch,
  type CreditHistoryRecord
} from "@/components/dashboard/shared";
import {
  type BaziReportInput,
  type IntegratedReportInput,
  type MeihuaReportInput,
  type NumerologyReportInput,
  type ReportDemandPreset,
  type ReportSubjectProfile,
  type SavedReport,
  type IntegratedAiContent,
  type ZiweiChartSnapshot,
  type ZiweiReportInput,
  meihuaCategoryLabels,
  normalizedReportContent,
  reportSubjectName,
  applySubjectProfileToIntegratedInput,
  baziReportCost,
  createBaziDestinyReport,
  createIntegratedDestinyReport,
  createMeihuaDivinationReport,
  createNumerologyLifePathReport,
  createSavedReport,
  createZiweiDestinyReport,
  defaultBaziReportInput,
  defaultIntegratedReportInput,
  defaultMeihuaReportInput,
  defaultNumerologyReportInput,
  defaultZiweiReportInput,
  downloadReport,
  downloadReportJpg,
  downloadReportSvg,
  focusForGeneralReport,
  generalReportInputFromMember,
  integratedReportCost,
  meihuaReportCost,
  numerologyReportCost,
  questionCategoryForGeneralReport,
  questionForGeneralReport,
  reportContent,
  reportProfileStorageKey,
  reportStorageKey,
  subjectProfileFromIntegratedInput,
  ziweiReportCost
} from "@/components/dashboard/report-helpers";
import { useCreditConfirm } from "@/components/dashboard/credit-confirm-sheet";
import {
  BaziReportPanel,
  CreditPreview,
  FullReportView,
  IntegratedReportPanel,
  MeihuaReportPanel,
  NumerologyReportPanel,
  ZiweiReportPanel
} from "@/components/dashboard/report-panels";

const demandReportCards: {
  title: string;
  desc: string;
  cost: string;
  preset: ReportDemandPreset;
}[] = [
  {
    title: "事业方向报告",
    desc: "适合换工作、创业、合作前判断方向。",
    cost: "消耗 680 点",
    preset: {
      title: "事业方向报告",
      focus: "career",
      questionCategory: "career",
      specificQuestion: "我接下来事业方向应该如何选择？目前适合换工作、创业、合作，还是先稳定累积？",
      message: "已预设事业方向报告：系统会以综合命理合参生成事业节奏、机会、风险与行动建议。"
    }
  },
  {
    title: "财运趋势报告",
    desc: "整理收入模式、现金流、风险与机会。",
    cost: "消耗 680 点",
    preset: {
      title: "财运趋势报告",
      focus: "wealth",
      questionCategory: "wealth",
      specificQuestion: "我近期财运趋势如何？收入、现金流、投资和合作收款有什么需要注意？",
      message: "已预设财运趋势报告：系统会重点分析现金流、机会窗口、破财风险与通关建议。"
    }
  },
  {
    title: "感情关系报告",
    desc: "分析关系模式、沟通卡点与相处建议。",
    cost: "消耗 680 点",
    preset: {
      title: "感情关系报告",
      focus: "relationship",
      questionCategory: "relationship",
      specificQuestion: "我目前的感情关系模式、沟通卡点和下一步处理方式是什么？",
      message: "已预设感情关系报告：系统会重点分析关系模式、沟通节奏与修复建议。"
    }
  },
  {
    title: "年度运势报告",
    desc: "看未来一年节奏、关键月份与避险提醒。",
    cost: "消耗 680 点",
    preset: {
      title: "年度运势报告",
      focus: "yearly luck",
      questionCategory: "business",
      specificQuestion: "请分析我未来一年的整体节奏、关键月份、事业财运机会与需要避开的风险。",
      message: "已预设年度运势报告：系统会重点看未来一年节奏、关键月份与避险行动。"
    }
  },
  {
    title: "综合命理报告",
    desc: "适合第一次全面了解自己的人。",
    cost: "消耗 680 点",
    preset: {
      title: "综合命理报告",
      focus: "business",
      questionCategory: "business",
      specificQuestion: "请综合分析我的人生优势、事业财运、关系模式、风险点、通关方式和长期行动方向。",
      message: "已预设综合命理报告：系统会融合四大命理底层分析，输出完整个人策略。"
    }
  }
];

export function MembershipPlanPanel({
  currentTier,
  isStartingPayment,
  onRequestUpgrade
}: {
  currentTier: MembershipTier;
  isStartingPayment: boolean;
  onRequestUpgrade: (tier: MembershipTier) => void;
}) {
  const activeTier = membershipTiers.find((tier) => tier.id === currentTier) || membershipTiers[1];
  const tierRank: Record<MembershipTier, number> = { free: 0, tactical: 1, strategic: 2 };
  const upgradeOptions = membershipTiers.filter((tier) => tierRank[tier.id] > tierRank[currentTier]);
  const visibleFeatures = activeTier.features.slice(0, 3);

  return (
    <section className="mt-4 rounded border border-white/10 bg-[#0D1012]/90 p-4 shadow-sm">
      <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Current Plan</p>
            <StatusPill>{activeTier.name}</StatusPill>
          </div>
          <h2 className="mt-2 text-xl font-semibold text-[#E8D4A8]">{activeTier.positioning}</h2>
          <p className="mt-1 text-sm leading-6 text-white/75 font-medium">
            {activeTier.dataDepth}。{currentTier === "free" ? "升级后可解锁 AI 深度解读、每周/月趋势和高级报告额度。" : "当前方案已按付款结果锁定，升级会由支付成功后自动开通。"}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {visibleFeatures.map((feature) => (
              <span key={feature} className="rounded-full bg-[#C79A54]/15 px-3 py-1 text-xs font-semibold text-[#E8D4A8]">
                {feature}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-2 lg:justify-end">
          {upgradeOptions.length ? upgradeOptions.map((tier) => (
            <button
              key={tier.id}
              type="button"
              disabled={isStartingPayment}
              onClick={() => onRequestUpgrade(tier.id)}
              className={tier.id === "strategic" ? "inline-flex items-center gap-2 rounded bg-[#063F4A] px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60" : "inline-flex items-center gap-2 rounded border border-[#063F4A]/15 bg-[#C79A54]/15 px-4 py-2.5 text-sm font-semibold text-[#E8D4A8] disabled:cursor-not-allowed disabled:opacity-60"}
            >
              {isStartingPayment ? "创建付款中..." : tier.id === "tactical" ? "升级进阶版" : "升级高阶版"} <CreditCard className="size-4" />
            </button>
          )) : (
            <span className="rounded bg-[#063F4A] px-4 py-2.5 text-sm font-semibold text-white">已是最高会员方案</span>
          )}
        </div>
      </div>
    </section>
  );
}


export function WalletAndReports({
  currentTier,
  memberProfile,
  points,
  hasPartnerAccess,
  onCreditBalanceChange,
  reportPreset
}: {
  currentTier: MembershipTier;
  memberProfile: MemberProfile;
  points: number;
  hasPartnerAccess: boolean;
  onCreditBalanceChange: (nextBalance: number) => void;
  reportPreset?: ReportDemandPreset | null;
}) {
  const { requestConfirm } = useCreditConfirm();
  const [savedReports, setSavedReports] = useState<SavedReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<SavedReport | null>(null);
  const [isFullReportOpen, setIsFullReportOpen] = useState(false);
  const [reportMessage, setReportMessage] = useState("生成后的报告会自动保存，之后可随时找回。");
  const [creditHistory, setCreditHistory] = useState<CreditHistoryRecord[]>([]);
  const [creditHistoryMessage, setCreditHistoryMessage] = useState("点数流水会显示报告、AI 问答、问卦、符印、奖励和充值记录。");
  const [baziActionMessage, setBaziActionMessage] = useState("填写资料后即可生成，报告会自动保存。");
  const [isGeneratingBazi, setIsGeneratingBazi] = useState(false);
  const [baziInput, setBaziInput] = useState<BaziReportInput>(() => defaultBaziReportInput(memberProfile));
  const [meihuaActionMessage, setMeihuaActionMessage] = useState("输入问题后即可起卦生成完整报告。");
  const [isGeneratingMeihua, setIsGeneratingMeihua] = useState(false);
  const [meihuaInput, setMeihuaInput] = useState<MeihuaReportInput>(() => defaultMeihuaReportInput(memberProfile));
  const [ziweiActionMessage, setZiweiActionMessage] = useState("填写资料后即可生成紫微斗数命盘。");
  const [isGeneratingZiwei, setIsGeneratingZiwei] = useState(false);
  const [ziweiInput, setZiweiInput] = useState<ZiweiReportInput>(() => defaultZiweiReportInput(memberProfile));
  const [numerologyActionMessage, setNumerologyActionMessage] = useState("填写资料后即可生成数字命理完整报告。");
  const [isGeneratingNumerology, setIsGeneratingNumerology] = useState(false);
  const [numerologyInput, setNumerologyInput] = useState<NumerologyReportInput>(() => defaultNumerologyReportInput(memberProfile));
  const [integratedActionMessage, setIntegratedActionMessage] = useState("可使用已保存会员资料，也可以为客户临时填写一组新资料。");
  const [isGeneratingIntegrated, setIsGeneratingIntegrated] = useState(false);
  const [integratedInput, setIntegratedInput] = useState<IntegratedReportInput>(() => defaultIntegratedReportInput(memberProfile));
  const [isIntegratedFormOpen, setIsIntegratedFormOpen] = useState(false);
  const [savedSubjectProfiles, setSavedSubjectProfiles] = useState<ReportSubjectProfile[]>([]);
  const [selectedPaidReport, setSelectedPaidReport] = useState<"integrated" | "bazi" | "ziwei" | "meihua" | "numerology">("integrated");
  const [generatingReportTitle, setGeneratingReportTitle] = useState("");
  const [reportStep, setReportStep] = useState<1 | 2 | 3>(1);
  const [walletTab, setWalletTab] = useState<"generate" | "archive" | "credits">("generate");
  const activeTier = membershipTiers.find((tier) => tier.id === currentTier) || membershipTiers[1];
  const strategicReportTitles = new Set(["流年报告", "开业择日报告", "公司风水初步分析报告"]);
  const mobileStepClass = (step: 1 | 2 | 3) => (reportStep === step ? "block" : "hidden xl:block");

  async function getMemberAccessToken() {
    const supabase = createBrowserSupabaseClient();

    if (!supabase) {
      return "";
    }

    const {
      data: { session }
    } = await supabase.auth.getSession();

    return session?.access_token || "";
  }

  useEffect(() => {
    setBaziInput((current) => ({
      ...current,
      fullName: !current.fullName || current.fullName === emptyMemberProfile.name ? memberProfile.name : current.fullName,
      gender: !current.gender || current.gender === emptyMemberProfile.gender ? memberProfile.gender : current.gender,
      birthDate: preferProfileDate(current.birthDate, memberProfile.birthDate),
      birthTime: preferProfileTime(current.birthTime, memberProfile.birthTime),
      birthLocation: !current.birthLocation || current.birthLocation === emptyMemberProfile.region ? memberProfile.region : current.birthLocation,
      lunarDate: getAutoLunarDate(preferProfileDate(current.birthDate, memberProfile.birthDate), preferProfileTime(current.birthTime, memberProfile.birthTime), current.calendarType),
      birthHourBranch: getChineseHourBranch(preferProfileTime(current.birthTime, memberProfile.birthTime))
    }));
    setMeihuaInput((current) => ({
      ...current,
      fullName: !current.fullName || current.fullName === emptyMemberProfile.name ? memberProfile.name : current.fullName,
      gender: !current.gender || current.gender === emptyMemberProfile.gender ? memberProfile.gender : current.gender,
      birthDate: preferProfileDate(current.birthDate, memberProfile.birthDate),
      birthTime: preferProfileTime(current.birthTime, memberProfile.birthTime),
      birthLocation: !current.birthLocation || current.birthLocation === emptyMemberProfile.region ? memberProfile.region : current.birthLocation,
      lunarDate: getAutoLunarDate(preferProfileDate(current.birthDate, memberProfile.birthDate), preferProfileTime(current.birthTime, memberProfile.birthTime)),
      birthHourBranch: getChineseHourBranch(preferProfileTime(current.birthTime, memberProfile.birthTime))
    }));
    setZiweiInput((current) => ({
      ...current,
      fullName: !current.fullName || current.fullName === emptyMemberProfile.name ? memberProfile.name : current.fullName,
      gender: !current.gender || current.gender === emptyMemberProfile.gender ? memberProfile.gender : current.gender,
      birthDate: preferProfileDate(current.birthDate, memberProfile.birthDate),
      birthTime: preferProfileTime(current.birthTime, memberProfile.birthTime),
      birthLocation: !current.birthLocation || current.birthLocation === emptyMemberProfile.region ? memberProfile.region : current.birthLocation,
      lunarDate: getAutoLunarDate(preferProfileDate(current.birthDate, memberProfile.birthDate), preferProfileTime(current.birthTime, memberProfile.birthTime), current.calendarType),
      birthHourBranch: getChineseHourBranch(preferProfileTime(current.birthTime, memberProfile.birthTime))
    }));
    setNumerologyInput((current) => ({
      ...current,
      fullName: !current.fullName || current.fullName === emptyMemberProfile.name ? memberProfile.name : current.fullName,
      gender: !current.gender || current.gender === emptyMemberProfile.gender ? memberProfile.gender : current.gender,
      birthDate: preferProfileDate(current.birthDate, memberProfile.birthDate),
      birthTime: preferProfileTime(current.birthTime, memberProfile.birthTime),
      lunarDate: getAutoLunarDate(preferProfileDate(current.birthDate, memberProfile.birthDate), preferProfileTime(current.birthTime, memberProfile.birthTime)),
      birthHourBranch: getChineseHourBranch(preferProfileTime(current.birthTime, memberProfile.birthTime))
    }));
    setIntegratedInput((current) => ({
      ...current,
      fullName: !current.fullName || current.fullName === emptyMemberProfile.name ? memberProfile.name : current.fullName,
      gender: !current.gender || current.gender === emptyMemberProfile.gender ? memberProfile.gender : current.gender,
      birthDate: preferProfileDate(current.birthDate, memberProfile.birthDate),
      birthTime: preferProfileTime(current.birthTime, memberProfile.birthTime),
      birthLocation: !current.birthLocation || current.birthLocation === emptyMemberProfile.region ? memberProfile.region : current.birthLocation,
      lunarDate: getAutoLunarDate(preferProfileDate(current.birthDate, memberProfile.birthDate), preferProfileTime(current.birthTime, memberProfile.birthTime), current.calendarType),
      birthHourBranch: getChineseHourBranch(preferProfileTime(current.birthTime, memberProfile.birthTime))
    }));
  }, [memberProfile]);

  useEffect(() => {
    if (!reportPreset) {
      return;
    }

    setSelectedPaidReport("integrated");
    setIsIntegratedFormOpen(true);
    setReportStep(2);
    setIntegratedInput((current) => ({
      ...current,
      focus: reportPreset.focus,
      questionCategory: reportPreset.questionCategory,
      specificQuestion: reportPreset.specificQuestion,
      divinationDateTime: current.divinationDateTime || new Date().toISOString().slice(0, 16),
      mode: "time"
    }));
    setBaziInput((current) => ({ ...current, focus: reportPreset.focus }));
    setZiweiInput((current) => ({
      ...current,
      focus: reportPreset.focus === "yearly luck" ? "annual luck" : reportPreset.focus
    }));
    setMeihuaInput((current) => ({
      ...current,
      questionCategory: reportPreset.questionCategory,
      specificQuestion: reportPreset.specificQuestion,
      divinationDateTime: current.divinationDateTime || new Date().toISOString().slice(0, 16),
      mode: "time"
    }));
    setNumerologyInput((current) => ({
      ...current,
      focus:
        reportPreset.focus === "health"
          ? "personal growth"
          : reportPreset.focus === "yearly luck"
            ? "yearly luck"
            : reportPreset.focus
    }));
    setIntegratedActionMessage(reportPreset.message);
    setReportMessage(`${reportPreset.title} 已准备好，请确认资料后生成。`);
  }, [reportPreset]);

  useEffect(() => {
    const stored = window.localStorage.getItem(reportStorageKey);

    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as SavedReport[];
      setSavedReports(parsed);
      setSelectedReport(parsed[0] || null);
    } catch {
      window.localStorage.removeItem(reportStorageKey);
    }
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem(reportProfileStorageKey);

    if (!stored) {
      return;
    }

    try {
      const parsed = JSON.parse(stored) as ReportSubjectProfile[];
      setSavedSubjectProfiles(parsed);
    } catch {
      window.localStorage.removeItem(reportProfileStorageKey);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadCloudReports() {
      const supabase = createBrowserSupabaseClient();
      if (!supabase) return;

      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) return;

      const { data } = await supabase
        .from("reports")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (!mounted || !data?.length) return;

      const cloudReports: SavedReport[] = data.map((report) => {
        const metaSection = report.sections.find((section) => section.title === "__metadata");
        let metadata: SavedReport["metadata"];

        try {
          metadata = metaSection ? (JSON.parse(metaSection.content) as SavedReport["metadata"]) : undefined;
        } catch {
          metadata = undefined;
        }

        return {
          id: report.id,
          title: report.title,
          tag: report.tag,
          points: report.points,
          createdAt: new Date(report.created_at).toLocaleString("zh-CN", { hour12: false }),
          summary: report.summary,
          metadata,
          sections: report.sections.filter((section) => section.title !== "__metadata")
        };
      });
      setSavedReports(cloudReports);
      setSelectedReport(cloudReports[0] || null);
      setReportMessage("已读取你的云端报告档案。");
    }

    loadCloudReports();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function loadCreditHistory() {
      const accessToken = await getMemberAccessToken();

      if (!accessToken) {
        return;
      }

      try {
        const response = await fetch("/api/credits?limit=60", {
          headers: {
            Authorization: `Bearer ${accessToken}`
          }
        });
        const payload = (await response.json().catch(() => ({}))) as {
          error?: string;
          creditBalance?: number;
          transactions?: {
            id: string;
            amount: number;
            source: string;
            description: string | null;
            created_at: string;
          }[];
        };

        if (!mounted) {
          return;
        }

        if (!response.ok) {
          setCreditHistoryMessage(payload.error || "点数流水读取失败，请稍后再试。");
          return;
        }

        if (typeof payload.creditBalance === "number") {
          onCreditBalanceChange(payload.creditBalance);
        }

        const nextHistory = (payload.transactions || []).map((record) => ({
          id: record.id,
          amount: record.amount,
          source: record.source,
          description: record.description || "会员点数变化",
          createdAt: formatCreditRecordTime(record.created_at)
        }));

        setCreditHistory(nextHistory);
        setCreditHistoryMessage(nextHistory.length ? "已同步最新点数流水。" : "还没有点数流水。");
      } catch {
        if (mounted) {
          setCreditHistoryMessage("点数流水读取失败，请检查网络后再试。");
        }
      }
    }

    loadCreditHistory();

    return () => {
      mounted = false;
    };
  }, []);

  function isReportLocked(report: (typeof reportTypes)[number]) {
    if (report.title === "八字命理测算完整报告") {
      return false;
    }

    return currentTier === "free" || (currentTier === "tactical" && strategicReportTitles.has(report.title));
  }

  function prependCreditHistory(amount: number, source: string, description: string) {
    setCreditHistory((current) => [
      {
        id: `local-${source}-${Date.now()}`,
        amount,
        source,
        description,
        createdAt: formatCreditRecordTime(new Date().toISOString())
      },
      ...current
    ].slice(0, 60));
    setCreditHistoryMessage("已记录最新点数变化。");
  }

  async function persistGeneratedReport(report: SavedReport, source: string, description: string, accessToken: string) {
    let response: Response;
    let payload: {
      error?: string;
      creditBalance?: number;
      report?: {
        id: string;
        created_at: string;
      };
    };

    try {
      response = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          report,
          source,
          description
        })
      });
      payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        creditBalance?: number;
        report?: {
          id: string;
          created_at: string;
        };
      };
    } catch {
      setReportMessage("网络连接失败，报告未保存，本次不会扣点。");
      return null;
    }

    if (!response.ok) {
      setReportMessage(payload.error || "报告保存失败，本次不会扣点。");

      if (typeof payload.creditBalance === "number") {
        onCreditBalanceChange(payload.creditBalance);
      }

      return null;
    }

    if (typeof payload.creditBalance === "number") {
      onCreditBalanceChange(payload.creditBalance);
    }

    prependCreditHistory(-report.points, source, description);

    return {
      ...report,
      id: payload.report?.id || report.id,
      createdAt: payload.report?.created_at
        ? new Date(payload.report.created_at).toLocaleString("zh-CN", { hour12: false })
        : report.createdAt
    };
  }

  async function handleOpenReport(report: (typeof reportTypes)[number]) {
    if (report.title === "八字命理测算完整报告") {
      handleGenerateBaziReport();
      return;
    }

    if (report.title === "数字命理测算完整报告") {
      handleGenerateNumerologyReport();
      return;
    }

    if (isReportLocked(report)) {
      return;
    }

    if (generatingReportTitle) {
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setReportMessage("登录状态已过期，请重新登录后再生成报告。");
      return;
    }

    if (points < report.points) {
      setReportMessage("点数不足，请先充值点数后再生成报告。");
      return;
    }

    if (!(await requestConfirm({ cost: report.points, action: `生成「${report.title}」`, points: points }))) {
      setReportMessage("已取消生成报告，未扣点。");
      return;
    }

    setGeneratingReportTitle(report.title);
    setReportMessage(`AI 正在用八字、紫微、梅花与数字命理生成${report.title}，请稍候。`);

    const subject = attachLunarFields(generalReportInputFromMember(report.title, memberProfile));
    const baziSubject: BaziReportInput = {
      fullName: subject.fullName,
      gender: subject.gender,
      birthDate: subject.birthDate,
      birthTime: subject.birthTime,
      birthLocation: subject.birthLocation,
      calendarType: subject.calendarType,
      lunarDate: subject.lunarDate,
      birthHourBranch: subject.birthHourBranch,
      focus: subject.focus
    };
    const ziweiSubject: ZiweiReportInput = {
      fullName: subject.fullName,
      gender: subject.gender,
      birthDate: subject.birthDate,
      birthTime: subject.birthTime,
      birthLocation: subject.birthLocation,
      calendarType: subject.calendarType,
      lunarDate: subject.lunarDate,
      birthHourBranch: subject.birthHourBranch,
      focus: subject.focus === "yearly luck" ? "annual luck" : subject.focus
    };
    const numerologySubject: NumerologyReportInput = {
      fullName: subject.fullName,
      gender: subject.gender,
      birthDate: subject.birthDate,
      birthTime: subject.birthTime,
      lunarDate: subject.lunarDate,
      birthHourBranch: subject.birthHourBranch,
      focus: subject.focus === "health" ? "personal growth" : subject.focus
    };
    const meihuaSubject: MeihuaReportInput = {
      fullName: subject.fullName,
      gender: subject.gender,
      birthDate: subject.birthDate,
      birthTime: subject.birthTime,
      birthLocation: subject.birthLocation,
      lunarDate: subject.lunarDate,
      birthHourBranch: subject.birthHourBranch,
      questionCategory: subject.questionCategory,
      specificQuestion: subject.specificQuestion,
      divinationDateTime: subject.divinationDateTime,
      manualNumbers: subject.manualNumbers,
      mode: subject.mode
    };

    let aiContent: Pick<SavedReport, "summary" | "sections"> | undefined;

    try {
      const response = await fetch("/api/general-report", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          reportTitle: report.title,
          reportTag: report.tag,
          points: report.points,
          subject
        })
      });
      const payload = (await response.json()) as Partial<Pick<SavedReport, "summary" | "sections">>;

      if (payload.summary && Array.isArray(payload.sections)) {
        aiContent = {
          summary: payload.summary,
          sections: payload.sections
        };
      }
    } catch {
      aiContent = undefined;
    }

    const baseReport = createSavedReport(report);
    const generated: SavedReport = {
      ...baseReport,
      summary: aiContent?.summary || baseReport.summary,
      sections: aiContent?.sections?.length ? aiContent.sections : baseReport.sections,
      metadata: {
        kind: "integrated_destiny",
        integratedInput: subject,
        baziInput: baziSubject,
        ziweiInput: ziweiSubject,
        meihuaInput: meihuaSubject,
        numerologyInput: numerologySubject
      }
    };
    const persistedReport = await persistGeneratedReport(generated, "report_generation", `生成${report.title}`, accessToken);

    if (!persistedReport) {
      setGeneratingReportTitle("");
      return;
    }

    const nextReports = [persistedReport, ...savedReports].slice(0, 12);
    setSavedReports(nextReports);
    setSelectedReport(persistedReport);
    setIsFullReportOpen(true);
    setReportStep(3);
    setWalletTab("archive");
    setReportMessage(`${report.title} 已按四术框架生成并保存，点数已完成扣减。`);
    window.localStorage.setItem(reportStorageKey, JSON.stringify(nextReports));
    setGeneratingReportTitle("");
  }

  async function handleGenerateBaziReport() {
    if (!baziInput.fullName || !baziInput.birthDate) {
      setBaziActionMessage("请先填写姓名与出生日期。");
      setReportMessage("请先填写姓名与出生日期，才能生成八字命理完整报告。");
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setBaziActionMessage("登录状态已过期，请重新登录后再生成报告。");
      setReportMessage("登录状态已过期，请重新登录后再生成报告。");
      return;
    }

    if (points < baziReportCost) {
      setBaziActionMessage(`点数不足：当前 ${points.toLocaleString("en-US")} 点，需要 ${baziReportCost} 点。`);
      setReportMessage(`点数不足，八字命理完整报告需要 ${baziReportCost} 点。请先充值点数后再生成。`);
      return;
    }

    if (!(await requestConfirm({ cost: baziReportCost, action: "生成「八字命理测算完整报告」", points: points }))) {
      setBaziActionMessage("已取消生成报告，未扣点。");
      setReportMessage("已取消生成八字命理完整报告，未扣点。");
      return;
    }

    setIsGeneratingBazi(true);
    setBaziActionMessage("AI 正在生成报告，通常需要 10-30 秒。");
    setReportMessage("AI 正在生成八字命理完整报告，请稍候。");
    let aiContent: Pick<SavedReport, "summary" | "sections"> | undefined;
    let baziAnalysis: BaziAnalysis | undefined;

    try {
      const response = await fetch("/api/bazi-report", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(attachLunarFields(baziInput))
      });
      const payload = await response.json();

      if (payload.summary && Array.isArray(payload.sections)) {
        aiContent = {
          summary: payload.summary,
          sections: payload.sections
        };
      }

      if (payload.analysis) {
        baziAnalysis = payload.analysis as BaziAnalysis;
      }
    } catch {
      aiContent = undefined;
      baziAnalysis = undefined;
    }

    const generated = createBaziDestinyReport(attachLunarFields(baziInput), aiContent, baziAnalysis);
    const persistedReport = await persistGeneratedReport(generated, "bazi_destiny_report", "生成八字命理测算完整报告", accessToken);

    if (!persistedReport) {
      setBaziActionMessage("报告保存或扣点失败，请稍后再试。");
      setIsGeneratingBazi(false);
      return;
    }

    const nextReports = [persistedReport, ...savedReports].slice(0, 12);
    setSavedReports(nextReports);
    setSelectedReport(persistedReport);
    setIsFullReportOpen(true);
    setReportStep(3);
    setWalletTab("archive");
    setBaziActionMessage("报告已生成、扣点并保存。");
    setReportMessage("八字命理测算完整报告已保存，之后可以在报告档案找回。");
    window.localStorage.setItem(reportStorageKey, JSON.stringify(nextReports));
    setIsGeneratingBazi(false);
  }

  async function handleGenerateMeihuaReport() {
    if (!meihuaInput.fullName || !meihuaInput.specificQuestion) {
      setMeihuaActionMessage("请先填写姓名与具体问题。");
      setReportMessage("请先填写姓名与具体问题，才能生成梅花易数完整报告。");
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setMeihuaActionMessage("登录状态已过期，请重新登录后再生成报告。");
      setReportMessage("登录状态已过期，请重新登录后再生成报告。");
      return;
    }

    if (points < meihuaReportCost) {
      setMeihuaActionMessage(`点数不足：当前 ${points.toLocaleString("en-US")} 点，需要 ${meihuaReportCost} 点。`);
      setReportMessage(`点数不足，梅花易数完整报告需要 ${meihuaReportCost} 点。请先充值点数后再生成。`);
      return;
    }

    if (!(await requestConfirm({ cost: meihuaReportCost, action: "生成「梅花易数测算完整报告」", points: points }))) {
      setMeihuaActionMessage("已取消生成报告，未扣点。");
      setReportMessage("已取消生成梅花易数完整报告，未扣点。");
      return;
    }

    setIsGeneratingMeihua(true);
    setMeihuaActionMessage("AI 正在起卦生成报告，通常需要 10-30 秒。");
    setReportMessage("AI 正在生成梅花易数完整报告，请稍候。");
    let aiContent: Pick<SavedReport, "summary" | "sections"> | undefined;

    try {
      const response = await fetch("/api/meihua-report", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(attachLunarFields(meihuaInput))
      });
      const payload = await response.json();
      if (payload.summary && Array.isArray(payload.sections)) {
        aiContent = { summary: payload.summary, sections: payload.sections };
      }
    } catch {
      aiContent = undefined;
    }

    const generated = createMeihuaDivinationReport(attachLunarFields(meihuaInput), aiContent);
    const persistedReport = await persistGeneratedReport(generated, "meihua_divination_report", "生成梅花易数测算完整报告", accessToken);

    if (!persistedReport) {
      setMeihuaActionMessage("报告保存或扣点失败，请稍后再试。");
      setIsGeneratingMeihua(false);
      return;
    }

    const nextReports = [persistedReport, ...savedReports].slice(0, 12);
    setSavedReports(nextReports);
    setSelectedReport(persistedReport);
    setIsFullReportOpen(true);
    setReportStep(3);
    setWalletTab("archive");
    setMeihuaActionMessage("报告已生成、扣点并保存。");
    setReportMessage("梅花易数测算完整报告已保存，之后可以在报告档案找回。");
    window.localStorage.setItem(reportStorageKey, JSON.stringify(nextReports));
    setIsGeneratingMeihua(false);
  }

  async function handleGenerateZiweiReport() {
    if (!ziweiInput.fullName || !ziweiInput.birthDate) {
      setZiweiActionMessage("请先填写姓名与出生日期。");
      setReportMessage("请先填写姓名与出生日期，才能生成紫微斗数命盘报告。");
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setZiweiActionMessage("登录状态已过期，请重新登录后再生成报告。");
      setReportMessage("登录状态已过期，请重新登录后再生成报告。");
      return;
    }

    if (points < ziweiReportCost) {
      setZiweiActionMessage(`点数不足：当前 ${points.toLocaleString("en-US")} 点，需要 ${ziweiReportCost} 点。`);
      setReportMessage(`点数不足，紫微斗数命盘报告需要 ${ziweiReportCost} 点。请先充值点数后再生成。`);
      return;
    }

    if (!(await requestConfirm({ cost: ziweiReportCost, action: "生成「紫微斗数命盘详细解析报告」", points: points }))) {
      setZiweiActionMessage("已取消生成报告，未扣点。");
      setReportMessage("已取消生成紫微斗数命盘报告，未扣点。");
      return;
    }

    setIsGeneratingZiwei(true);
    setZiweiActionMessage("AI 正在排盘生成报告，通常需要 10-30 秒。");
    setReportMessage("AI 正在生成紫微斗数命盘详细解析报告，请稍候。");
    let aiContent: Pick<SavedReport, "summary" | "sections"> | undefined;
    let ziweiChart: ZiweiChartSnapshot | undefined;

    try {
      const response = await fetch("/api/ziwei-report", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(attachLunarFields(ziweiInput))
      });
      const payload = await response.json();
      if (payload.summary && Array.isArray(payload.sections)) {
        aiContent = { summary: payload.summary, sections: payload.sections };
      }
      if (payload.chart) {
        ziweiChart = payload.chart;
      }
    } catch {
      aiContent = undefined;
    }

    const generated = createZiweiDestinyReport(attachLunarFields(ziweiInput), aiContent, ziweiChart);
    const persistedReport = await persistGeneratedReport(generated, "ziwei_destiny_report", "生成紫微斗数命盘详细解析报告", accessToken);

    if (!persistedReport) {
      setZiweiActionMessage("报告保存或扣点失败，请稍后再试。");
      setIsGeneratingZiwei(false);
      return;
    }

    const nextReports = [persistedReport, ...savedReports].slice(0, 12);
    setSavedReports(nextReports);
    setSelectedReport(persistedReport);
    setIsFullReportOpen(true);
    setReportStep(3);
    setWalletTab("archive");
    setZiweiActionMessage("报告已生成、扣点并保存。");
    setReportMessage("紫微斗数命盘详细解析报告已保存，之后可以在报告档案找回。");
    window.localStorage.setItem(reportStorageKey, JSON.stringify(nextReports));
    setIsGeneratingZiwei(false);
  }

  async function handleGenerateNumerologyReport() {
    if (!numerologyInput.fullName || !numerologyInput.birthDate) {
      setNumerologyActionMessage("请先填写姓名与出生日期。");
      setReportMessage("请先填写姓名与出生日期，才能生成数字命理完整报告。");
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setNumerologyActionMessage("登录状态已过期，请重新登录后再生成报告。");
      setReportMessage("登录状态已过期，请重新登录后再生成报告。");
      return;
    }

    if (points < numerologyReportCost) {
      setNumerologyActionMessage(`点数不足：当前 ${points.toLocaleString("en-US")} 点，需要 ${numerologyReportCost} 点。`);
      setReportMessage(`点数不足，数字命理完整报告需要 ${numerologyReportCost} 点。请先充值点数后再生成。`);
      return;
    }

    if (!(await requestConfirm({ cost: numerologyReportCost, action: "生成「数字命理测算完整报告」", points: points }))) {
      setNumerologyActionMessage("已取消生成报告，未扣点。");
      setReportMessage("已取消生成数字命理完整报告，未扣点。");
      return;
    }

    setIsGeneratingNumerology(true);
    setNumerologyActionMessage("AI 正在计算数字命理报告，通常需要 10-30 秒。");
    setReportMessage("AI 正在生成数字命理测算完整报告，请稍候。");
    let aiContent: Pick<SavedReport, "summary" | "sections"> | undefined;

    try {
      const response = await fetch("/api/numerology-report", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(attachLunarFields(numerologyInput))
      });
      const payload = await response.json();
      if (payload.summary && Array.isArray(payload.sections)) {
        aiContent = { summary: payload.summary, sections: payload.sections };
      }
    } catch {
      aiContent = undefined;
    }

    const generated = createNumerologyLifePathReport(attachLunarFields(numerologyInput), aiContent);
    const persistedReport = await persistGeneratedReport(generated, "numerology_life_path_report", "生成数字命理测算完整报告", accessToken);

    if (!persistedReport) {
      setNumerologyActionMessage("报告保存或扣点失败，请稍后再试。");
      setIsGeneratingNumerology(false);
      return;
    }

    const nextReports = [persistedReport, ...savedReports].slice(0, 12);
    setSavedReports(nextReports);
    setSelectedReport(persistedReport);
    setIsFullReportOpen(true);
    setReportStep(3);
    setWalletTab("archive");
    setNumerologyActionMessage("报告已生成、扣点并保存。");
    setReportMessage("数字命理测算完整报告已保存，之后可以在报告档案找回。");
    window.localStorage.setItem(reportStorageKey, JSON.stringify(nextReports));
    setIsGeneratingNumerology(false);
  }

  function handleUseSavedProfileForIntegrated() {
    setIntegratedInput(defaultIntegratedReportInput(memberProfile));
    setIntegratedActionMessage("已套用会员中心保存的个人资料。");
  }

  function handleClearIntegratedProfile() {
    setIntegratedInput((current) => ({
      ...current,
      fullName: "",
      gender: "男",
      birthDate: "",
      birthTime: "",
      birthLocation: "Malaysia / Kuala Lumpur"
    }));
    setIntegratedActionMessage("已清空个人资料，可为新对象临时填写。");
  }

  function handleApplySavedSubjectProfile(profileId: string) {
    const profile = savedSubjectProfiles.find((item) => item.id === profileId);

    if (!profile) {
      return;
    }

    setIntegratedInput((current) => applySubjectProfileToIntegratedInput(current, profile));
    setIntegratedActionMessage(`已套用 ${profile.label}。`);
  }

  function handleSaveIntegratedProfile() {
    if (!integratedInput.fullName || !integratedInput.birthDate) {
      setIntegratedActionMessage("请先填写姓名与出生日期，才能保存这组资料。");
      return;
    }

    const nextProfile = subjectProfileFromIntegratedInput(integratedInput);
    const deduped = savedSubjectProfiles.filter(
      (profile) =>
        !(
          profile.fullName.trim().toLowerCase() === nextProfile.fullName.trim().toLowerCase() &&
          profile.birthDate === nextProfile.birthDate
        )
    );
    const nextProfiles = [nextProfile, ...deduped].slice(0, 12);

    setSavedSubjectProfiles(nextProfiles);
    window.localStorage.setItem(reportProfileStorageKey, JSON.stringify(nextProfiles));
    setIntegratedActionMessage(`${nextProfile.label} 已保存，下次可直接选择。`);
  }

  async function handleGenerateIntegratedReport() {
    if (!integratedInput.fullName || !integratedInput.birthDate) {
      setIntegratedActionMessage("请先填写姓名与出生日期。");
      setReportMessage("请先填写姓名与出生日期，才能生成综合命理决策报告。");
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setIntegratedActionMessage("登录状态已过期，请重新登录后再生成报告。");
      setReportMessage("登录状态已过期，请重新登录后再生成报告。");
      return;
    }

    if (points < integratedReportCost) {
      setIntegratedActionMessage(`点数不足：当前 ${points.toLocaleString("en-US")} 点，需要 ${integratedReportCost} 点。`);
      setReportMessage(`点数不足，综合命理决策报告需要 ${integratedReportCost} 点。请先充值点数后再生成。`);
      return;
    }

    if (!(await requestConfirm({ cost: integratedReportCost, action: "生成「综合命理合参完整报告」", points: points }))) {
      setIntegratedActionMessage("已取消生成报告，未扣点。");
      setReportMessage("已取消生成综合命理报告，未扣点。");
      return;
    }

    setIsGeneratingIntegrated(true);
    setIntegratedActionMessage("AI 正在整合八字、紫微斗数、梅花易数与数字命理，通常需要 15-40 秒。");
    setReportMessage("AI 正在生成综合命理合参完整报告，请稍候。");
    let aiContent: IntegratedAiContent | undefined;

    try {
      const response = await fetch("/api/integrated-report", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken}` },
        body: JSON.stringify(attachLunarFields(integratedInput))
      });
      const payload = await response.json();
      if (payload.summary && Array.isArray(payload.sections)) {
        aiContent = {
          summary: payload.summary,
          sections: payload.sections,
          scores: payload.scores,
          actions: payload.actions
        };
      }
    } catch {
      aiContent = undefined;
    }

    const generated = createIntegratedDestinyReport(attachLunarFields(integratedInput), aiContent);
    const persistedReport = await persistGeneratedReport(generated, "integrated_destiny_report", "生成综合命理决策报告", accessToken);

    if (!persistedReport) {
      setIntegratedActionMessage("报告保存或扣点失败，请稍后再试。");
      setIsGeneratingIntegrated(false);
      return;
    }

    const nextReports = [persistedReport, ...savedReports].slice(0, 12);
    setSavedReports(nextReports);
    setSelectedReport(persistedReport);
    setIsFullReportOpen(true);
    setReportStep(3);
    setWalletTab("archive");
    setIntegratedActionMessage("综合报告已生成、扣点并保存。");
    setReportMessage("综合命理合参完整报告已保存，之后可以在报告档案找回。");
    window.localStorage.setItem(reportStorageKey, JSON.stringify(nextReports));
    setIsGeneratingIntegrated(false);
  }

  function handleSelectSaved(report: SavedReport) {
    setSelectedReport(report);
    setWalletTab("archive");
  }

  const creditSpentTotal = creditHistory
    .filter((record) => record.amount < 0)
    .reduce((sum, record) => sum + Math.abs(record.amount), 0);
  const creditEarnedTotal = creditHistory
    .filter((record) => record.amount > 0)
    .reduce((sum, record) => sum + record.amount, 0);

  return (
    <section className="space-y-4">
      {/* Compact Wallet Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C79A54]/30 bg-[#0D1012]/90 p-3.5 sm:p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#C79A54]/40 bg-[#C79A54]/15 text-[#C79A54]">
            <Coins className="size-5" />
          </span>
          <div>
            <p className="text-[11px] font-semibold text-white/60">可用点数余额</p>
            <p className="text-xl font-bold text-[#E8D4A8] sm:text-2xl">{points.toLocaleString("en-US")} 点</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWalletTab("credits")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#13171A] px-3 py-2 text-xs font-semibold text-white/80 hover:border-[#C79A54]/40 hover:text-white"
          >
            <WalletCards className="size-3.5 text-[#04c9db]" />
            <span>流水 ({creditHistory.length})</span>
          </button>
        </div>
      </div>

      {/* 3-Tab Segmented Control */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0D1012]/90 p-1.5">
        <button
          type="button"
          onClick={() => setWalletTab("generate")}
          className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            walletTab === "generate"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70 hover:text-white"
          }`}
        >
          📄 生成报告
        </button>
        <button
          type="button"
          onClick={() => setWalletTab("archive")}
          className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            walletTab === "archive"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70 hover:text-white"
          }`}
        >
          📚 档案 ({savedReports.length})
        </button>
        <button
          type="button"
          onClick={() => setWalletTab("credits")}
          className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-bold transition sm:text-sm ${
            walletTab === "credits"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70 hover:text-white"
          }`}
        >
          💳 钱包流水
        </button>
      </div>

      <div className="rounded-2xl border border-white/10 bg-[#0D1012]/90 p-4 shadow-sm sm:p-5">
        {walletTab === "generate" ? (
          <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-[#13171A] p-2">
            {[
              ["01", "选需求"],
              ["02", "确认资料并生成"]
            ].map(([step, title], index) => {
              const stepNumber = (index + 1) as 1 | 2;
              const active = reportStep === stepNumber;
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => setReportStep(stepNumber)}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2 text-xs font-bold transition ${
                    active ? "bg-[#C79A54]/20 text-[#FFF0D0] border border-[#C79A54]/45" : "text-white/60 hover:text-white"
                  }`}
                >
                  <span className={`grid size-5 place-items-center rounded text-[10px] font-bold ${
                    active ? "bg-[#C79A54] text-[#050607]" : "bg-white/10 text-white/70"
                  }`}>{step}</span>
                  <span>{title}</span>
                </button>
              );
            })}
          </div>
        ) : null}

        <div className={`grid gap-5 ${walletTab === "credits" ? "hidden" : walletTab === "generate" ? "xl:grid-cols-[0.82fr_1.18fr]" : "xl:grid-cols-[0.82fr_1.18fr]"}`}>
          <div>
            {walletTab === "generate" ? (
            <>
            <div className={`${mobileStepClass(1)} mb-4 rounded border border-[#C79A54]/35 bg-[#13171A] p-4`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Choose Purpose</p>
                  <h3 className="mt-1 text-xl font-semibold text-[#E8D4A8]">你想解决什么问题？</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75 font-medium">正式版主推综合命理合参报告，用户不需要先理解术数名称。</p>
                </div>
                <span className="rounded-full bg-[#0D1012]/90 px-3 py-1 text-xs font-semibold text-white/75 font-medium">Step 1 / 3</span>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {demandReportCards.map((item) => {
                  const active = selectedPaidReport === "integrated" && integratedInput.focus === item.preset.focus && integratedInput.specificQuestion === item.preset.specificQuestion;
                  return (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => {
                        setSelectedPaidReport("integrated");
                        setIntegratedInput((current) => ({
                          ...current,
                          focus: item.preset.focus,
                          questionCategory: item.preset.questionCategory,
                          specificQuestion: item.preset.specificQuestion,
                          divinationDateTime: current.divinationDateTime || new Date().toISOString().slice(0, 16),
                          mode: "time"
                        }));
                        setIntegratedActionMessage(item.preset.message);
                        setReportMessage(`${item.title} 已准备好，请确认资料后生成。`);
                        setReportStep(2);
                      }}
                      className={`rounded border p-4 text-left transition hover:-translate-y-0.5 hover:shadow-sm ${
                        active ? "border-[#C79A54] bg-[#102F38] text-white" : "border-white/10 bg-[#0D1012]/90 text-white"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-white font-bold">{item.title}</p>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${active ? "bg-[#C79A54] text-[#102F38]" : "bg-[#13171A] text-white/90 font-semibold"}`}>{item.cost}</span>
                      </div>
                      <p className={`mt-2 text-sm leading-6 ${active ? "text-white/70" : "text-white/75 font-medium"}`}>{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
            {selectedPaidReport === "integrated" ? (
              <div className={`${mobileStepClass(2)} mb-4 rounded border border-[#C79A54]/35 bg-[#13171A] p-4`}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Step 2 / 3 · Confirm Profile</p>
                    <h3 className="mt-1 text-xl font-semibold text-[#E8D4A8]">综合命理合参完整报告</h3>
                    <p className="mt-2 text-sm leading-6 text-white/75 font-medium">底层融合四大命理模型，但报告会以用户看得懂的方式输出：格局、机会、风险、通关与行动建议。</p>
                  </div>
                  <span className="rounded-full bg-[#102F38] px-3 py-1 text-xs font-semibold text-white">{integratedReportCost} 点</span>
                </div>
                <div className="mt-4 grid gap-2 rounded border border-[#C79A54]/25 bg-[#0D1012]/90 p-3 sm:grid-cols-2">
                  {[
                    ["姓名", integratedInput.fullName || "未填写"],
                    ["生日", integratedInput.birthDate || "未填写"],
                    ["出生时间", integratedInput.birthTime || "未填写"],
                    ["重点", integratedInput.focus],
                    ["地点", integratedInput.birthLocation || "未填写"],
                    ["问题", integratedInput.specificQuestion || "未填写"]
                  ].map(([label, value]) => (
                    <div key={label} className={label === "问题" || label === "地点" ? "sm:col-span-2" : ""}>
                      <p className="text-xs text-white/60 font-medium">{label}</p>
                      <p className="mt-1 truncate text-sm font-semibold text-[#E8D4A8]">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid gap-2 rounded border border-[#C79A54]/25 bg-[#0D1012]/90 p-3 md:grid-cols-[1fr_auto_auto] md:items-center">
                  <div>
                    <p className="text-sm font-semibold text-[#E8D4A8]">资料来源</p>
                    <p className="text-xs leading-5 text-white/75 font-medium">默认只确认资料。需要修改时再展开表单，页面会更像正式付费流程。</p>
                  </div>
                  <button type="button" onClick={handleUseSavedProfileForIntegrated} className="rounded bg-[#C79A54]/15 px-3 py-2 text-xs font-semibold text-[#E8D4A8]">
                    使用已保存资料
                  </button>
                  <button type="button" onClick={() => setIsIntegratedFormOpen((current) => !current)} className="rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 text-xs font-semibold text-white/90 font-semibold">
                    {isIntegratedFormOpen ? "收起资料表单" : "编辑 / 填写资料"}
                  </button>
                </div>
                <div className="mt-3 grid gap-2 rounded border border-white/10 bg-[#13171A] p-3 md:grid-cols-[1fr_auto] md:items-end">
                  <label className="text-sm font-semibold">
                    常用资料档案
                    <span className="ml-2 rounded-full bg-[#0D1012]/90 px-2 py-0.5 text-[11px] font-semibold text-white/60 font-medium text-white font-bold">
                      已保存 {savedSubjectProfiles.length} 组
                    </span>
                    <select
                      value=""
                      onChange={(event) => handleApplySavedSubjectProfile(event.target.value)}
                      className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 text-sm outline-none focus:border-[#C79A54]"
                    >
                      <option value="" disabled>
                        {savedSubjectProfiles.length ? "选择已保存资料" : "暂无已保存资料"}
                      </option>
                      {savedSubjectProfiles.map((profile) => (
                        <option key={profile.id} value={profile.id}>
                          {profile.label}
                        </option>
                      ))}
                    </select>
                  </label>
                  <button type="button" onClick={handleSaveIntegratedProfile} className="rounded bg-[#C79A54] px-3 py-2 text-xs font-semibold text-[#050607]">
                    保存当前资料
                  </button>
                </div>
                {savedSubjectProfiles.length ? (
                  <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                    {savedSubjectProfiles.slice(0, 6).map((profile) => (
                      <button
                        key={profile.id}
                        type="button"
                        onClick={() => handleApplySavedSubjectProfile(profile.id)}
                        className="shrink-0 rounded-full border border-[#C79A54]/30 bg-[#0D1012]/90 px-3 py-1 text-xs font-semibold text-[#E8D4A8] transition hover:border-[#C79A54]"
                      >
                        {profile.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {isIntegratedFormOpen ? (
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  <div className="md:col-span-2 flex justify-end">
                    <button type="button" onClick={handleClearIntegratedProfile} className="rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 text-xs font-semibold text-white/90 font-semibold">
                      清空并填写新资料
                    </button>
                  </div>
                  <label className="text-sm font-semibold">
                    姓名
                    <input value={integratedInput.fullName} onChange={(event) => setIntegratedInput((current) => ({ ...current, fullName: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                  <label className="text-sm font-semibold">
                    性别
                    <select value={integratedInput.gender} onChange={(event) => setIntegratedInput((current) => ({ ...current, gender: event.target.value }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                      <option value="男">男</option>
                      <option value="女">女</option>
                      <option value="其他">其他</option>
                    </select>
                  </label>
                  <label className="text-sm font-semibold">
                    出生日期（公历）
                    <input type="date" value={integratedInput.birthDate} onChange={(event) => setIntegratedInput((current) => ({ ...current, birthDate: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                  <label className="text-sm font-semibold">
                    出生时间
                    <input type="time" value={integratedInput.birthTime} onChange={(event) => setIntegratedInput((current) => ({ ...current, birthTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                  <div className="rounded border border-[#C79A54]/25 bg-white/75 p-3 text-sm font-semibold text-[#E8D4A8] md:col-span-2">
                    系统自动换算：农历 {getAutoLunarDate(integratedInput.birthDate, integratedInput.birthTime, integratedInput.calendarType)}
                  </div>
                  <label className="text-sm font-semibold md:col-span-2">
                    出生地点
                    <input value={integratedInput.birthLocation} onChange={(event) => setIntegratedInput((current) => ({ ...current, birthLocation: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                  <label className="text-sm font-semibold">
                    输入历法
                    <select value={integratedInput.calendarType} onChange={(event) => setIntegratedInput((current) => ({ ...current, calendarType: event.target.value as IntegratedReportInput["calendarType"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                      <option value="Gregorian">Gregorian 公历</option>
                      <option value="Lunar">Lunar 农历</option>
                    </select>
                    <span className="mt-1 block text-xs font-medium text-white/60 font-medium">一般请选择公历，系统会自动换算农历与时辰。</span>
                  </label>
                  <label className="text-sm font-semibold">
                    综合重点
                    <select value={integratedInput.focus} onChange={(event) => setIntegratedInput((current) => ({ ...current, focus: event.target.value as IntegratedReportInput["focus"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                      <option value="career">事业 career</option>
                      <option value="wealth">财运 wealth</option>
                      <option value="relationship">感情 relationship</option>
                      <option value="health">健康 health</option>
                      <option value="business">商业 business</option>
                      <option value="yearly luck">流年 yearly luck</option>
                    </select>
                  </label>
                  <label className="text-sm font-semibold">
                    梅花问题类别
                    <select value={integratedInput.questionCategory} onChange={(event) => setIntegratedInput((current) => ({ ...current, questionCategory: event.target.value as IntegratedReportInput["questionCategory"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                      {Object.entries(meihuaCategoryLabels).map(([value, label]) => (
                        <option key={value} value={value}>{label}</option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm font-semibold">
                    起卦方式
                    <select value={integratedInput.mode} onChange={(event) => setIntegratedInput((current) => ({ ...current, mode: event.target.value as IntegratedReportInput["mode"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                      <option value="time">时间起卦</option>
                      <option value="random">三数起卦</option>
                    </select>
                  </label>
                  <label className="text-sm font-semibold">
                    起卦时间
                    <input type="datetime-local" value={integratedInput.divinationDateTime} onChange={(event) => setIntegratedInput((current) => ({ ...current, divinationDateTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                  <label className="text-sm font-semibold">
                    三个数字（可选）
                    <input value={integratedInput.manualNumbers} onChange={(event) => setIntegratedInput((current) => ({ ...current, manualNumbers: event.target.value }))} placeholder="例如 8, 6, 3" className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                  <label className="text-sm font-semibold md:col-span-2">
                    具体问题 / 决策场景
                    <textarea value={integratedInput.specificQuestion} onChange={(event) => setIntegratedInput((current) => ({ ...current, specificQuestion: event.target.value }))} rows={3} placeholder="例如：我是否应该在三个月内扩大团队？" className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                  </label>
                </div>
                ) : null}
                <div className="mt-4 grid gap-2 rounded border border-[#063F4A]/10 bg-[#0D1012]/90 p-3 sm:grid-cols-3">
                  {["命理格局拆解", "关键风险判断", "通关行动建议"].map((item) => (
                    <div key={item} className="flex items-center gap-2 text-sm font-semibold text-[#E8D4A8]">
                      <CheckCircle2 className="size-4 text-[#1495A0]" />
                      {item}
                    </div>
                  ))}
                </div>
                <button type="button" onClick={handleGenerateIntegratedReport} disabled={isGeneratingIntegrated} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#102F38] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0A0A0A] disabled:opacity-60">
                  <FileText className="size-4" /> {isGeneratingIntegrated ? "AI 合参生成中..." : `确认扣除 ${integratedReportCost} 点并生成报告`}
                </button>
                <CreditPreview points={points} cost={integratedReportCost} message={integratedActionMessage} />
              </div>
            ) : null}
            <details className={`${mobileStepClass(2)} mb-4 rounded border border-white/10 bg-[#0D1012]/90 p-4`}>
              <summary className="cursor-pointer list-none">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Optional</p>
                    <h3 className="mt-1 font-semibold text-[#E8D4A8] text-white font-bold">更多专业单项报告</h3>
                    <p className="mt-1 text-xs leading-5 text-white/75 font-medium">需要单独看八字、紫微、梅花或数字命理时再展开。</p>
                  </div>
                  <ChevronRight className="size-4 text-white/45" />
                </div>
              </summary>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  { id: "bazi", title: "八字完整报告", cost: baziReportCost, desc: "命局底盘、五行、十神、大运流年" },
                  { id: "ziwei", title: "紫微斗数报告", cost: ziweiReportCost, desc: "十二宫、命宫、大限、事业财帛" },
                  { id: "meihua", title: "梅花易数报告", cost: meihuaReportCost, desc: "一事一问，看现状、转折与结果" },
                  { id: "numerology", title: "数字命理报告", cost: numerologyReportCost, desc: "生命路径、姓名能量、年度节奏" }
                ].map((item) => {
                  const active = selectedPaidReport === item.id;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPaidReport(item.id as typeof selectedPaidReport)}
                      className={active ? "rounded border border-[#C79A54] bg-[#102F38] p-4 text-left text-white" : "rounded border border-white/10 bg-[#13171A] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#C79A54]/60"}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="font-semibold text-white font-bold">{item.title}</p>
                        <span className={active ? "rounded-full bg-[#C79A54] px-3 py-1 text-xs font-semibold text-[#102F38]" : "rounded-full bg-[#0D1012]/90 px-3 py-1 text-xs font-semibold text-white/90 font-semibold"}>{item.cost} 点</span>
                      </div>
                      <p className={active ? "mt-2 text-sm leading-6 text-white/65" : "mt-2 text-sm leading-6 text-white/75 font-medium"}>{item.desc}</p>
                    </button>
                  );
                })}
              </div>
            </details>
            {selectedPaidReport === "bazi" ? (
            <div className="mb-4 rounded border border-[#C79A54]/35 bg-[#13171A] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D4A8]">Paid AI Report</p>
                  <h3 className="mt-1 text-xl font-semibold text-[#E8D4A8]">八字命理测算完整报告</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75 font-medium">
                    专业海报式报告，包含四柱、十神、五行、大运、流年、评分与实用建议。
                  </p>
                </div>
                <span className="rounded-full bg-[#7A1F16] px-3 py-1 text-xs font-semibold text-white">{baziReportCost} 点</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold">
                  姓名
                  <input value={baziInput.fullName} onChange={(event) => setBaziInput((current) => ({ ...current, fullName: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  性别
                  <select value={baziInput.gender} onChange={(event) => setBaziInput((current) => ({ ...current, gender: event.target.value }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="其他">其他</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  出生日期
                  <input type="date" value={baziInput.birthDate} onChange={(event) => setBaziInput((current) => ({ ...current, birthDate: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  出生时间
                  <input type="time" value={baziInput.birthTime} onChange={(event) => setBaziInput((current) => ({ ...current, birthTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold md:col-span-2">
                  出生地点
                  <input value={baziInput.birthLocation} onChange={(event) => setBaziInput((current) => ({ ...current, birthLocation: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  历法
                  <select value={baziInput.calendarType} onChange={(event) => setBaziInput((current) => ({ ...current, calendarType: event.target.value as BaziReportInput["calendarType"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="Gregorian">Gregorian 公历</option>
                    <option value="Lunar">Lunar 农历</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  重点问题
                  <select value={baziInput.focus} onChange={(event) => setBaziInput((current) => ({ ...current, focus: event.target.value as BaziReportInput["focus"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="career">事业 career</option>
                    <option value="wealth">财运 wealth</option>
                    <option value="relationship">感情 relationship</option>
                    <option value="health">健康 health</option>
                    <option value="business">商业 business</option>
                    <option value="yearly luck">流年 yearly luck</option>
                  </select>
                </label>
              </div>
              <button
                type="button"
                onClick={handleGenerateBaziReport}
                disabled={isGeneratingBazi}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#7A1F16] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5f170f] disabled:cursor-wait disabled:bg-[#7A1F16]/60"
              >
                <FileText className="size-4" /> {isGeneratingBazi ? "AI 生成中..." : "生成八字完整报告"}
              </button>
              <CreditPreview points={points} cost={baziReportCost} message={baziActionMessage} />
            </div>
            ) : null}
            {selectedPaidReport === "meihua" ? (
            <div className="mb-4 rounded border border-[#C79A54]/35 bg-[#13171A] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D4A8]">Paid Divination Report</p>
                  <h3 className="mt-1 text-xl font-semibold text-[#E8D4A8]">梅花易数测算完整报告</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75 font-medium">适合一事一问：本卦看现状，动爻看转折，变卦看趋势。</p>
                </div>
                <span className="rounded-full bg-[#7A1F16] px-3 py-1 text-xs font-semibold text-white">{meihuaReportCost} 点</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold">
                  姓名
                  <input value={meihuaInput.fullName} onChange={(event) => setMeihuaInput((current) => ({ ...current, fullName: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  性别
                  <select value={meihuaInput.gender} onChange={(event) => setMeihuaInput((current) => ({ ...current, gender: event.target.value }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="其他">其他</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  出生日期
                  <input type="date" value={meihuaInput.birthDate} onChange={(event) => setMeihuaInput((current) => ({ ...current, birthDate: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  出生时间
                  <input type="time" value={meihuaInput.birthTime} onChange={(event) => setMeihuaInput((current) => ({ ...current, birthTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold md:col-span-2">
                  出生地点
                  <input value={meihuaInput.birthLocation} onChange={(event) => setMeihuaInput((current) => ({ ...current, birthLocation: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  问题类别
                  <select value={meihuaInput.questionCategory} onChange={(event) => setMeihuaInput((current) => ({ ...current, questionCategory: event.target.value as MeihuaReportInput["questionCategory"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="career">事业</option>
                    <option value="wealth">财运</option>
                    <option value="relationship">感情</option>
                    <option value="health">健康</option>
                    <option value="business">商业</option>
                    <option value="legal">法律 / 冲突</option>
                    <option value="travel">出行 / 搬迁</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  起卦时间
                  <input type="datetime-local" value={meihuaInput.divinationDateTime} onChange={(event) => setMeihuaInput((current) => ({ ...current, divinationDateTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  起卦模式
                  <select value={meihuaInput.mode} onChange={(event) => setMeihuaInput((current) => ({ ...current, mode: event.target.value as MeihuaReportInput["mode"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="time">Time-based mode 时间起卦</option>
                    <option value="random">Random number mode 随机数字</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  手动数字
                  <input value={meihuaInput.manualNumbers} onChange={(event) => setMeihuaInput((current) => ({ ...current, manualNumbers: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold md:col-span-2">
                  具体问题
                  <textarea value={meihuaInput.specificQuestion} onChange={(event) => setMeihuaInput((current) => ({ ...current, specificQuestion: event.target.value }))} rows={3} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
              </div>
              <button type="button" onClick={handleGenerateMeihuaReport} disabled={isGeneratingMeihua} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#7A1F16] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#5f170f] disabled:cursor-wait disabled:bg-[#7A1F16]/60">
                <FileText className="size-4" /> {isGeneratingMeihua ? "AI 起卦中..." : "生成梅花易数完整报告"}
              </button>
              <CreditPreview points={points} cost={meihuaReportCost} message={meihuaActionMessage} />
            </div>
            ) : null}
            {selectedPaidReport === "ziwei" ? (
            <div className="mb-4 rounded border border-[#C79A54]/35 bg-[#13171A] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-200">Paid Zi Wei Report</p>
                  <h3 className="mt-1 text-xl font-semibold text-[#E8D4A8]">紫微斗数命盘详细解析报告</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75 font-medium">十二宫命盘、大限流年、星曜重点与人生策略建议。</p>
                </div>
                <span className="rounded-full bg-[#3B1B66] px-3 py-1 text-xs font-semibold text-white">{ziweiReportCost} 点</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold">
                  姓名
                  <input value={ziweiInput.fullName} onChange={(event) => setZiweiInput((current) => ({ ...current, fullName: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  性别
                  <select value={ziweiInput.gender} onChange={(event) => setZiweiInput((current) => ({ ...current, gender: event.target.value }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="其他">其他</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  出生日期
                  <input type="date" value={ziweiInput.birthDate} onChange={(event) => setZiweiInput((current) => ({ ...current, birthDate: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  出生时间
                  <input type="time" value={ziweiInput.birthTime} onChange={(event) => setZiweiInput((current) => ({ ...current, birthTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold md:col-span-2">
                  出生地点
                  <input value={ziweiInput.birthLocation} onChange={(event) => setZiweiInput((current) => ({ ...current, birthLocation: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  历法
                  <select value={ziweiInput.calendarType} onChange={(event) => setZiweiInput((current) => ({ ...current, calendarType: event.target.value as ZiweiReportInput["calendarType"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="Gregorian">Gregorian 公历</option>
                    <option value="Lunar">Lunar 农历</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  重点
                  <select value={ziweiInput.focus} onChange={(event) => setZiweiInput((current) => ({ ...current, focus: event.target.value as ZiweiReportInput["focus"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="career">事业 Career</option>
                    <option value="wealth">财运 Wealth</option>
                    <option value="relationship">感情 Relationship</option>
                    <option value="health">健康 Health</option>
                    <option value="business">商业 Business</option>
                    <option value="annual luck">流年 Annual luck</option>
                  </select>
                </label>
              </div>
              <button type="button" onClick={handleGenerateZiweiReport} disabled={isGeneratingZiwei} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#3B1B66] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#2b124c] disabled:cursor-wait disabled:bg-[#3B1B66]/60">
                <FileText className="size-4" /> {isGeneratingZiwei ? "AI 排盘中..." : "生成紫微斗数完整报告"}
              </button>
              <CreditPreview points={points} cost={ziweiReportCost} message={ziweiActionMessage} />
            </div>
            ) : null}
            {selectedPaidReport === "numerology" ? (
            <div className="mb-4 rounded border border-[#C79A54]/35 bg-[#13171A] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-purple-200">Paid Numerology Report</p>
                  <h3 className="mt-1 text-xl font-semibold text-[#E8D4A8]">数字命理测算完整报告</h3>
                  <p className="mt-2 text-sm leading-6 text-white/75 font-medium">生命路径、姓名数字、1-9 能量图、人生周期、十年流年与幸运指南。</p>
                </div>
                <span className="rounded-full bg-[#102F38] px-3 py-1 text-xs font-semibold text-white">{numerologyReportCost} 点</span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="text-sm font-semibold">
                  姓名
                  <input value={numerologyInput.fullName} onChange={(event) => setNumerologyInput((current) => ({ ...current, fullName: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  性别
                  <select value={numerologyInput.gender} onChange={(event) => setNumerologyInput((current) => ({ ...current, gender: event.target.value }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="男">男</option>
                    <option value="女">女</option>
                    <option value="其他">其他</option>
                  </select>
                </label>
                <label className="text-sm font-semibold">
                  出生日期
                  <input type="date" value={numerologyInput.birthDate} onChange={(event) => setNumerologyInput((current) => ({ ...current, birthDate: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold">
                  出生时间（选填）
                  <input type="time" value={numerologyInput.birthTime} onChange={(event) => setNumerologyInput((current) => ({ ...current, birthTime: event.target.value }))} className="mt-1 w-full rounded border border-white/15 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54] text-white font-semibold placeholder:text-white/60 placeholder:font-medium" />
                </label>
                <label className="text-sm font-semibold md:col-span-2">
                  重点方向
                  <select value={numerologyInput.focus} onChange={(event) => setNumerologyInput((current) => ({ ...current, focus: event.target.value as NumerologyReportInput["focus"] }))} className="mt-1 w-full rounded border border-white/10 bg-[#0D1012]/90 px-3 py-2 outline-none focus:border-[#C79A54]">
                    <option value="career">事业 Career</option>
                    <option value="wealth">财富 Wealth</option>
                    <option value="relationship">关系 Relationship</option>
                    <option value="personal growth">个人成长 Personal growth</option>
                    <option value="business">商业 Business</option>
                    <option value="yearly luck">年度运势 Yearly luck</option>
                  </select>
                </label>
              </div>
              <button type="button" onClick={handleGenerateNumerologyReport} disabled={isGeneratingNumerology} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#102F38] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#0A0A0A] disabled:cursor-wait disabled:bg-[#102F38]/60">
                <FileText className="size-4" /> {isGeneratingNumerology ? "AI 计算中..." : "生成数字命理完整报告"}
              </button>
              <CreditPreview points={points} cost={numerologyReportCost} message={numerologyActionMessage} />
            </div>
            ) : null}
            <details className="mb-4 rounded border border-white/10 bg-[#0D1012]/90 p-4">
              <summary className="cursor-pointer list-none">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">More Reports</p>
                    <h3 className="mt-1 font-semibold text-[#E8D4A8] text-white font-bold">其他主题报告</h3>
                    <p className="mt-1 text-xs leading-5 text-white/75 font-medium">财运、事业、合盘、流年等主题报告收纳在这里，避免页面过长。</p>
                  </div>
                  <ChevronRight className="size-4 text-white/45" />
                </div>
              </summary>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {reportTypes.filter((report) => !["八字命理测算完整报告", "梅花易数测算完整报告", "紫微斗数命盘详细解析报告", "数字命理测算完整报告"].includes(report.title)).map((report) => {
                const locked = isReportLocked(report);
                const isGeneratingThisReport = generatingReportTitle === report.title;

                return (
                  <button
                    key={report.title}
                    type="button"
                    onClick={() => handleOpenReport(report)}
                    disabled={locked || Boolean(generatingReportTitle)}
                    className={`group rounded border p-4 text-left transition ${
                      locked
                        ? "cursor-not-allowed border-white/10 bg-[#13171A] opacity-72"
                        : isGeneratingThisReport
                          ? "cursor-wait border-[#C79A54]/60 bg-[#13171A] shadow-sm"
                        : "border-white/10 bg-[#13171A] hover:-translate-y-0.5 hover:border-[#C79A54]/60 hover:shadow-sm"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      {locked ? <LockKeyhole className="size-5 text-[#C79A54]" /> : <FileText className="size-5 text-[#E8D4A8]" />}
                      <span className="rounded bg-[#0D1012]/90 px-2 py-1 text-xs text-white/90 font-semibold">
                        {locked ? (currentTier === "free" ? "升级解锁" : "战略版") : report.tag}
                      </span>
                    </div>
                    <p className="mt-4 font-semibold text-white font-bold">{report.title}</p>
                    <p className="mt-2 text-sm text-white/75 font-medium">
                      {locked ? (currentTier === "free" ? "Free 仅可预览每日摘要" : "RM49 解锁流月/流年战略") : `消耗 ${report.points} 点`}
                    </p>
                    <div className={`mt-4 flex items-center gap-1 text-xs font-semibold ${locked ? "text-white/38" : "text-[#E8D4A8]"}`}>
                      {locked ? "当前等级不可生成" : isGeneratingThisReport ? "AI 四术生成中..." : "生成并查看报告"} <ChevronRight className="size-3.5 transition group-hover:translate-x-0.5" />
                    </div>
                  </button>
                );
              })}
            </div>
            </details>
            </>
            ) : null}

            {walletTab === "credits" ? (
            <div className="rounded-2xl border border-[#C79A54]/25 bg-[#13171A] p-4 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Reward Wallets</p>
                  <h3 className="mt-1 font-semibold text-[#E8D4A8] text-white font-bold">奖励钱包</h3>
                  <p className="mt-1 text-xs leading-5 text-white/75 font-medium">AI 点数用于平台功能；奖励制度独立拆分为现金、PV 产品积分和 Pool Share。</p>
                </div>
                <span className="rounded bg-[#C79A54]/15 px-2.5 py-1 text-xs font-semibold text-[#E8D4A8]">
                  {hasPartnerAccess ? "代理权益已开通" : "普通会员 PV 已开通"}
                </span>
              </div>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {[
                  {
                    name: "Cash Wallet",
                    value: hasPartnerAccess ? "RM0.00" : "未开通",
                    access: "代理配套",
                    desc: hasPartnerAccess ? "现金佣金进入这里，可按后台审核流程申请提现。" : "需购买 RM9,800 / RM16,800 / RM38,000 代理配套后才可获得现金佣金。"
                  },
                  {
                    name: "PV Wallet",
                    value: "0 PV",
                    access: "所有会员",
                    desc: "注册、推荐和活动奖励进入这里，可兑换产品，不可提现。"
                  },
                  {
                    name: "Pool Share Wallet",
                    value: hasPartnerAccess ? "RM0.00" : "未开通",
                    access: "代理配套",
                    desc: hasPartnerAccess ? "Pool Share 月结后进入这里，金额以公司审批为准。" : "只开放给代理配套会员，普通会员不会显示可提现 Pool 收益。"
                  }
                ].map((wallet) => (
                  <div key={wallet.name} className="rounded border border-white/10 bg-[#13171A] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-semibold text-[#E8D4A8] text-white font-bold">{wallet.name}</p>
                      <span className="rounded bg-[#0D1012]/90 px-2 py-1 text-xs font-semibold text-[#C79A54]">{wallet.access}</span>
                    </div>
                    <p className="mt-3 text-2xl font-semibold text-[#E8D4A8] text-white font-bold">{wallet.value}</p>
                    <p className="mt-2 text-xs leading-5 text-white/75 font-medium">{wallet.desc}</p>
                  </div>
                ))}
              </div>
            </div>
            ) : null}

            {walletTab === "archive" ? (
            <div className="rounded-2xl border border-white/10 bg-[#13171A] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Archive className="size-4 text-[#E8D4A8]" />
                  <h3 className="font-semibold text-white font-bold">报告下载历史</h3>
                </div>
                <span className="rounded bg-[#0D1012]/90 px-2.5 py-1 text-xs text-white/75 font-medium">{savedReports.length} 份</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-white/75 font-medium">
                付费扣点生成过的报告会保存在这里，可随时重新打开和下载。
              </p>
              <div className="mt-3 max-h-96 overflow-y-auto pr-1 scrollbar-soft">
                {savedReports.length ? (
                  savedReports.map((report) => (
                    <div
                      key={report.id}
                      className={`flex w-full items-center justify-between gap-3 border-t border-white/10 py-3 text-left first:border-t-0 ${
                        selectedReport?.id === report.id ? "text-[#E8D4A8]" : "text-white"
                      }`}
                    >
                      <button type="button" onClick={() => handleSelectSaved(report)} className="min-w-0 flex-1 text-left">
                        <span className="block truncate text-sm font-semibold">{report.title}</span>
                        <span className="mt-0.5 block truncate text-xs text-white/75 font-medium">
                          {reportSubjectName(report)} · {report.createdAt} · {report.points} 点
                        </span>
                      </button>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            handleSelectSaved(report);
                            setIsFullReportOpen(true);
                          }}
                          className="rounded bg-[#0D1012]/90 px-2 py-1 text-xs font-semibold text-[#E8D4A8] shadow-sm"
                        >
                          查看
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadReportJpg(report, memberProfile)}
                          className="rounded bg-[#C79A54]/15 px-2 py-1 text-xs font-semibold text-[#E8D4A8]"
                        >
                          JPG
                        </button>
                        <button
                          type="button"
                          onClick={() => downloadReport(report, memberProfile)}
                          className="rounded bg-[#0D1012]/90 px-2 py-1 text-xs font-semibold text-white/90 font-semibold shadow-sm"
                        >
                          TXT
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <EmptyStateCard
                    icon={FileText}
                    title="还没有报告档案"
                    desc="先选择一个需求生成报告。完成后会自动云端保存，之后可随时回看与下载。"
                    action="去选择报告"
                    onAction={() => {
                      setWalletTab("generate");
                      setReportStep(1);
                    }}
                  />
                )}
              </div>
            </div>
            ) : null}

            {walletTab === "credits" ? (
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#13171A] p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <WalletCards className="size-4 text-[#E8D4A8]" />
                  <h3 className="font-semibold text-white font-bold">点数流水</h3>
                </div>
                <span className="rounded bg-[#13171A] px-2.5 py-1 text-xs text-white/75 font-medium">{creditHistory.length} 笔</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-white/75 font-medium">{creditHistoryMessage}</p>
              <div className="mt-3 max-h-96 overflow-y-auto pr-1 scrollbar-soft">
                {creditHistory.length ? (
                  creditHistory.map((record) => {
                    const isIncome = record.amount > 0;

                    return (
                      <div key={record.id} className="border-t border-white/10 py-3 first:border-t-0">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-[#E8D4A8]">{formatCreditSource(record.source)}</p>
                            <p className="mt-1 line-clamp-2 text-xs leading-5 text-white/75 font-medium">{record.description}</p>
                            <p className="mt-1 text-[11px] text-white/38">{record.createdAt}</p>
                          </div>
                          <span
                            className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-semibold ${
                              isIncome ? "bg-[#04c9db]/15 text-[#04c9db]" : "bg-rose-500/15 text-rose-300"
                            }`}
                          >
                            {formatCreditAmount(record.amount)}
                          </span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="rounded border border-dashed border-black/12 bg-[#13171A] p-4 text-sm leading-6 text-white/75 font-medium">
                    还没有点数消费记录。之后生成报告、问 AI、问卦、生成符印、充值或获得奖励，都会记录在这里。
                  </div>
                )}
              </div>
            </div>
            ) : null}
          </div>

          {walletTab === "archive" ? (
          <div className="rounded-2xl border border-white/10 bg-[#13171A] p-4 shadow-sm sm:p-5">
            {selectedReport ? (
              <div>
                {(() => {
                  const selectedReportContent = normalizedReportContent(selectedReport);

                  return (
                    <>
                <div className="overflow-hidden rounded border border-[#C79A54]/35 bg-[#0D1012]/90 shadow-sm">
                  <div className="bg-[#102F38] p-5 text-white">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C79A54]">Premium Report Preview</p>
                    <h3 className="mt-3 text-3xl font-semibold leading-tight text-white font-bold">{selectedReport.title}</h3>
                    <div className="mt-4 grid gap-2 rounded border border-white/10 bg-white/8 p-3 text-sm text-white/70 sm:grid-cols-2">
                      <span>对象：{reportSubjectName(selectedReport)}</span>
                      <span>时间：{selectedReport.createdAt}</span>
                      <span>消耗：{selectedReport.points} 点</span>
                      <span>状态：已保存</span>
                    </div>
                  </div>

                  <div className="grid gap-3 p-4 sm:grid-cols-3">
                    {[
                      ["完整内容", `${selectedReportContent.sections.length} 节`],
                      ["报告类型", selectedReport.tag],
                      ["可下载", "JPG / SVG / TXT"]
                    ].map(([label, value]) => (
                      <div key={label} className="rounded border border-white/10 bg-[#13171A] p-3">
                        <p className="text-xs text-white/60 font-medium">{label}</p>
                        <p className="mt-1 font-semibold text-[#E8D4A8] text-white font-bold">{value}</p>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-white/10 p-4">
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setIsFullReportOpen(true)}
                        className="inline-flex items-center gap-2 rounded bg-[#1495A0] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#0F7F88]"
                      >
                        <Eye className="size-4" /> 打开完整报告
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReportSvg(selectedReport, memberProfile)}
                        className="inline-flex items-center gap-2 rounded border border-[#C79A54]/45 bg-[#C79A54]/10 px-4 py-2 text-sm font-semibold text-[#E8D4A8]"
                      >
                        <Download className="size-4" /> 下载 SVG
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReportJpg(selectedReport, memberProfile)}
                        className="inline-flex items-center gap-2 rounded border border-[#C79A54]/45 bg-[#13171A] px-4 py-2 text-sm font-semibold text-[#E8D4A8]"
                      >
                        <Download className="size-4" /> 下载 JPG
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadReport(selectedReport, memberProfile)}
                        className="inline-flex items-center gap-2 rounded border border-white/10 bg-[#0D1012]/90 px-4 py-2 text-sm font-semibold text-[#E8D4A8]"
                      >
                        <Download className="size-4" /> 下载 TXT
                      </button>
                    </div>
                  </div>
                </div>

                <div className="mt-5 rounded border border-[#C79A54]/30 bg-[#C79A54]/10 p-4">
                  <p className="text-sm font-semibold text-[#E8D4A8]">报告摘要</p>
                  <p className="mt-2 text-sm leading-6 text-white/90 font-semibold">{selectedReportContent.summary}</p>
                </div>

                <div className="mt-5 grid gap-2.5">
                  {selectedReportContent.sections.map((section, idx) => (
                    <details
                      key={section.title}
                      open={idx === 0}
                      className="group rounded-2xl border border-white/10 bg-[#13171A] p-4 transition open:border-[#C79A54]/35"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-bold text-white">
                        <span className="text-sm sm:text-base">{section.title}</span>
                        <ChevronRight className="size-4 shrink-0 text-[#C79A54] transition-transform group-open:rotate-90" />
                      </summary>
                      <p className="mt-3 border-t border-white/10 pt-3 text-sm leading-7 text-white/85">
                        {section.content}
                      </p>
                    </details>
                  ))}
                </div>

                <p className="mt-5 rounded bg-[#13171A] p-3 text-xs leading-5 text-white/75 font-medium">
                  免责声明：本报告为 AI 命理与风水辅助建议，仅供参考，不构成投资、医疗、法律或重大人生决策的唯一依据。
                </p>
                    </>
                  );
                })()}
              </div>
            ) : (
              <div className="overflow-hidden rounded border border-[#C79A54]/35 bg-[#0D1012]/90 shadow-sm">
                <div className="bg-[#102F38] p-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C79A54]">Sample Preview</p>
                  <h3 className="mt-3 text-3xl font-semibold leading-tight text-white font-bold">高级命理报告预览</h3>
                  <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">生成后会在这里显示完整报告封面、核心洞察、行动建议与下载入口。</p>
                </div>
                <div className="grid gap-3 p-5 sm:grid-cols-3">
                  {[
                    ["01", "命理格局", "判断底层优势、风险与长期方向"],
                    ["02", "当下问题", "拆解当前决策、阻力与转折点"],
                    ["03", "行动建议", "输出通关、危机处理、产品与仪式建议"]
                  ].map(([step, title, desc]) => (
                    <div key={step} className="rounded border border-white/10 bg-[#13171A] p-4">
                      <p className="text-xs font-semibold text-[#C79A54]">{step}</p>
                      <p className="mt-2 font-semibold text-[#E8D4A8] text-white font-bold">{title}</p>
                      <p className="mt-2 text-xs leading-5 text-white/75 font-medium">{desc}</p>
                    </div>
                  ))}
                </div>
                <div className="border-t border-white/10 p-5">
                  <p className="rounded bg-[#13171A] p-4 text-sm leading-6 text-white/90 font-semibold">
                    建议先选择左侧「综合命理报告」，确认资料后生成。报告会自动保存，之后可随时找回与下载。
                  </p>
                </div>
              </div>
            )}
          </div>
          ) : null}
          <p className="mt-3 rounded-xl bg-[#13171A] px-4 py-3 text-xs text-white/75 font-medium">{reportMessage}</p>
        </div>
      </div>
      {selectedReport && isFullReportOpen ? (
        <FullReportView report={selectedReport} memberProfile={memberProfile} onClose={() => setIsFullReportOpen(false)} />
      ) : null}
    </section>
  );
}

