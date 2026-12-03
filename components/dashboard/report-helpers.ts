import { reportTypes } from "@/lib/data";
import { getMingliCalendar } from "@/lib/mingli-calendar";
import type { BaziAnalysis } from "@/lib/bazi-engine";
import type { MemberProfile } from "@/lib/member-profile";
import {
  attachLunarFields,
  buildLocalDate,
  getAutoLunarDate,
  getChineseHourBranch,
  normalizeDateForInput,
  parseHourFromTime,
  preferProfileDate,
  preferProfileTime
} from "@/components/dashboard/shared";

export type SavedReport = {
  id: string;
  title: string;
  tag: string;
  points: number;
  createdAt: string;
  summary: string;
  metadata?: {
    kind?: "bazi_destiny" | "meihua_divination" | "ziwei_destiny" | "numerology_life_path" | "integrated_destiny";
    baziInput?: BaziReportInput;
    baziAnalysis?: BaziAnalysis;
    meihuaInput?: MeihuaReportInput;
    ziweiInput?: ZiweiReportInput;
    ziweiChart?: ZiweiChartSnapshot;
    numerologyInput?: NumerologyReportInput;
    integratedInput?: IntegratedReportInput;
    integratedScores?: Record<string, number>;
    integratedActions?: Record<string, string[]>;
  };
  sections: {
    title: string;
    content: string;
  }[];
};

export type CreditHistoryRecord = {
  id: string;
  amount: number;
  source: string;
  description: string;
  createdAt: string;
};

export type IntegratedAiContent = Pick<SavedReport, "summary" | "sections"> & {
  scores?: Record<string, number>;
  actions?: Record<string, string[]>;
};


export type BaziReportInput = {
  fullName: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  calendarType: "Gregorian" | "Lunar";
  lunarDate?: string;
  birthHourBranch?: string;
  focus: "career" | "wealth" | "relationship" | "health" | "business" | "yearly luck";
};

export type BaziPillar = {
  label: string;
  stem: string;
  branch: string;
  hiddenStems: string;
  tenGods: string;
  naYin: string;
  emptyBranch: string;
};

export type MeihuaReportInput = {
  fullName: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  lunarDate?: string;
  birthHourBranch?: string;
  questionCategory: "career" | "wealth" | "relationship" | "health" | "business" | "legal" | "travel";
  specificQuestion: string;
  divinationDateTime: string;
  manualNumbers: string;
  mode: "random" | "time";
};

export type ZiweiReportInput = {
  fullName: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  calendarType: "Gregorian" | "Lunar";
  lunarDate?: string;
  birthHourBranch?: string;
  focus: "career" | "wealth" | "relationship" | "health" | "business" | "annual luck";
};

export type ZiweiChartSnapshot = {
  engine?: string;
  mainPalaceBranch?: string;
  bodyPalaceBranch?: string;
  fiveElementName?: string;
  fiveElementNum?: number | string;
  ziweiBranch?: string;
  horoscopeDirection?: 1 | -1;
  lunarDate?: string;
  fourPillarsText?: string;
  zodiac?: string;
  chartNotes?: string;
  palaces?: Array<{
    index: number;
    palace: string;
    palaceName: string;
    branch: string;
    stem: string;
    age: string;
    majorStars: string[];
    minorStars: string[];
    stars: string;
    minor: string;
    transform: string;
    flying: string[];
    summary: string;
  }>;
  currentHoroscope?: Array<{ palaceName: string; age: number; yearly: number; yearlyText: string }>;
};

export type NumerologyReportInput = {
  fullName: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  lunarDate?: string;
  birthHourBranch?: string;
  focus: "career" | "wealth" | "relationship" | "personal growth" | "business" | "yearly luck";
};

export type IntegratedReportInput = {
  fullName: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  calendarType: "Gregorian" | "Lunar";
  lunarDate?: string;
  birthHourBranch?: string;
  focus: "career" | "wealth" | "relationship" | "health" | "business" | "yearly luck";
  questionCategory: MeihuaReportInput["questionCategory"];
  specificQuestion: string;
  divinationDateTime: string;
  manualNumbers: string;
  mode: MeihuaReportInput["mode"];
};

export type ReportDemandPreset = {
  title: string;
  focus: IntegratedReportInput["focus"];
  questionCategory: IntegratedReportInput["questionCategory"];
  specificQuestion: string;
  message: string;
};

export type ReportSubjectProfile = {
  id: string;
  label: string;
  fullName: string;
  gender: string;
  birthDate: string;
  birthTime: string;
  birthLocation: string;
  calendarType: "Gregorian" | "Lunar";
};

export const numerologyReportCost = 480;
export const meihuaReportCost = 580;
export const baziReportCost = 880;
export const ziweiReportCost = 1080;
export const integratedReportCost = 1580;
export const baziDisclaimer =
  "This report is based on traditional metaphysics and is for cultural reference, self-reflection, and personal planning only. It is not financial, legal, medical, or professional advice.";
export const meihuaDisclaimer =
  "This report is based on traditional Mei Hua Yi Shu metaphysics and is for cultural reference, self-reflection, and personal planning only. It is not financial, legal, medical, or professional advice.";
export const ziweiDisclaimer =
  "This report is based on traditional Zi Wei Dou Shu metaphysics and is for cultural reference, self-reflection, and personal planning only. It is not financial, legal, medical, or professional advice.";
export const numerologyDisclaimer =
  "This report is based on numerology principles and is for cultural reference, self-reflection, and personal planning only. It is not financial, legal, medical, or professional advice.";

export const focusLabels: Record<BaziReportInput["focus"], string> = {
  career: "事业",
  wealth: "财运",
  relationship: "感情",
  health: "健康",
  business: "商业",
  "yearly luck": "流年"
};

export const meihuaCategoryLabels: Record<MeihuaReportInput["questionCategory"], string> = {
  career: "事业",
  wealth: "财运",
  relationship: "感情",
  health: "健康",
  business: "商业",
  legal: "法律 / 冲突",
  travel: "出行 / 搬迁"
};

export const ziweiFocusLabels: Record<ZiweiReportInput["focus"], string> = {
  career: "事业",
  wealth: "财运",
  relationship: "感情",
  health: "健康",
  business: "商业",
  "annual luck": "流年"
};

export const numerologyFocusLabels: Record<NumerologyReportInput["focus"], string> = {
  career: "事业",
  wealth: "财富",
  relationship: "关系",
  "personal growth": "个人成长",
  business: "商业",
  "yearly luck": "年度运势"
};

export const integratedFocusLabels: Record<IntegratedReportInput["focus"], string> = focusLabels;

export const reportContent: Record<string, Omit<SavedReport, "id" | "createdAt" | "tag" | "points">> = {
  八字命理测算完整报告: {
    title: "八字命理测算完整报告",
    summary: "命局以戊土日主为核心，五行土金较明显，适合先稳结构、定标准、再借水木之气打开流动与成长。",
    sections: [
      { title: "命局主轴", content: "日主戊土重稳定、责任与承载，遇金旺则利表达、技术与规则输出，遇水木则打开财流、学习与事业成长。" },
      { title: "事业财运", content: "适合经营、管理、顾问、地产空间、教育培训、系统化服务与需要长期信用累积的行业。财运宜守正现金流，再逐步扩张。" },
      { title: "行动建议", content: "今年先建立标准作业、现金流表与合作边界。重要决策前先复盘时机、资源、人和，再决定推进节奏。" }
    ]
  },
  梅花易数测算完整报告: {
    title: "梅花易数测算完整报告",
    summary: "此卦以当下问题为中心，先看本卦定位现状，再看动爻与变卦判断转折，适合用来做短线决策和行动窗口判断。",
    sections: [
      { title: "现状判断", content: "当前局势宜先观察，不宜急推。真正的关键在于厘清体用关系，分辨自己能控制的部分和外部变化。" },
      { title: "趋势推演", content: "变卦显示事情会有转圜空间，但需要等待沟通窗口和节奏变化，避免在阻力最大时硬碰硬。" },
      { title: "行动建议", content: "先整理资料、确认边界、选择吉时推进。若涉及财务、法律、健康等事项，请同步咨询专业人士。" }
    ]
  },
  紫微斗数命盘详细解析报告: {
    title: "紫微斗数命盘详细解析报告",
    summary: "此命盘以命宫格局为主轴，结合身宫、大限、流年与十二宫状态，帮助看清事业、财富、关系与人生阶段节奏。",
    sections: [
      { title: "命宫总论", content: "命宫主个性、格局与人生主轴。此盘适合以专业、责任、资源整合为核心，先建立长期可信度，再逐步扩大影响力。" },
      { title: "事业财帛", content: "官禄宫与财帛宫显示适合系统化服务、管理、顾问、教育与商业运营。财运宜从正财、长期合作和可复制产品中累积。" },
      { title: "行动建议", content: "重要阶段先看大限，再看流年触发点。重大合作、投资或转型需保留复盘、预算和风险边界。" }
    ]
  },
  数字命理测算完整报告: {
    title: "数字命理测算完整报告",
    summary: "数字命理以出生日期与姓名能量为基础，读取生命路径、命运数、灵魂渴望与年度节奏，帮助你看清优势、课题与行动方向。",
    sections: [
      { title: "核心数字", content: "生命路径数看人生主线，命运数看外在使命，灵魂渴望数看内在驱动力，人格数看外界感知。" },
      { title: "能量分布", content: "1-9 数字能量可观察表达力、行动力、关系力、秩序感与灵性直觉，缺失数字代表需要主动训练的课题。" },
      { title: "行动建议", content: "把优势变成稳定习惯，把缺口变成训练计划。重要年份先设目标，再用季度复盘校准方向。" }
    ]
  },
  综合命理决策报告: {
    title: "综合命理决策报告",
    summary: "综合报告以八字看底层命局，紫微看人生宫位与阶段，梅花易数看当前问题趋势，数字命理看人格节奏，最后整合成可执行策略。",
    sections: [
      { title: "四术交叉判断", content: "八字负责五行强弱与人生基础，紫微负责十二宫与阶段趋势，梅花负责当下问题的动爻转折，数字命理负责个人节奏与行为模式。" },
      { title: "当前策略", content: "先用八字与紫微判断长期方向，再以梅花确认短线时机，以数字命理校准执行习惯，避免只看单一系统导致判断偏差。" },
      { title: "行动建议", content: "重大决策建议分三步：先看方向是否匹配，再看时机是否成熟，最后看资源、人和、风险边界是否完整。" }
    ]
  },
  财运报告: {
    title: "财运报告",
    summary: "近期财运以守正为主，适合先稳定现金流，再寻找低风险扩张机会。",
    sections: [
      { title: "财运趋势", content: "正财稳定，偏财不宜冒进。未来 14 天适合整理账目、回收应收款、减少情绪型消费。" },
      { title: "风险提醒", content: "不宜在信息不足时做大额投资，尤其避免听信未经验证的快速收益承诺。" },
      { title: "行动建议", content: "把预算分成固定支出、成长投入和机会资金三类，每周复盘一次资金流向。" }
    ]
  },
  事业报告: {
    title: "事业报告",
    summary: "事业能量偏向合作与资源整合，适合主动沟通，但不宜一次承诺过多。",
    sections: [
      { title: "事业趋势", content: "当前适合推进谈判、提案、客户关系维护，尤其有利于把旧资源重新整理成新机会。" },
      { title: "风险提醒", content: "容易因为想快速扩张而分散注意力，需要先确认优先级与执行节奏。" },
      { title: "行动建议", content: "本周先锁定一个最重要合作对象，准备清晰方案、预算和下一步时间表。" }
    ]
  },
  合盘报告: {
    title: "合盘报告",
    summary: "关系互动重点在沟通节奏与边界，适合用温和方式确认真实需求。",
    sections: [
      { title: "关系状态", content: "双方有互补空间，但沟通速度不同，容易出现一方想推进、一方想观察的节奏差。" },
      { title: "风险提醒", content: "避免用试探代替表达，也不要把短期情绪当成长期判断。" },
      { title: "行动建议", content: "选择轻松场景沟通，先谈事实与期待，再谈承诺与计划。" }
    ]
  },
  流年报告: {
    title: "流年报告",
    summary: "今年适合先打基础再放大成果，关键在长期布局与稳定复盘。",
    sections: [
      { title: "年度主题", content: "流年重点是累积信用、提升专业度和建立可持续收入结构。" },
      { title: "风险提醒", content: "上半年不宜频繁换方向，下半年适合把成熟项目系统化。" },
      { title: "行动建议", content: "每季度设定一个核心目标，围绕现金流、能力、关系三条线推进。" }
    ]
  },
  开业择日报告: {
    title: "开业择日报告",
    summary: "开业策略宜先稳后旺，日期选择需配合行业属性、负责人命盘与场地动线。",
    sections: [
      { title: "择日方向", content: "优先选择有利于签约、启动、曝光和稳定客流的日期，并避开冲动决策日。" },
      { title: "空间建议", content: "入口保持明亮整洁，收银与接待区宜减少杂物，强化第一眼信任感。" },
      { title: "行动建议", content: "开业前 7 天完成试运营、客户邀约、动线测试和开业当天 SOP。" }
    ]
  },
  公司风水初步分析: {
    title: "公司风水初步分析",
    summary: "公司空间重点在动线、采光、座位方向与团队沟通区的能量分布。",
    sections: [
      { title: "空间观察", content: "办公区需要保持核心通道清晰，管理位应避免背后空荡或长期受干扰。" },
      { title: "风险提醒", content: "杂物堆积、暗角、座位冲门和团队沟通断层，都会影响执行效率。" },
      { title: "行动建议", content: "先从入口、会议区、负责人座位和财务文件区四个位置做基础调整。" }
    ]
  }
};

export const reportStorageKey = "ai-fengshui-saved-reports";
export const reportProfileStorageKey = "ai-fengshui-report-subject-profiles";

export function formatReportText(report: SavedReport, memberProfile: MemberProfile) {
  const content = normalizedReportContent(report);

  return [
    `AI Feng Shui Master - ${report.title}`,
    `分析对象：${memberProfile.name}`,
    `出生资料：${memberProfile.birthDate}，${memberProfile.birthTimeLabel}，${memberProfile.gender}`,
    `联系方式：${memberProfile.email}${memberProfile.phone ? ` / ${memberProfile.phone}` : ""}`,
    `生成时间：${report.createdAt}`,
    `类型：${report.tag}`,
    "",
    "报告摘要",
    content.summary,
    "",
    ...content.sections.flatMap((section) => [section.title, section.content, ""]),
    "免责声明：本报告为 AI 命理与风水辅助建议，仅供参考，不构成投资、医疗、法律或重大人生决策的唯一依据。"
  ].join("\n");
}

export function createSavedReport(report: (typeof reportTypes)[number]): SavedReport {
  const content = reportContent[report.title] || reportContent["财运报告"];

  return {
    id: `${report.title}-${Date.now()}`,
    title: content.title,
    tag: report.tag,
    points: report.points,
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    summary: content.summary,
    sections: content.sections
  };
}

export function defaultBaziReportInput(memberProfile: MemberProfile): BaziReportInput {
  return attachLunarFields({
    fullName: memberProfile.name,
    gender: memberProfile.gender,
    birthDate: normalizeDateForInput(memberProfile.birthDate),
    birthTime: memberProfile.birthTime,
    birthLocation: memberProfile.region,
    calendarType: "Gregorian",
    focus: "career"
  });
}

export function defaultMeihuaReportInput(memberProfile: MemberProfile): MeihuaReportInput {
  return attachLunarFields({
    fullName: memberProfile.name,
    gender: memberProfile.gender,
    birthDate: normalizeDateForInput(memberProfile.birthDate),
    birthTime: memberProfile.birthTime,
    birthLocation: memberProfile.region,
    questionCategory: "business",
    specificQuestion: "我现在是否适合推进这个重要计划？",
    divinationDateTime: new Date().toISOString().slice(0, 16),
    manualNumbers: "8, 6, 3",
    mode: "time"
  });
}

export function defaultZiweiReportInput(memberProfile: MemberProfile): ZiweiReportInput {
  return attachLunarFields({
    fullName: memberProfile.name,
    gender: memberProfile.gender,
    birthDate: normalizeDateForInput(memberProfile.birthDate),
    birthTime: memberProfile.birthTime,
    birthLocation: memberProfile.region,
    calendarType: "Gregorian",
    focus: "career"
  });
}

export function defaultNumerologyReportInput(memberProfile: MemberProfile): NumerologyReportInput {
  return attachLunarFields({
    fullName: memberProfile.name,
    gender: memberProfile.gender,
    birthDate: normalizeDateForInput(memberProfile.birthDate),
    birthTime: memberProfile.birthTime,
    focus: "personal growth"
  });
}

export function defaultIntegratedReportInput(memberProfile: MemberProfile): IntegratedReportInput {
  return attachLunarFields({
    fullName: memberProfile.name,
    gender: memberProfile.gender,
    birthDate: normalizeDateForInput(memberProfile.birthDate),
    birthTime: memberProfile.birthTime,
    birthLocation: memberProfile.region,
    calendarType: "Gregorian",
    focus: "business",
    questionCategory: "business",
    specificQuestion: "我现在最重要的下一步应该怎么选择？",
    divinationDateTime: new Date().toISOString().slice(0, 16),
    manualNumbers: "8, 6, 3",
    mode: "time"
  });
}

export function focusForGeneralReport(title: string): IntegratedReportInput["focus"] {
  if (title.includes("财")) return "wealth";
  if (title.includes("感") || title.includes("合盘")) return "relationship";
  if (title.includes("流年")) return "yearly luck";
  if (title.includes("开业") || title.includes("公司") || title.includes("商业")) return "business";
  return "career";
}

export function questionCategoryForGeneralReport(title: string): MeihuaReportInput["questionCategory"] {
  if (title.includes("财")) return "wealth";
  if (title.includes("感") || title.includes("合盘")) return "relationship";
  if (title.includes("公司") || title.includes("开业")) return "business";
  return "career";
}

export function questionForGeneralReport(title: string) {
  const questions: Record<string, string> = {
    财运报告: "我接下来 90 天的财务机会、现金流风险与行动重点是什么？",
    事业报告: "我当前事业应该主动推进、调整方向，还是先稳定基础？",
    合盘报告: "这段关系或合作的真实状态、适配度与沟通重点是什么？",
    流年报告: "我今年的主要机会、风险与阶段行动重点是什么？",
    开业择日报告: "这个开业计划的时机、风险与启动策略是否合适？",
    公司风水初步分析: "公司当前空间、团队与业务节奏最需要先调整什么？"
  };

  return questions[title] || `请围绕「${title}」给出四术合参分析。`;
}

export function generalReportInputFromMember(reportTitle: string, memberProfile: MemberProfile): IntegratedReportInput {
  return {
    ...defaultIntegratedReportInput(memberProfile),
    focus: focusForGeneralReport(reportTitle),
    questionCategory: questionCategoryForGeneralReport(reportTitle),
    specificQuestion: questionForGeneralReport(reportTitle)
  };
}

export function subjectProfileFromIntegratedInput(input: IntegratedReportInput): ReportSubjectProfile {
  return {
    id: `${input.fullName || "profile"}-${input.birthDate || Date.now()}-${Date.now()}`,
    label: `${input.fullName || "未命名"}｜${input.birthDate || "未填生日"}`,
    fullName: input.fullName,
    gender: input.gender,
    birthDate: input.birthDate,
    birthTime: input.birthTime,
    birthLocation: input.birthLocation,
    calendarType: input.calendarType
  };
}

export function applySubjectProfileToIntegratedInput(current: IntegratedReportInput, profile: ReportSubjectProfile): IntegratedReportInput {
  return {
    ...current,
    fullName: profile.fullName,
    gender: profile.gender,
    birthDate: profile.birthDate,
    birthTime: profile.birthTime,
    birthLocation: profile.birthLocation,
    calendarType: profile.calendarType
  };
}

export function createBaziDestinyReport(input: BaziReportInput, aiContent?: Pick<SavedReport, "summary" | "sections">, baziAnalysis?: BaziAnalysis): SavedReport {
  const normalizedInput = attachLunarFields(input);
  const focusLabel = focusLabels[input.focus];

  return {
    id: `bazi-destiny-${Date.now()}`,
    title: "八字命理测算完整报告",
    tag: "命盘",
    points: baziReportCost,
    metadata: {
      kind: "bazi_destiny",
      baziInput: normalizedInput,
      baziAnalysis
    },
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    summary: aiContent?.summary || `${normalizedInput.fullName} 的八字报告已围绕「${focusLabel}」生成。整体命局重视稳定、规划与长期累积，适合先建立标准，再借流动资源打开机会。`,
    sections: aiContent?.sections?.length
      ? aiContent.sections
      : [
          {
            title: "命局总论",
            content: `以公历 ${normalizedInput.birthDate} ${normalizedInput.birthTime || "未提供时辰"}（${normalizedInput.lunarDate || "农历待换算"}）、${normalizedInput.birthLocation || "未提供出生地"} 为基础，报告从四柱、十神、五行强弱、大运与流年综合判断，重点观察${focusLabel}相关趋势。`
          },
          {
            title: "重点方向",
            content: "当前适合先整理资源、现金流、合作边界与执行节奏。若要扩大事业或投资，应先看清风险、时间窗口与自身承载力。"
          },
          {
            title: "实用建议",
            content: "用木水之气疏通成长与财流，用金的规则感建立表达与系统，用土的稳定性做长期复盘。避免因急于证明自己而过度承诺。"
          }
        ]
  };
}

export function createMeihuaDivinationReport(input: MeihuaReportInput, aiContent?: Pick<SavedReport, "summary" | "sections">): SavedReport {
  const normalizedInput = attachLunarFields(input);
  const category = meihuaCategoryLabels[input.questionCategory];

  return {
    id: `meihua-divination-${Date.now()}`,
    title: "梅花易数测算完整报告",
    tag: "占断",
    points: meihuaReportCost,
    metadata: {
      kind: "meihua_divination",
      meihuaInput: normalizedInput
    },
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    summary:
      aiContent?.summary ||
      `${normalizedInput.fullName} 的梅花易数报告已围绕「${category}」问题生成。本卦看现状，动爻看转折，变卦看趋势，重点是选择合适时机和行动方式。`,
    sections: aiContent?.sections?.length
      ? aiContent.sections
      : [
          { title: "现状判断", content: `问题：${normalizedInput.specificQuestion || category}。当前宜先观局势，确认体用关系，不宜急于硬推。` },
          { title: "转折趋势", content: "动爻提示事情会在沟通、时间或资源配置上出现变化，先守后动更稳。" },
          { title: "行动建议", content: "先整理资料与边界，选择有利时间窗口推进；若遇冲突，以缓和沟通和证据整理为先。" }
        ]
  };
}

export function createZiweiDestinyReport(input: ZiweiReportInput, aiContent?: Pick<SavedReport, "summary" | "sections">, ziweiChart?: ZiweiChartSnapshot): SavedReport {
  const normalizedInput = attachLunarFields(input);
  const focusLabel = ziweiFocusLabels[input.focus];

  return {
    id: `ziwei-destiny-${Date.now()}`,
    title: "紫微斗数命盘详细解析报告",
    tag: "紫微",
    points: ziweiReportCost,
    metadata: {
      kind: "ziwei_destiny",
      ziweiInput: normalizedInput,
      ziweiChart
    },
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    summary:
      aiContent?.summary ||
      `${normalizedInput.fullName} 的紫微斗数命盘已围绕「${focusLabel}」生成。报告重点读取命宫、身宫、官禄宫、财帛宫、大限与流年触发。`,
    sections: aiContent?.sections?.length
      ? aiContent.sections
      : [
          { title: "命宫总论", content: "命宫主个性、格局与人生主轴。此盘适合以专业、责任和资源整合为核心，稳步建立影响力。" },
          { title: "事业财帛", content: "事业适合系统化服务、管理、顾问、教育与商业运营。财运宜走长期合作与可复制产品路线。" },
          { title: "行动建议", content: "先看大限阶段，再看流年触发。重大决策需保留预算、风险边界和复盘节奏。" }
        ]
  };
}

export function createNumerologyLifePathReport(input: NumerologyReportInput, aiContent?: Pick<SavedReport, "summary" | "sections">): SavedReport {
  const normalizedInput = attachLunarFields(input);
  const focusLabel = numerologyFocusLabels[input.focus];

  return {
    id: `numerology-life-path-${Date.now()}`,
    title: "数字命理测算完整报告",
    tag: "数字",
    points: numerologyReportCost,
    metadata: {
      kind: "numerology_life_path",
      numerologyInput: normalizedInput
    },
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    summary:
      aiContent?.summary ||
      `${normalizedInput.fullName} 的数字命理报告已围绕「${focusLabel}」生成。报告重点读取生命路径数、命运数、灵魂渴望数、人格数、生日数、成熟数与个人年数。`,
    sections: aiContent?.sections?.length
      ? aiContent.sections
      : [
          { title: "核心数字", content: "生命路径数代表人生主线，命运数代表外在使命，灵魂渴望数代表内在驱动力，人格数代表外界感知。" },
          { title: "能量分布", content: "1-9 数字能量显示表达、行动、关系、稳定、自由、责任、洞察、财富与完成力。缺失数字是可训练的成长课题。" },
          { title: "行动建议", content: "把天赋转化为固定节奏，把年度主题拆成季度行动。重要合作前先确认边界、资源与时间表。" }
        ]
  };
}

export function createIntegratedDestinyReport(input: IntegratedReportInput, aiContent?: IntegratedAiContent): SavedReport {
  const normalizedInput = attachLunarFields(input);
  const focusLabel = integratedFocusLabels[input.focus];
  const ziweiFocus = input.focus === "yearly luck" ? "annual luck" : input.focus;
  const numerologyFocus = input.focus === "health" ? "personal growth" : input.focus;

  return {
    id: `integrated-destiny-${Date.now()}`,
    title: "综合命理合参完整报告",
    tag: "综合",
    points: integratedReportCost,
    metadata: {
      kind: "integrated_destiny",
      integratedInput: normalizedInput,
      baziInput: {
        fullName: normalizedInput.fullName,
        gender: normalizedInput.gender,
        birthDate: normalizedInput.birthDate,
        birthTime: normalizedInput.birthTime,
        birthLocation: normalizedInput.birthLocation,
        calendarType: normalizedInput.calendarType,
        lunarDate: normalizedInput.lunarDate,
        birthHourBranch: normalizedInput.birthHourBranch,
        focus: input.focus
      },
      ziweiInput: {
        fullName: normalizedInput.fullName,
        gender: normalizedInput.gender,
        birthDate: normalizedInput.birthDate,
        birthTime: normalizedInput.birthTime,
        birthLocation: normalizedInput.birthLocation,
        calendarType: normalizedInput.calendarType,
        lunarDate: normalizedInput.lunarDate,
        birthHourBranch: normalizedInput.birthHourBranch,
        focus: ziweiFocus
      } as ZiweiReportInput,
      meihuaInput: {
        fullName: normalizedInput.fullName,
        gender: normalizedInput.gender,
        birthDate: normalizedInput.birthDate,
        birthTime: normalizedInput.birthTime,
        birthLocation: normalizedInput.birthLocation,
        lunarDate: normalizedInput.lunarDate,
        birthHourBranch: normalizedInput.birthHourBranch,
        questionCategory: input.questionCategory,
        specificQuestion: input.specificQuestion,
        divinationDateTime: input.divinationDateTime,
        manualNumbers: input.manualNumbers,
        mode: input.mode
      },
      numerologyInput: {
        fullName: normalizedInput.fullName,
        gender: normalizedInput.gender,
        birthDate: normalizedInput.birthDate,
        birthTime: normalizedInput.birthTime,
        lunarDate: normalizedInput.lunarDate,
        birthHourBranch: normalizedInput.birthHourBranch,
        focus: numerologyFocus
      } as NumerologyReportInput,
      integratedScores: aiContent?.scores,
      integratedActions: aiContent?.actions
    },
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(new Date()),
    summary:
      aiContent?.summary ||
      `${normalizedInput.fullName} 的个人命理综合报告已围绕「${focusLabel}」生成。报告会从个人底层性格、当前阶段、关键问题、风险处理、通关方式、产品与仪式建议等角度给出完整拆解。`,
    sections: aiContent?.sections?.length
      ? aiContent.sections
      : [
          { title: "一、个人命格总论", content: "你适合先建立稳定结构，再逐步打开机会。优势在于能观察细节、整理资源、累积长期信任；弱点是压力大时容易想太多，导致行动变慢或沟通不够直接。" },
          { title: "二、当前阶段状态", content: `围绕「${input.specificQuestion || "当前关键问题"}」，现在更像整理与校准期。适合先确认目标、资源、人和与风险边界，不宜因为一时焦虑而做不可逆决定。` },
          { title: "三、事业与财富建议", content: "事业上适合走专业化、流程化、可复制的方向。财务上要优先管理现金流、合约、预算与回款节奏。任何合作都要先写清楚角色、分账、责任和退出机制。" },
          { title: "四、关系与健康提醒", content: "关系中要避免承担过多情绪压力。健康方面只作生活提醒：规律睡眠、减少熬夜、固定运动与情绪释放比短期补救更重要；身体不适必须咨询医疗专业人士。" },
          { title: "五、通关与危机处理", content: "遇到阻滞时先暂停 24 小时，把问题写成事实、风险、选择三栏，再做小规模验证。适合用整理空间、清楚边界、固定复盘来通关。" },
          { title: "六、产品与仪式建议", content: "可使用九运香、白水晶、金属收纳或办公室布局用品帮助聚焦，但重点不是物件本身，而是配合固定仪式：点香 9 分钟、写下一件最重要行动、完成后整理桌面。" },
          { title: "七、30 天行动节奏", content: "未来 30 天先做清理与校准：整理资料、确认预算、重排优先级，并把最重要的合作或计划写成可追踪清单。不要一次处理太多方向，先让一个关键事项稳定推进。" },
          { title: "八、60 天资源布局", content: "60 天内适合做小范围测试，例如试跑服务、接触合作对象、复盘客户反馈或优化产品内容。重点不是立刻放大，而是看清谁能配合、什么能成交、哪里需要补强。" },
          { title: "九、90 天扩张判断", content: "90 天后才适合评估是否扩大投入。判断标准包括现金流是否稳定、团队是否能承接、客户是否有复购，以及自己是否还能保持健康节奏。若其中两项不足，应先稳盘再扩张。" },
          { title: "十、最终提醒", content: "命理分析的价值在于帮助你看清节奏，而不是替代现实判断。重要财务、法律、医疗事项必须咨询专业人士；本报告更适合用来做自我觉察、规划排序和行动提醒。" }
        ]
  };
}

export function visibleReportSections(report: SavedReport) {
  return report.sections.filter((section) => section.title !== "__metadata");
}

export function parseEmbeddedReportPayload(text?: string) {
  if (!text || !text.includes("{") || !text.includes("summary")) {
    return null;
  }

  const candidates = [
    text.trim(),
    text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim(),
    text.match(/\{[\s\S]*\}/)?.[0] || ""
  ].filter(Boolean);

  for (const candidate of candidates) {
    try {
      let parsed = JSON.parse(candidate) as unknown;

      if (typeof parsed === "string") {
        parsed = JSON.parse(parsed.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim()) as unknown;
      }

      if (parsed && typeof parsed === "object") {
        const payload = parsed as { summary?: unknown; sections?: unknown };
        const sections = Array.isArray(payload.sections)
          ? payload.sections
              .map((section) => {
                if (!section || typeof section !== "object") {
                  return null;
                }

                const item = section as { title?: unknown; content?: unknown };
                const title = typeof item.title === "string" ? item.title.trim() : "";
                const content = typeof item.content === "string" ? item.content.trim() : "";

                return title && content ? { title, content } : null;
              })
              .filter((section): section is SavedReport["sections"][number] => Boolean(section))
          : [];

        return {
          summary: typeof payload.summary === "string" ? payload.summary.trim() : "",
          sections
        };
      }
    } catch {
      // Existing saved reports may contain raw JSON fragments; try the next candidate.
    }
  }

  return null;
}

export function normalizedReportContent(report: SavedReport) {
  const directSections = visibleReportSections(report);
  const embedded =
    parseEmbeddedReportPayload(report.summary) ||
    parseEmbeddedReportPayload(directSections[0]?.content);

  return {
    summary: embedded?.summary || report.summary,
    sections: embedded?.sections?.length ? embedded.sections : directSections
  };
}

export function reportSubjectName(report: SavedReport) {
  return (
    report.metadata?.integratedInput?.fullName ||
    report.metadata?.baziInput?.fullName ||
    report.metadata?.ziweiInput?.fullName ||
    report.metadata?.meihuaInput?.fullName ||
    report.metadata?.numerologyInput?.fullName ||
    "未命名对象"
  );
}

export function reportExecutiveSummary(report: SavedReport) {
  const content = normalizedReportContent(report);
  const firstSection = content.sections[0]?.content || content.summary;
  const secondSection = content.sections[1]?.content || "建议先稳住节奏，整理资源、边界和行动次序，再判断是否扩大投入。";

  return [
    ["核心判断", content.summary],
    ["当前关键", firstSection],
    ["行动方向", secondSection]
  ] as const;
}

export function reportProfessionalMetrics(report: SavedReport) {
  const scores = report.metadata?.integratedScores;

  if (scores) {
    return [
      ["整体格局", scores.overall ?? 86],
      ["事业", scores.career ?? 84],
      ["财运", scores.wealth ?? 82],
      ["感情", scores.relationship ?? 78],
      ["健康", scores.health ?? 76],
      ["时机", scores.timing ?? 80]
    ] as const;
  }

  return [
    ["整体格局", 86],
    ["事业", 84],
    ["财运", 82],
    ["感情", 78],
    ["健康", 76],
    ["时机", 80]
  ] as const;
}

export function reportTableOfContents(report: SavedReport) {
  const fixedItems = ["个人资料", "报告核心摘要", "命理指标", "重点结论", "7 日通关计划"];
  const sectionItems = normalizedReportContent(report).sections.map((section) =>
    section.title.replace(/^[一二三四五六七八九十]+、/, "")
  );

  return [...fixedItems, ...sectionItems].slice(0, 12);
}

export function reportKeyConclusionCards(report: SavedReport) {
  const actions = report.metadata?.integratedActions;
  const summary = normalizedReportContent(report).summary || "先看清当前节奏，再决定下一步行动。";

  return [
    ["核心判断", summary],
    ["现在适合", actions?.now?.[0] || "先整理目标、资源、预算与合作边界，再做小范围验证。"],
    ["暂不适合", actions?.avoid?.[0] || "避免冲动签约、过度承诺、同时推进太多方向。"],
    ["关键风险", "现金流压力、沟通误解、节奏过急与资源分散，是近期最需要先处理的地方。"]
  ] as const;
}

export function reportSevenDayPlan(report: SavedReport) {
  const actions = report.metadata?.integratedActions;

  return [
    ["Day 1", "整理资料", "把当前目标、资金、合作对象与待办事项写成清单，先看清现实盘面。"],
    ["Day 2", "复盘现金流", "列出收入、支出、应收款与未来 30 天预算，避免情绪化投入。"],
    ["Day 3", "确认人和", actions?.now?.[0] || "联系关键客户、合作方或贵人，确认下一步是否有真实支持。"],
    ["Day 4", "调整空间", "整理办公桌、文件和财位；以青绿、蓝色或金色小物提醒自己稳定行动。"],
    ["Day 5", "静心定向", actions?.ritual?.[0] || "静坐或点香 9 分钟，写下一件最重要但最容易逃避的行动。"],
    ["Day 6", "小步验证", "选择一个低风险动作先执行，例如邀约、报价、测试服务或确认合作条款。"],
    ["Day 7", "总结取舍", "检查这一周的阻力、成果与情绪变化，决定继续推进、调整或暂缓。"]
  ] as const;
}

export function reportRiskRadar(report: SavedReport) {
  const scores = report.metadata?.integratedScores;
  const wealthRisk = scores?.wealth && scores.wealth < 70 ? "高" : "中";
  const timingRisk = scores?.timing && scores.timing < 70 ? "高" : "中";
  const relationshipRisk = scores?.relationship && scores.relationship < 72 ? "中高" : "中";

  return [
    ["现金流风险", wealthRisk, "先看预算、回款、合约与固定支出，避免为了机会过早放大投入。"],
    ["决策时机", timingRisk, "重大决定先等信息齐全；适合用小范围验证取代一次性押注。"],
    ["人际合作", relationshipRisk, "合作前先谈清角色、分账、责任边界与退出机制。"],
    ["身心消耗", "中", "近期不宜长期熬夜或高压硬撑，稳定作息会直接影响判断质量。"]
  ] as const;
}

export function reportDecisionChecklist(report: SavedReport) {
  const actions = report.metadata?.integratedActions;

  return [
    ["优先处理", actions?.now?.[0] || "确认当前最重要目标，只保留 1-2 个主线推进。"],
    ["需要等待", "涉及大额投入、长期合约或复杂合作时，先等资料、条件与人和更完整。"],
    ["可以推进", "低成本测试、邀约沟通、内部整理、产品优化、客户复盘与学习升级。"],
    ["必须避开", actions?.avoid?.[0] || "情绪化承诺、冲动签约、借钱扩张、边界不清的合作。"]
  ] as const;
}

export function reportSolutionStack(report: SavedReport) {
  const actions = report.metadata?.integratedActions;

  return [
    ["空间", "整理东南或北方工作区，保留文件、计划表、收纳盒与一个稳定光源。"],
    ["颜色", "主用青绿、蓝、金；若压力大，减少大面积红色和强烈橙色。"],
    ["仪式", actions?.ritual?.[0] || "每日固定 9 分钟静心，写下一件最重要行动，完成后整理桌面。"],
    ["产品", "适合搭配九运香、白水晶、五行饰品或办公室布局用品；以提醒行动为主，不夸大功效。"],
    ["课程/咨询", "若问题涉及事业转型、开业、合作或长期布局，建议升级为深度报告或预约大师咨询。"]
  ] as const;
}

export function reportWealthRadar(report: SavedReport) {
  const scores = report.metadata?.integratedScores;
  const wealth = scores?.wealth ?? 82;
  const career = scores?.career ?? 84;
  const timing = scores?.timing ?? 79;
  const relationship = scores?.relationship ?? 80;
  const riskControl = scores?.risk ?? 78;
  const overall = scores?.overall ?? 84;

  return [
    ["正财运", Math.min(96, Math.round((career + overall) / 2)), "主业与稳定收入能力"],
    ["偏财运", Math.max(58, Math.round((wealth + timing) / 2) - 4), "投资、机会财与外部项目"],
    ["守财力", Math.max(52, riskControl), "现金流留存与预算纪律"],
    ["资源整合", Math.min(95, Math.round((relationship + overall) / 2)), "人脉、客户与合作变现"],
    ["行动爆发", Math.min(94, Math.round((career + timing) / 2)), "执行速度与落地能力"],
    ["抗险能力", Math.max(55, Math.round((riskControl + timing) / 2)), "防破财、防误判能力"]
  ] as const;
}

export function reportTimingBoard(report: SavedReport) {
  const focus = report.metadata?.integratedInput?.focus || "business";
  const focusText = integratedFocusLabels[focus] || "综合方向";

  return [
    ["红榜", "未来 2-4 周", `适合整理报价、回收账款、确认合作条款，并把「${focusText}」相关资源做成清单。`],
    ["黑榜", "情绪压力高峰日", "不宜冲动签约、借钱扩张或答应模糊分账；凡是催你马上决定的人，先缓一晚。"],
    ["观察窗", "未来 30 天", "若连续两次出现同一类阻力，说明问题不在运气，而在流程、边界或预算结构。"]
  ] as const;
}

export function reportPeopleGuide(report: SavedReport) {
  const actions = report.metadata?.integratedActions;

  return [
    ["财富贵人", "留意做事直接、重视规则、愿意把条件讲清楚的人；他们能帮你把模糊机会变成可执行方案。"],
    ["风险对象", "远离画大饼、不断制造焦虑、催你立刻掏钱或不愿写清责任边界的人。"],
    ["借力动作", actions?.now?.[0] || "本周主动联系一位专业人士或稳定客户，请对方帮你看一次方案风险。"]
  ] as const;
}

export function formatStructuredReportContent(content: string) {
  const lines = content
    .split(/(?=【[^】]+】)|\n+/)
    .map((line) => line.trim())
    .filter(Boolean);

  return lines.length > 1 ? lines : [content];
}

export const baziStems = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"] as const;
export const baziBranches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"] as const;
export const baziStemElements: Record<string, ("金" | "木" | "水" | "火" | "土")> = {
  甲: "木",
  乙: "木",
  丙: "火",
  丁: "火",
  戊: "土",
  己: "土",
  庚: "金",
  辛: "金",
  壬: "水",
  癸: "水"
};
export const baziBranchHiddenStems: Record<string, string[]> = {
  子: ["癸"],
  丑: ["己", "癸", "辛"],
  寅: ["甲", "丙", "戊"],
  卯: ["乙"],
  辰: ["戊", "乙", "癸"],
  巳: ["丙", "戊", "庚"],
  午: ["丁", "己"],
  未: ["己", "丁", "乙"],
  申: ["庚", "壬", "戊"],
  酉: ["辛"],
  戌: ["戊", "辛", "丁"],
  亥: ["壬", "甲"]
};
export const naYinPairs = [
  "海中金",
  "炉中火",
  "大林木",
  "路旁土",
  "剑锋金",
  "山头火",
  "涧下水",
  "城头土",
  "白蜡金",
  "杨柳木",
  "泉中水",
  "屋上土",
  "霹雳火",
  "松柏木",
  "长流水",
  "砂中金",
  "山下火",
  "平地木",
  "壁上土",
  "金箔金",
  "佛灯火",
  "天河水",
  "大驿土",
  "钗钏金",
  "桑柘木",
  "大溪水",
  "沙中土",
  "天上火",
  "石榴木",
  "大海水"
];

export function normalizeCycleIndex(index: number) {
  return ((index % 60) + 60) % 60;
}

export function getStemBranchFromIndex(index: number) {
  const normalized = normalizeCycleIndex(index);
  return {
    stem: baziStems[normalized % 10],
    branch: baziBranches[normalized % 12],
    index: normalized
  };
}

export function getCycleIndexFromStemBranch(stem: string, branch: string) {
  return Array.from({ length: 60 }, (_, index) => index).find((index) => baziStems[index % 10] === stem && baziBranches[index % 12] === branch) ?? 0;
}

export function getApproxSolarYear(date: Date) {
  const year = date.getFullYear();
  const beforeLiChun = date.getMonth() === 0 || (date.getMonth() === 1 && date.getDate() < 4);
  return beforeLiChun ? year - 1 : year;
}

export function getApproxSolarMonthIndex(date: Date) {
  const month = date.getMonth() + 1;
  const day = date.getDate();

  if (month === 2 && day >= 4) return 0;
  if (month === 3 && day >= 6) return 1;
  if (month === 4 && day >= 5) return 2;
  if (month === 5 && day >= 6) return 3;
  if (month === 6 && day >= 6) return 4;
  if (month === 7 && day >= 7) return 5;
  if (month === 8 && day >= 8) return 6;
  if (month === 9 && day >= 8) return 7;
  if (month === 10 && day >= 8) return 8;
  if (month === 11 && day >= 7) return 9;
  if (month === 12 && day >= 7) return 10;
  if (month === 1 && day >= 6) return 11;

  return month === 1 ? 10 : Math.max(0, month - 3);
}

export function getMonthStemStart(yearStem: string) {
  if (yearStem === "甲" || yearStem === "己") return 2;
  if (yearStem === "乙" || yearStem === "庚") return 4;
  if (yearStem === "丙" || yearStem === "辛") return 6;
  if (yearStem === "丁" || yearStem === "壬") return 8;
  return 0;
}

export function getJulianDayNumber(date: Date) {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;

  return day + Math.floor((153 * m + 2) / 5) + 365 * y + Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

export function getTenGod(dayStem: string, targetStem: string) {
  if (dayStem === targetStem) return "日主";

  const stemPolarity: Record<string, "阳" | "阴"> = {
    甲: "阳",
    乙: "阴",
    丙: "阳",
    丁: "阴",
    戊: "阳",
    己: "阴",
    庚: "阳",
    辛: "阴",
    壬: "阳",
    癸: "阴"
  };
  const elementCreates: Record<("金" | "木" | "水" | "火" | "土"), ("金" | "木" | "水" | "火" | "土")> = { 木: "火", 火: "土", 土: "金", 金: "水", 水: "木" };
  const elementControls: Record<("金" | "木" | "水" | "火" | "土"), ("金" | "木" | "水" | "火" | "土")> = { 木: "土", 土: "水", 水: "火", 火: "金", 金: "木" };
  const dayElement = baziStemElements[dayStem];
  const targetElement = baziStemElements[targetStem];
  const samePolarity = stemPolarity[dayStem] === stemPolarity[targetStem];

  if (dayElement === targetElement) return samePolarity ? "比肩" : "劫财";
  if (elementCreates[targetElement] === dayElement) return samePolarity ? "偏印" : "正印";
  if (elementCreates[dayElement] === targetElement) return samePolarity ? "食神" : "伤官";
  if (elementControls[dayElement] === targetElement) return samePolarity ? "偏财" : "正财";
  return samePolarity ? "七杀" : "正官";
}

export function getNaYin(index: number) {
  return naYinPairs[Math.floor(normalizeCycleIndex(index) / 2)] || "纳音待校准";
}

export function getEmptyBranch(index: number) {
  return ["戌亥", "申酉", "午未", "辰巳", "寅卯", "子丑"][Math.floor(normalizeCycleIndex(index) / 10)] || "待校准";
}

export function getBaziPillars(input?: BaziReportInput): BaziPillar[] {
  const calendar = getMingliCalendar(input?.birthDate, input?.birthTime, input?.calendarType || "Gregorian");

  if (!calendar) {
    return [
      { label: "年柱", stem: "待", branch: "定", hiddenStems: "请填写出生日期", tenGods: "待排盘", naYin: "待校准", emptyBranch: "待校准" },
      { label: "月柱", stem: "待", branch: "定", hiddenStems: "请填写出生日期", tenGods: "待排盘", naYin: "待校准", emptyBranch: "待校准" },
      { label: "日柱", stem: "待", branch: "定", hiddenStems: "请填写出生日期", tenGods: "待排盘", naYin: "待校准", emptyBranch: "待校准" },
      { label: "时柱", stem: "待", branch: "定", hiddenStems: "请填写出生时间", tenGods: "待排盘", naYin: "待校准", emptyBranch: "待校准" }
    ];
  }

  return calendar.pillars.map((pillar) => ({
    label: pillar.label,
    stem: pillar.stem,
    branch: pillar.branch,
    hiddenStems: pillar.hiddenStems.join(" / ") || "无",
    tenGods: [pillar.stemTenGod, ...pillar.branchTenGods].filter(Boolean).join(" / ") || (pillar.label === "日柱" ? "日主" : "待排盘"),
    naYin: pillar.naYin,
    emptyBranch: pillar.emptyBranch
  }));
}

export function getBaziElementRows(pillars: BaziPillar[]) {
  const totals: Record<("金" | "木" | "水" | "火" | "土"), number> = { 金: 0, 木: 0, 水: 0, 火: 0, 土: 0 };

  pillars.forEach((pillar) => {
    const stemElement = baziStemElements[pillar.stem];
    if (stemElement) totals[stemElement] += 1;

    (baziBranchHiddenStems[pillar.branch] || []).forEach((stem, index) => {
      const element = baziStemElements[stem];
      if (element) totals[element] += index === 0 ? 0.8 : 0.35;
    });
  });

  const total = Object.values(totals).reduce((sum, value) => sum + value, 0) || 1;
  const tones: Record<("金" | "木" | "水" | "火" | "土"), string> = {
    金: "表达、规则、专业输出与制度感。",
    木: "成长、学习、规划与长期项目。",
    水: "财流、智慧、沟通与流动资源。",
    火: "曝光、行动力、热度与名声。",
    土: "承载、稳定、管理与现实基础。"
  };

  return (["金", "木", "水", "火", "土"] as const).map((element) => ({
    element,
    value: Math.round((totals[element] / total) * 100),
    tone: tones[element]
  }));
}

export function getTenYearLuckRows() {
  return [
    ["5-14", "1985-1994", "癸", "未", "正财", "学习基础期，家庭与稳定感影响较深。"],
    ["15-24", "1995-2004", "甲", "申", "七杀", "竞争变强，适合训练胆识与纪律。"],
    ["25-34", "2005-2014", "乙", "酉", "正官", "事业规则建立，名声与责任逐步提高。"],
    ["35-44", "2015-2024", "丙", "戌", "偏印", "适合沉淀专业，重整事业模式。"],
    ["45-54", "2025-2034", "丁", "亥", "正印", "学习、品牌、系统化服务有利，宜稳中扩张。"],
    ["55-64", "2035-2044", "戊", "子", "比肩", "资源整合与团队协作成为重点。"],
    ["65-74", "2045-2054", "己", "丑", "劫财", "宜守成、传承、资产保全。"],
    ["75-84", "2055-2064", "庚", "寅", "食神", "适合分享经验、教学与顾问输出。"]
  ];
}

export function getAnnualLuckRows() {
  const startYear = new Date().getFullYear();
  const stems = ["丙", "丁", "戊", "己", "庚", "辛", "壬", "癸", "甲", "乙", "丙"];
  const branches = ["午", "未", "申", "酉", "戌", "亥", "子", "丑", "寅", "卯", "辰"];
  const themes = ["整理方向", "合作扩张", "现金流优化", "规则升级", "品牌输出", "资源整合", "学习转型", "稳固资产", "开创新线", "人脉放大", "复盘收成"];

  return Array.from({ length: 11 }, (_, index) => ({
    year: startYear + index,
    stemBranch: `${stems[index]}${branches[index]}`,
    theme: themes[index],
    career: index % 3 === 0 ? "稳中推进" : index % 3 === 1 ? "利合作" : "宜系统化",
    wealth: index % 2 === 0 ? "正财优先" : "注意预算",
    relationship: index % 2 === 0 ? "沟通顺畅" : "避免误会",
    reminder: index % 3 === 2 ? "重大决定先复盘风险" : "先定目标再行动"
  }));
}

export function getBaziScoreRows() {
  return [
    ["整体命格", 82],
    ["事业", 86],
    ["财运", 78],
    ["感情", 72],
    ["健康", 70],
    ["贵人运", 80]
  ] as const;
}

export function getMeihuaHexagramLines(variant: "main" | "change" = "main") {
  return variant === "main" ? [1, 1, 1, 0, 0, 0] : [1, 1, 0, 1, 0, 0];
}

export function getMeihuaScoreRows() {
  return [
    ["整体卦势", 78],
    ["事业", 76],
    ["财运", 72],
    ["感情", 70],
    ["健康倾向", 74],
    ["行动时机", 82]
  ] as const;
}

export function getZiweiPalaceRows(input?: ZiweiReportInput) {
  const calendar = getMingliCalendar(input?.birthDate, input?.birthTime, input?.calendarType || "Gregorian");
  const palaceNames = ["命宫", "兄弟宫", "夫妻宫", "子女宫", "财帛宫", "疾厄宫", "迁移宫", "交友宫", "官禄宫", "田宅宫", "福德宫", "父母宫"];
  const branchOrder = ["寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥", "子", "丑"];
  const mingBranch = (calendar?.mingGong || "寅").slice(-1);
  const mingIndex = Math.max(0, branchOrder.indexOf(mingBranch));
  const palaces = Array.from({ length: 12 }, (_, index) => {
    const branch = branchOrder[(mingIndex + index) % branchOrder.length];
    return `${palaceNames[index]} · ${branch}`;
  });
  const starSeed = Math.max(0, baziBranches.indexOf((calendar?.pillars[2].branch || "午") as (typeof baziBranches)[number]));
  const starGroups = ["紫微 天府", "天机 太阴", "贪狼 红鸾", "天同 天梁", "武曲 禄存", "巨门 天刑", "太阳 文昌", "七杀 左辅", "廉贞 天相", "破军 右弼", "太阴 天魁", "天梁 天钺"];
  const stars = Array.from({ length: 12 }, (_, index) => starGroups[(index + starSeed) % starGroups.length]);
  const minor = ["文昌", "文曲", "红鸾", "天喜", "禄存", "陀罗", "天马", "左辅", "右弼", "地空", "天魁", "天钺"];
  const transforms = ["化禄", "", "化科", "", "化权", "化忌", "", "", "化禄", "", "化科", ""];
  const summaries = [
    "观察自我定位、性格底盘与人生主轴。",
    "观察手足同辈、同侪资源与合作分寸。",
    "观察伴侣关系、长期合作与亲密沟通。",
    "观察子女、作品、下属与延伸成果。",
    "观察收入模式、现金流与财富承载。",
    "观察健康倾向、压力来源与生活节律。",
    "观察外出发展、迁移机会与市场连接。",
    "观察朋友团队、客户群与人脉品质。",
    "观察事业定位、职场角色与经营能力。",
    "观察资产、空间、家庭基础与稳定度。",
    "观察内在满足、福气来源与精神状态。",
    "观察长辈支持、制度资源与早年影响。"
  ];

  return palaces.map((palace, index) => ({
    index,
    palace,
    palaceName: palaceNames[index],
    branch: palace.split(" · ")[1] || branchOrder[index],
    stem: calendar?.pillars[index % 4]?.stem || "待",
    age: `${index * 10 + 3}-${index * 10 + 12}`,
    majorStars: stars[index].split(" "),
    minorStars: [minor[index]],
    stars: stars[index],
    minor: minor[index],
    transform: transforms[index] || "平",
    flying: [],
    summary: summaries[index] || "先观察，再择机行动。"
  }));
}

export function getZiweiLuckRows(input?: ZiweiReportInput) {
  return [
    ["3-12", "命宫", "紫微 天府", "基础稳定，重视学习与家庭影响。"],
    ["13-22", "兄弟宫", "天机 太阴", "思维活跃，人际与学习变化多。"],
    ["23-32", "夫妻宫", "贪狼 红鸾", "关系与合作机会增加，需定边界。"],
    ["33-42", "子女宫", "天同 天梁", "适合沉淀专业，建立服务模式。"],
    ["43-52", "财帛宫", "武曲 禄存", "财务结构变强，利正财与资产配置。"],
    ["53-62", "疾厄宫", "巨门 天刑", "注意压力管理与作息规律。"],
    ["63-72", "迁移宫", "太阳 文昌", "外部机会增加，利教学与顾问。"],
    ["73-82", "交友宫", "七杀 左辅", "团队资源需筛选，重视信任机制。"]
  ];
}

export function getZiweiAnnualRows(input?: ZiweiReportInput) {
  const startYear = new Date().getFullYear();
  const palaces = ["官禄宫", "财帛宫", "夫妻宫", "迁移宫", "福德宫", "命宫", "田宅宫", "交友宫", "父母宫", "疾厄宫", "子女宫"];

  return Array.from({ length: 11 }, (_, index) => ({
    year: startYear + index,
    palace: palaces[index % palaces.length],
    theme: index % 3 === 0 ? "事业布局" : index % 3 === 1 ? "财务整理" : "关系调整",
    career: index % 2 === 0 ? "利规划与升维" : "宜稳守执行",
    wealth: index % 2 === 0 ? "正财稳进" : "投资需保守",
    relationship: index % 2 === 0 ? "贵人助力" : "沟通需慢",
    reminder: index % 3 === 1 ? "先审预算再扩大" : "重要决定先复盘"
  }));
}

export function getZiweiScoreRows() {
  return [
    ["整体命格", 88],
    ["事业", 86],
    ["财运", 82],
    ["感情", 76],
    ["健康", 72],
    ["贵人运", 84]
  ] as const;
}

export function reduceNumerologyNumber(value: number) {
  let total = Math.abs(value);
  while (total > 9) {
    total = String(total)
      .split("")
      .reduce((sum, digit) => sum + Number(digit), 0);
  }
  return total || 9;
}

export function numberValueFromChar(char: string) {
  const normalized = char.toUpperCase();
  if (normalized >= "A" && normalized <= "Z") {
    return ((normalized.charCodeAt(0) - 65) % 9) + 1;
  }
  return (char.charCodeAt(0) % 9) + 1;
}

export function sumNameNumbers(name: string, mode: "all" | "soul" | "personality" = "all") {
  const chars = Array.from(name.replace(/\s/g, ""));
  const vowels = new Set(["A", "E", "I", "O", "U"]);

  return chars.reduce((sum, char, index) => {
    const upper = char.toUpperCase();
    const isRoman = upper >= "A" && upper <= "Z";
    const isSoul = isRoman ? vowels.has(upper) : index % 2 === 0;
    if (mode === "soul" && !isSoul) return sum;
    if (mode === "personality" && isSoul) return sum;
    return sum + numberValueFromChar(char);
  }, 0);
}

export function getBirthDigits(birthDate: string) {
  return birthDate.replace(/\D/g, "").split("").map(Number).filter((digit) => digit > 0);
}

export function getNumerologyCore(input?: NumerologyReportInput) {
  const birthDate = input?.birthDate || new Date().toISOString().slice(0, 10);
  const name = input?.fullName || "用户";
  const [, month = "6", day = "14"] = birthDate.split("-");
  const dateDigits = birthDate.replace(/\D/g, "");
  const lifePath = reduceNumerologyNumber(dateDigits.split("").reduce((sum, digit) => sum + Number(digit), 0));
  const destiny = reduceNumerologyNumber(sumNameNumbers(name));
  const soulUrge = reduceNumerologyNumber(sumNameNumbers(name, "soul"));
  const personality = reduceNumerologyNumber(sumNameNumbers(name, "personality") || destiny);
  const birthday = reduceNumerologyNumber(Number(day));
  const maturity = reduceNumerologyNumber(lifePath + destiny);
  const personalYear = reduceNumerologyNumber(
    String(new Date().getFullYear()).split("").reduce((sum, digit) => sum + Number(digit), 0) + Number(month) + Number(day)
  );

  return { lifePath, destiny, soulUrge, personality, birthday, maturity, personalYear };
}

export function getNumerologyMeaning(number: number) {
  const meanings: Record<number, { title: string; strength: string; weakness: string; lesson: string }> = {
    1: { title: "开创与领导", strength: "独立、果断、敢开始", weakness: "容易急躁或太想掌控", lesson: "学习把主见变成稳定带领" },
    2: { title: "合作与感受", strength: "敏锐、温和、善协调", weakness: "容易犹豫或过度在意别人", lesson: "学习表达真实需求" },
    3: { title: "表达与创造", strength: "创意、沟通、感染力", weakness: "容易分散或情绪化", lesson: "学习把灵感落地成作品" },
    4: { title: "秩序与执行", strength: "稳定、纪律、重细节", weakness: "容易僵化或压力过重", lesson: "学习在规则中保留弹性" },
    5: { title: "自由与变化", strength: "适应快、机会感强", weakness: "容易不安定或三分钟热度", lesson: "学习选择值得长期投入的方向" },
    6: { title: "责任与照顾", strength: "可靠、温暖、重承诺", weakness: "容易过度承担", lesson: "学习照顾别人前先照顾自己" },
    7: { title: "洞察与研究", strength: "分析、直觉、深度学习", weakness: "容易封闭或想太多", lesson: "学习把洞察说清楚" },
    8: { title: "资源与成就", strength: "商业、管理、目标感", weakness: "容易用结果定义自己", lesson: "学习平衡成果与价值观" },
    9: { title: "整合与影响", strength: "格局、同理、完成力", weakness: "容易理想化或边界不清", lesson: "学习有边界地付出" }
  };
  return meanings[number] || meanings[9];
}

export function getNumerologyEnergyRows(input?: NumerologyReportInput) {
  const core = getNumerologyCore(input);
  const counts = Array.from({ length: 9 }, () => 0);
  [...getBirthDigits(input?.birthDate || "1980-06-14"), ...Object.values(core)].forEach((value) => {
    counts[value - 1] += 1;
  });

  return counts.map((count, index) => ({
    number: index + 1,
    count,
    strength: Math.min(100, 20 + count * 20),
    label: count === 0 ? "缺失" : count >= 3 ? "重复强" : count === 2 ? "稳定" : "基础"
  }));
}

export function getNumerologyCycleRows(input?: NumerologyReportInput) {
  const core = getNumerologyCore(input);
  const startYear = Number((input?.birthDate || "1980-06-14").slice(0, 4));
  const cycles = [
    ["0-28", startYear, core.lifePath, "打底与自我认知", 72, "建立基础能力，找到最自然的表达方式。"],
    ["29-36", startYear + 29, core.destiny, "事业定位", 80, "把经验整理成专业，减少无效试探。"],
    ["37-45", startYear + 37, core.maturity, "资源整合", 86, "适合品牌、团队、产品化与长期合作。"],
    ["46-54", startYear + 46, core.personalYear, "成果放大", 83, "以复盘与管理能力承接更大机会。"],
    ["55+", startYear + 55, reduceNumerologyNumber(core.lifePath + core.maturity), "传承与影响", 78, "适合教学、顾问、分享经验与稳定资产。"]
  ] as const;

  return cycles.map(([age, year, number, theme, score, advice]) => ({
    age,
    yearRange: `${year}-${year + (age === "55+" ? 9 : 7)}`,
    number,
    theme,
    score,
    advice
  }));
}

export function getNumerologyAnnualRows(input?: NumerologyReportInput) {
  const birthDate = input?.birthDate || "1980-06-14";
  const [, month = "6", day = "14"] = birthDate.split("-");
  const startYear = new Date().getFullYear();
  const themes = ["开创", "合作", "表达", "打底", "变化", "责任", "研究", "资源", "整合"];

  return Array.from({ length: 11 }, (_, index) => {
    const year = startYear + index;
    const number = reduceNumerologyNumber(
      String(year).split("").reduce((sum, digit) => sum + Number(digit), 0) + Number(month) + Number(day)
    );

    return {
      year,
      number,
      theme: themes[number - 1],
      career: number === 1 || number === 8 ? "利主动争取" : number === 4 ? "宜稳扎稳打" : "先沟通再推进",
      wealth: number === 8 ? "财务机会强" : number === 5 ? "避免冲动消费" : "正财与预算优先",
      relationship: number === 2 || number === 6 ? "利修复关系" : "保持清楚边界",
      reminder: number === 9 ? "适合收尾与断舍离" : "把主题拆成季度行动"
    };
  });
}

export function getNumerologyScoreRows(input?: NumerologyReportInput) {
  const core = getNumerologyCore(input);
  const base = 68 + core.lifePath;
  return [
    ["整体", Math.min(96, base + 8)],
    ["事业", Math.min(94, base + (core.destiny >= 7 ? 10 : 5))],
    ["财富", Math.min(92, base + (core.destiny === 8 ? 12 : 3))],
    ["关系", Math.min(90, base + (core.soulUrge === 2 || core.soulUrge === 6 ? 10 : 2))],
    ["健康", Math.min(88, base + (core.personality === 4 ? 6 : 1))],
    ["个人成长", Math.min(95, base + (core.maturity >= 7 ? 9 : 4))]
  ] as const;
}


export function downloadReport(report: SavedReport, memberProfile: MemberProfile) {
  const blob = new Blob([formatReportText(report, memberProfile)], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.title}-${report.createdAt.replace(/[/:\\s]/g, "-")}.txt`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function reportTemplateType(report: SavedReport) {
  if (report.metadata?.kind === "integrated_destiny" || report.metadata?.integratedInput) {
    return "综合命理";
  }

  if (report.title.includes("综合")) {
    return "综合命理";
  }

  if (report.title.includes("数字")) {
    return "数字命理";
  }

  if (report.title.includes("梅花")) {
    return "梅花易数";
  }

  if (report.title.includes("流年") || report.title.includes("事业")) {
    return "紫微斗数";
  }

  if (report.title.includes("开业") || report.title.includes("择日")) {
    return "梅花易数";
  }

  return "八字命理";
}

export function downloadReportSvg(report: SavedReport, memberProfile: MemberProfile) {
  const svg = buildReportShareSvg(report, memberProfile);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${report.title}-${report.createdAt.replace(/[/:\\s]/g, "-")}.svg`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function downloadReportJpg(report: SavedReport, memberProfile: MemberProfile) {
  const svg = buildReportShareSvg(report, memberProfile);
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const image = new Image();

  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = 1680;
    const context = canvas.getContext("2d");

    if (!context) {
      URL.revokeObjectURL(url);
      return;
    }

    context.fillStyle = "#F5FAFA";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);
    canvas.toBlob(
      (jpgBlob) => {
        URL.revokeObjectURL(url);

        if (!jpgBlob) return;

        const jpgUrl = URL.createObjectURL(jpgBlob);
        const link = document.createElement("a");
        link.href = jpgUrl;
        link.download = `${report.title}-${report.createdAt.replace(/[/:\\s]/g, "-")}.jpg`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(jpgUrl);
      },
      "image/jpeg",
      0.92
    );
  };

  image.onerror = () => URL.revokeObjectURL(url);
  image.src = url;
}

export function buildReportShareSvg(report: SavedReport, memberProfile: MemberProfile) {
  const template = reportTemplateType(report);
  const content = normalizedReportContent(report);
  const lines = [
    content.summary,
    ...content.sections.map((section) => `${section.title}：${section.content}`)
  ].join(" ").slice(0, 260);
  const safe = (value: string) =>
    value
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1680" viewBox="0 0 1200 1680">
  <rect width="1200" height="1680" fill="#F5FAFA"/>
  <rect x="36" y="36" width="1128" height="1608" fill="#fffaf0" stroke="#C79A54" stroke-width="4"/>
  <rect x="72" y="72" width="1056" height="220" fill="#F5FAFA" stroke="#C79A54" stroke-width="2"/>
  <text x="600" y="150" text-anchor="middle" font-size="54" font-weight="700" fill="#063F4A">${safe(report.title)} 完整报告</text>
  <text x="600" y="210" text-anchor="middle" font-size="28" fill="#C79A54">${safe(template)} · AI Feng Shui Master</text>
  <text x="96" y="350" font-size="30" font-weight="700" fill="#102F38">分析对象：${safe(memberProfile.name)}</text>
  <text x="96" y="396" font-size="24" fill="#102F38">生日：${safe(memberProfile.birthDate)}　时辰：${safe(memberProfile.birthTimeLabel)}　性别：${safe(memberProfile.gender)}</text>
  <text x="96" y="442" font-size="24" fill="#102F38">生成时间：${safe(report.createdAt)}　消耗点数：${report.points}</text>
  <rect x="96" y="500" width="420" height="420" fill="#fff" stroke="#C79A54" stroke-width="2"/>
  <text x="306" y="570" text-anchor="middle" font-size="34" font-weight="700" fill="#063F4A">${safe(template)}盘</text>
  <circle cx="306" cy="715" r="116" fill="none" stroke="#C79A54" stroke-width="8"/>
  <circle cx="306" cy="715" r="62" fill="none" stroke="#063F4A" stroke-width="4"/>
  <text x="306" y="728" text-anchor="middle" font-size="54" font-weight="700" fill="#C79A54">82</text>
  <text x="306" y="800" text-anchor="middle" font-size="22" fill="#102F38">综合评分</text>
  <rect x="560" y="500" width="544" height="420" fill="#fff" stroke="#C79A54" stroke-width="2"/>
  <text x="592" y="565" font-size="32" font-weight="700" fill="#063F4A">核心摘要</text>
  <foreignObject x="592" y="600" width="480" height="250"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:24px;line-height:1.65;color:#102F38;font-family:Arial,'Microsoft YaHei',sans-serif;">${safe(lines)}</div></foreignObject>
  ${content.sections
    .map((section, index) => {
      const y = 980 + index * 180;
      return `<rect x="96" y="${y}" width="1008" height="140" rx="12" fill="#F5FAFA" stroke="#C79A54" stroke-width="1.5"/>
  <text x="124" y="${y + 46}" font-size="28" font-weight="700" fill="#063F4A">${safe(section.title)}</text>
  <foreignObject x="124" y="${y + 62}" width="940" height="60"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:22px;line-height:1.5;color:#102F38;font-family:Arial,'Microsoft YaHei',sans-serif;">${safe(section.content)}</div></foreignObject>`;
    })
    .join("")}
  <text x="600" y="1602" text-anchor="middle" font-size="20" fill="#6C8790">本报告为 AI 命理与风水辅助建议，仅供参考。</text>
</svg>`;
}


export function confirmCreditSpend(cost: number, action: string, points: number) {
  if (typeof window === "undefined") return true;

  const balanceAfter = Math.max(points - cost, 0);

  return window.confirm(
    `确认消耗 ${cost.toLocaleString("en-US")} 点${action}？\n\n当前点数：${points.toLocaleString("en-US")} 点\n生成后余额：${balanceAfter.toLocaleString("en-US")} 点\n\n确认后才会扣点。`
  );
}

