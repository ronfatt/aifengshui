"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Archive,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Ban,
  Bot,
  CheckCircle2,
  CheckSquare,
  Clock,
  Coins,
  Compass,
  FileText,
  Flame,
  HeartPulse,
  HelpCircle,
  Palette,
  Scale,
  ShieldAlert,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
  type LucideIcon
} from "lucide-react";
import { CeremonialLoader } from "@/components/ceremonial-loader";
import { StatusPill } from "@/components/shell";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { EmptyStateCard, formatCreditRecordTime, type DashboardModule } from "@/components/dashboard/shared";
import { useCreditConfirm } from "@/components/dashboard/credit-confirm-sheet";

const trigrams: Trigram[] = [
  {
    key: "qian",
    name: "乾",
    symbol: "☰",
    element: "金",
    direction: "西北方",
    color: "白色 / 金色",
    object: "白水晶、金属铃、颂钵",
    action: "在西北方轻敲颂钵 4 下或 9 下，先定规则再行动。",
    numbers: "4 / 9",
    lines: [1, 1, 1]
  },
  {
    key: "dui",
    name: "兑",
    symbol: "☱",
    element: "金",
    direction: "正西方",
    color: "白色 / 银色",
    object: "白水晶、圆形金属物",
    action: "在正西方整理沟通话术，连续写下 4 个合作边界。",
    numbers: "4 / 9",
    lines: [1, 1, 0]
  },
  {
    key: "li",
    name: "离",
    symbol: "☲",
    element: "火",
    direction: "正南方",
    color: "红色 / 紫色",
    object: "九运香、旭日图、灯光",
    action: "在正南方点燃 2 支或 7 支九运香，完成一件需要曝光的事。",
    numbers: "2 / 7",
    lines: [1, 0, 1]
  },
  {
    key: "zhen",
    name: "震",
    symbol: "☳",
    element: "木",
    direction: "正东方",
    color: "绿色",
    object: "绿植、木质摆件、行动清单",
    action: "在正东方摆放 3 盆或 8 盆绿植，并大声读出今日心法。",
    numbers: "3 / 8",
    lines: [1, 0, 0]
  },
  {
    key: "xun",
    name: "巽",
    symbol: "☴",
    element: "木",
    direction: "东南方",
    color: "青绿 / 浅木色",
    object: "香氛、绿植、文件夹",
    action: "在东南方整理 3 个资源入口，主动联系一位贵人。",
    numbers: "3 / 8",
    lines: [0, 1, 1]
  },
  {
    key: "kan",
    name: "坎",
    symbol: "☵",
    element: "水",
    direction: "正北方",
    color: "黑色 / 蓝色",
    object: "纯净水、蓝色杯、流动水景",
    action: "面向正北方喝 1 杯或 6 杯水，先暂停冲动决定。",
    numbers: "1 / 6",
    lines: [0, 1, 0]
  },
  {
    key: "gen",
    name: "艮",
    symbol: "☶",
    element: "土",
    direction: "东北方",
    color: "黄色 / 大地色",
    object: "黄玉石、陶瓷、米粒",
    action: "在东北方放置 5 粒或 10 粒米，先稳住基本盘。",
    numbers: "5 / 10",
    lines: [0, 0, 1]
  },
  {
    key: "kun",
    name: "坤",
    symbol: "☷",
    element: "土",
    direction: "西南方",
    color: "黄色 / 米色",
    object: "黄玉、陶土、方形收纳",
    action: "在西南方放置 5 个稳定物件，把杂乱事务归位。",
    numbers: "5 / 10",
    lines: [0, 0, 0]
  }
];

const elementBridge: Record<Trigram["element"], Trigram["element"]> = {
  金: "水",
  水: "木",
  木: "火",
  火: "土",
  土: "金"
};

const elementControls: Record<Trigram["element"], Trigram["element"]> = {
  金: "木",
  木: "土",
  土: "水",
  水: "火",
  火: "金"
};

const trigramClues: Record<string, Omit<DivinationReading["clues"][number], "trigram">> = {
  乾: {
    title: "权威与规则",
    people: "父亲、老板、一把手、长辈、制度制定者、名流、专家、掌权者。",
    behavior: "定规则、签署文件、授权、审批、决断、建立标准、资金与高端资源调动。",
    space: "西北方、高处、办公室主位、会议室、大厦、高端场所、金属或钟表较多的位置。",
    bodyHint: "留意头部、肺部、骨骼、压力、睡眠紧绷与过度承担。",
    prompt: "这件事是否卡在权责不清、上级未拍板，或一位有权威/资金/规则制定权的人身上？"
  },
  兑: {
    title: "沟通与缺口",
    people: "年轻女性、下属、销售、讲师、律师、歌手、靠表达吃饭的人。",
    behavior: "沟通、谈判、饭局、口舌、承诺、娱乐、庆典、带有缺口或破损的物品。",
    space: "正西方、水泽旁、湿地、餐桌、咖啡屋、会议室、低洼处、谈话频繁的位置。",
    bodyHint: "留意口腔、牙齿、咽喉、呼吸道与表面开心、内心空虚的情绪。",
    prompt: "这个转机或阻碍，是否和一位善言辞的人有关，或需要通过请客、沟通、说服来破局？"
  },
  离: {
    title: "曝光与判断",
    people: "中年女性、文化教育者、媒体人、设计师、看重形象与名声的人。",
    behavior: "曝光、发布、看清真相、文件审阅、传播、包装、名声、舆论、证件与屏幕讯息。",
    space: "正南方、明亮处、屏幕前、灯光强的位置、展示区、学校、文化部门、美容与广告场景。",
    bodyHint: "留意眼睛、心火、血压、失眠、焦虑与急于证明自己的状态。",
    prompt: "这件事是否需要先公开表达，或先把隐藏信息照亮，而不是继续模糊推进？"
  },
  震: {
    title: "启动与震动",
    people: "长男、行动派、创业者、驾驶员、执法人员、主动开口的人、容易急躁的人。",
    behavior: "启动、宣布、冲刺、搬动、争执、惊动、快速变化、车辆交通、声音与电器触发。",
    space: "正东方、门口、走廊、闹市、广播/音响处、声音大的地方、正在施工或移动的位置。",
    bodyHint: "留意肝胆、足部、筋骨、惊恐、冲动和突发压力。",
    prompt: "你是否太急着启动？现在要分清是机会发动，还是情绪被惊动。"
  },
  巽: {
    title: "资源与渗透",
    people: "长女、妻子、顾问、媒介、合作介绍人、营销员、教师、自由职业者。",
    behavior: "谈资源、引荐、渗透、传播、跟进、文件票据、合约细节、风口与渠道。",
    space: "东南方、通风处、花草植物旁、文件柜、网络渠道、过道、长廊、风口。",
    bodyHint: "留意呼吸道、神经紧绷、肠胃风气、犹豫不决与反复沟通。",
    prompt: "这件事的入口是否不是硬攻，而是通过资源、介绍、长期跟进慢慢打开？"
  },
  坎: {
    title: "风险与流动",
    people: "中男、驾驶员、流动行业者、财务人员、医生、物流技术人员、隐藏信息较多的人。",
    behavior: "现金流、隐藏风险、诱惑、等待、陷入、反复确认、暗账、合同陷阱。",
    space: "正北方、水边、暗处、地下室、厕所、车站、仓库、后台系统、低温或湿冷处。",
    bodyHint: "留意肾水、泌尿、耳部、恐惧感、拖延和安全感不足。",
    prompt: "你是否忽略了现金流、暗账、隐藏条款，或被某个看不见的风险拖住？"
  },
  艮: {
    title: "停止与门槛",
    people: "少男、儿童、保安、仓库管理员、房地产商、宗教人士、内向谨慎的人、守门人。",
    behavior: "停止、阻隔、审批、守住边界、靠山、不动产、制度门槛、等待与转折。",
    space: "东北方、山、门槛、仓库、墙角、桥梁、休息室、静止不动的位置。",
    bodyHint: "留意脾胃、肩颈、背部、关节、固执和迟迟不动的状态。",
    prompt: "你目前是否遇到无法逾越的大山、制度门槛或一个关键守门人？"
  },
  坤: {
    title: "承载与积累",
    people: "母亲、妻子、年长女性、团队后勤、职员、副手、执行支持者、稳定型伙伴。",
    behavior: "承接、整理、等待、照顾、务实落地、长期积累、后勤补给。",
    space: "西南方、土地、乡村、农贸市场、仓储、厨房、后勤区、稳定厚重的位置。",
    bodyHint: "留意脾胃、疲累、水肿、失眠、过度迁就与承担过多。",
    prompt: "这件事是否需要先补后勤、补资源、补耐心，而不是急着冲结果？"
  }
};

const elementRituals: Record<Trigram["element"], Omit<DivinationReading["actionPlan"], "timing" | "mantra">> = {
  金: {
    direction: "西北方",
    color: "白色 / 金色",
    object: "白水晶、金属铃、颂钵",
    action: "在吉时轻敲颂钵 4 下或 9 下，并写下今天必须遵守的 4 条规则。"
  },
  水: {
    direction: "正北方",
    color: "黑色 / 蓝色",
    object: "纯净水、蓝色杯、流动水景",
    action: "面向正北方喝 1 杯或 6 杯水，把最冲动的决定延后一个时辰。"
  },
  木: {
    direction: "正东方",
    color: "绿色",
    object: "绿植、木质摆件、成长清单",
    action: "在正东方摆放 3 盆或 8 盆绿植，并说出今天最重要的行动口号。"
  },
  火: {
    direction: "正南方",
    color: "红色 / 紫色",
    object: "九运香、灯光、旭日图",
    action: "在正南方点燃 2 支或 7 支九运香，完成一次公开表达或关键发布。"
  },
  土: {
    direction: "西南方",
    color: "黄色 / 大地色",
    object: "黄玉、陶瓷、米粒",
    action: "在西南方放置 5 粒或 10 粒米，先整理桌面与账户，稳定磁场。"
  }
};

const elementProductRecommendations: Record<Trigram["element"], { title: string; desc: string; price: string }[]> = {
  金: [
    { title: "白水晶通关套装", desc: "适合规则、谈判、合作边界与金位布局。", price: "RM188" },
    { title: "颂钵净场工具", desc: "用于 4/9 数理敲击与空间清理。", price: "RM328" }
  ],
  水: [
    { title: "蓝晶水元素杯", desc: "适合冷静决策、复盘与财务降噪。", price: "RM98" },
    { title: "北方流动水摆件", desc: "用于水位稳定与情绪缓冲。", price: "RM268" }
  ],
  木: [
    { title: "东方绿植开运组", desc: "适合启动新计划、增长与贵人连接。", price: "RM128" },
    { title: "成长行动卡", desc: "把木气转成每日可执行任务。", price: "RM68" }
  ],
  火: [
    { title: "九运香能量盒", desc: "适合正南方火位启动、曝光与表达。", price: "RM128" },
    { title: "旭日东升能量图", desc: "用于增强火气、信心与可见度。", price: "RM188" }
  ],
  土: [
    { title: "黄玉稳定套装", desc: "适合西南方布局、稳定现金流与关系基础。", price: "RM188" },
    { title: "土元素收纳盘", desc: "用于整理空间、文件与账户秩序。", price: "RM88" }
  ]
};

const divinationExchangeRewards = [
  ["80 点", "解锁财富方高级测算"],
  ["120 点", "生成九运行动报告"],
  ["180 点", "兑换九运香折扣券"]
] as const;

const hourBranches = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"];


const domainPresets = [
  { id: "商业", label: "商业决策", icon: "💼", desc: "应收账款 / 合作 / 投资 / 签约 / 客户 / 招聘", defaultQ: "这项商业合作或投资项目前景如何？对方履约能力与潜在风险怎么看？" },
  { id: "事业", label: "事业发展", icon: "🚀", desc: "求职 / 转职 / 升职 / 加薪 / 创业 / 职场关系", defaultQ: "目前面临职业转型或岗位调整，下一步应该主动出击还是稳健观望？" },
  { id: "财富", label: "财富理财", icon: "💰", desc: "收入提升 / 现金流 / 储蓄 / 借贷 / 买房", defaultQ: "关于这项资金规划或资产处置，如何控制下行风险并最大化收益？" },
  { id: "感情", label: "感情择偶", icon: "💖", desc: "脱单 / 择偶 / 阶段进阶 / 矛盾化解 / 离合决策", defaultQ: "在这段感情互动中，双方未来发展走向如何？如何建立良性沟通？" },
  { id: "家庭", label: "家庭房产", icon: "🏠", desc: "亲子教育 / 长辈健康 / 房产居住 / 成员分工", defaultQ: "家庭近期面临重大安排或居住调整，如何理顺风水与家庭气场？" },
  { id: "学业", label: "学业进修", icon: "📚", desc: "考试 / 升学 / 选专业 / 技能突破 / 留学", defaultQ: "近期考试或专业进修目标能否顺利达成？如何提升学习效率与考运？" },
  { id: "健康", label: "健康调理", icon: "🌿", desc: "身心能量 / 作息调理 / 压力疏导 / 习惯建立", defaultQ: "感觉近期精力有所分散或压力积累，如何通过空间与行为调整状态？" },
  { id: "情绪", label: "情绪疏导", icon: "🧘", desc: "焦虑疏解 / 决定困境 / 止损心境 / 内聚力", defaultQ: "面对当前混乱情绪与犹豫困境，如何恢复内心笃定并理清优先事项？" },
  { id: "重大选择", label: "AB选择", icon: "🧭", desc: "A/B 方案对比 / 抉择抉择 / 止损线制定", defaultQ: "目前有两个不同选项需要决策，对比两者在风险、收益与卦象上的表现。" }
];

const dashboardTabs = [
  { id: 0, label: "📌 AI 决策简报", icon: FileText, desc: "全景概览" },
  { id: 1, label: "🔍 双轨推演", icon: Compass, desc: "术数与证据" },
  { id: 2, label: "⚖️ 决策矩阵", icon: Scale, desc: "AB 方案比对" },
  { id: 3, label: "☯️ 5D 战略风水", icon: Sparkles, desc: "天/地/人/物/事" },
  { id: 4, label: "🚦 行动与触发", icon: Target, desc: "72h与信号灯" },
  { id: 5, label: "⚔️ 反方与复盘", icon: ShieldAlert, desc: "魔鬼代言人" }
];


const divinationStorageKey = "ai-fengshui-jiuyun-divinations";
const divinationCheckInKey = "ai-fengshui-jiuyun-checkins";
const divinationCost = 36;

type Trigram = {
  key: string;
  name: string;
  symbol: string;
  element: "金" | "木" | "水" | "火" | "土";
  direction: string;
  color: string;
  object: string;
  action: string;
  numbers: string;
  lines: [number, number, number];
};

type DivinationReading = {
  id: string;
  numbers: [number, number, number];
  hourBranch: string;
  createdAt: string;
  userQuestion?: string;
  originalHexagram: string;
  mutualHexagram: string;
  changingHexagram: string;
  bodyTrigram: Trigram;
  useTrigram: Trigram;
  movingLine: number;
  passElement: Trigram["element"];
  bodyUseRelation: string;
  finalRelation: string;
  score: number;
  energyBoard: {
    stage: string;
    status: string;
    value: number;
    note: string;
  }[];
  clues: {
    trigram: string;
    title: string;
    people: string;
    behavior: string;
    space: string;
    bodyHint: string;
    prompt: string;
  }[];
  relationClues?: {
    stage: string;
    relation: string;
    useTrigram: string;
    extraction: string;
    insight: string;
  }[];
  situation: string;
  process: string;
  outcome: string;
  mindset: string;
  actionPlan: {
    timing: string;
    direction: string;
    color: string;
    object: string;
    action: string;
    mantra: string;
  };
  executiveBrief?: {
    theme: string;
    rootQuestion: string;
    momentum: string;
    strategicDirection: string;
    maxOpportunity: string;
    maxRisk: string;
    keyUnknown: string;
    immediateStep: string;
  };
  decisionIntake?: {
    facts: string[];
    interpretations: string[];
    emotions: string[];
    goal: string;
    unknowns: string[];
  };
  evidenceEngine?: {
    strong: string[];
    medium: string[];
    weak: string[];
    contradictions: string[];
  };
  decisionMatrix?: {
    option: string;
    targetFit: string;
    return: string;
    risk: string;
    cost: string;
    reversibility: string;
    hexagramSignal: string;
    evidenceSupport: string;
  }[];
  actionBoard?: {
    immediate72h: string[];
    observe7_14d: string[];
    stopDoing: string[];
  };
  fiveInterventions?: {
    timing: string;
    place: string;
    people: string;
    objects: string;
    action: string;
  };
  devilsAdvocate?: {
    strongestCounterargument: string;
    possibleBiases: string[];
    missingEvidence: string[];
    worstCasePlanB: string;
  };
  triggers?: {
    green: string[];
    yellow: string[];
    orange: string[];
    red: string[];
  };
  timeline?: {
    immediate72h: string;
    shortTerm14d: string;
    mediumTerm30d: string;
    turningPoint: string;
  };
};

type DivinationCheckIn = {
  id: string;
  readingTitle: string;
  createdAt: string;
  note: string;
  reward: number;
  status: "待审核" | "已通过";
};


function normalizeDivinationNumber(value: string, fallback: number) {
  const parsed = Number(value.replace(/\D/g, ""));
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function getTrigramByNumber(value: number) {
  const index = ((value - 1) % 8 + 8) % 8;
  return trigrams[index];
}

function getTrigramByLines(lines: number[]) {
  return trigrams.find((trigram) => trigram.lines.every((line, index) => line === lines[index])) || trigrams[0];
}

function getCurrentHourBranch(date = new Date()) {
  const branchIndex = Math.floor(((date.getHours() + 1) % 24) / 2);
  return hourBranches[branchIndex] || "子";
}

function composeHexagramName(upper: Trigram, lower: Trigram) {
  return `${upper.symbol}${lower.symbol} ${upper.name}上${lower.name}下`;
}

function getElementRelation(bodyElement: Trigram["element"], useElement: Trigram["element"]) {
  if (bodyElement === useElement) {
    return {
      key: "比和",
      label: "体用比和（次吉）",
      score: 76,
      status: "次吉",
      meaning: "谋事可成，局势平稳，多得朋友或身边资源助力，但仍要明确下一步。"
    };
  }

  if (elementBridge[bodyElement] === useElement) {
    return {
      key: "体生用",
      label: "体生用（小凶/耗）",
      score: 55,
      status: "小凶/耗",
      meaning: "主泄气、破耗、多做少成、为人作嫁，精力容易被事件分散。"
    };
  }

  if (elementBridge[useElement] === bodyElement) {
    return {
      key: "用生体",
      label: "用生体（大吉）",
      score: 84,
      status: "大吉",
      meaning: "主有进益、顺遂、贵人相助，外部环境或事件本身对你有助力。"
    };
  }

  if (elementControls[bodyElement] === useElement) {
    return {
      key: "体克用",
      label: "体克用（小吉/平）",
      score: 62,
      status: "小吉/平",
      meaning: "事情在掌控中，但求谋劳碌、诸事多迟延，属于克得辛苦。"
    };
  }

  return {
    key: "用克体",
    label: "用克体（大凶）",
    score: 38,
    status: "大凶",
    meaning: "主压力极大、官非、阻碍、疾病或事情败坏，外部局势正在压制自己。"
  };
}

function getPassElementForRelation(bodyElement: Trigram["element"], useElement: Trigram["element"]) {
  const relation = getElementRelation(bodyElement, useElement).key;

  if (relation === "体克用") return elementBridge[bodyElement];
  if (relation === "用克体") return elementBridge[useElement];
  if (relation === "体生用") return bodyElement;
  if (relation === "用生体") return useElement;

  return elementBridge[bodyElement];
}

function getHexagramTheme(upper: Trigram, lower: Trigram) {
  const key = `${upper.name}${lower.name}`;
  const themes: Record<string, string> = {
    震艮: "小过之象：宜小不宜大，先处理细节与门槛，不可贪快。",
    兑巽: "大过之象：压力过重、结构承载不足，中段会有高压或方向剧烈调整。",
    震离: "丰卦之象：声势变大、信息曝光，但易名高利微，需防虚火和内耗。",
    乾坤: "泰否之间：天地定位，重点在权责、制度和上下是否通气。",
    坎离: "水火相冲：情绪与判断拉扯，必须先降噪再决策。",
    离坎: "既济未济：看似有结果，但细节仍需补齐。"
  };

  return themes[key] || `${upper.name}${lower.name}之象：上卦代表外显趋势，下卦代表根基与执行场景，需结合体用生克判断吉凶。`;
}

function createDivinationClues(trigramsInChart: Trigram[]) {
  const uniqueNames = Array.from(new Set(trigramsInChart.map((trigram) => trigram.name)));

  return uniqueNames
    .map((name) => {
      const clue = trigramClues[name];
      return clue ? { trigram: name, ...clue } : null;
    })
    .filter(Boolean)
    .slice(0, 4) as DivinationReading["clues"];
}

function getRelationExtraction(relationKey: string) {
  const extractionMap: Record<string, { extraction: string; prefix: string }> = {
    用生体: {
      extraction: "提取用卦中的正面助力、资源、贵人、扶持力量。",
      prefix: "外界正在给你递资源，重点不是硬冲，而是识别谁在帮你、什么条件正在成形。"
    },
    用克体: {
      extraction: "提取用卦中的阻碍、风险、破坏者、压制源、破财点。",
      prefix: "外界力量正在压制本体，必须先找出风险来源，不宜把压力误判成机会。"
    },
    体生用: {
      extraction: "提取用卦中的消耗目标、投资去向、精力流失点。",
      prefix: "你正在把能量输送给外界，若没有回报机制，就容易多做少成、为人作嫁。"
    },
    体克用: {
      extraction: "提取用卦中的被征服目标、业务对象、需克服的难点。",
      prefix: "事情仍在你的掌控范围内，但要花力气克服对象与环境，属于可成但辛苦。"
    },
    比和: {
      extraction: "提取用卦中的合作伙伴、同行、协同环境、同频资源。",
      prefix: "你与外界同气相求，适合合作推进，但仍需分工清楚，避免平稳变拖延。"
    }
  };

  return extractionMap[relationKey] || extractionMap["比和"];
}

function createRelationClue(stage: string, relation: ReturnType<typeof getElementRelation>, useTrigram: Trigram) {
  const clue = trigramClues[useTrigram.name];
  const extraction = getRelationExtraction(relation.key);

  return {
    stage,
    relation: relation.label,
    useTrigram: `${useTrigram.symbol} ${useTrigram.name}卦`,
    extraction: extraction.extraction,
    insight: `${extraction.prefix} 以${useTrigram.name}卦取象来看，现实线索集中在：${clue.people}；${clue.behavior}；${clue.space}。请自检：${clue.prompt}`
  };
}

function createDivinationDate(dateValue: string, timeValue: string) {
  const now = new Date();
  const date = dateValue || now.toISOString().slice(0, 10);
  const time = timeValue || `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const selected = new Date(`${date}T${time}`);

  return Number.isNaN(selected.getTime()) ? now : selected;
}

function createDivinationReading(rawNumbers: [string, string, string], selectedDate = new Date()): DivinationReading {
  const numbers: [number, number, number] = [
    normalizeDivinationNumber(rawNumbers[0], 3),
    normalizeDivinationNumber(rawNumbers[1], 8),
    normalizeDivinationNumber(rawNumbers[2], 9)
  ];
  const hourBranch = getCurrentHourBranch(selectedDate);
  const hourSeed = hourBranches.indexOf(hourBranch) + 1;
  const upper = getTrigramByNumber(numbers[0]);
  const lower = getTrigramByNumber(numbers[1]);
  const movingLine = ((numbers[2] + hourSeed - 1) % 6) + 1;
  const originalLines = [...lower.lines, ...upper.lines];
  const changingLines = originalLines.map((line, index) => (index + 1 === movingLine ? (line ? 0 : 1) : line));
  const mutualLower = getTrigramByLines(originalLines.slice(1, 4));
  const mutualUpper = getTrigramByLines(originalLines.slice(2, 5));
  const changingLower = getTrigramByLines(changingLines.slice(0, 3));
  const changingUpper = getTrigramByLines(changingLines.slice(3, 6));
  const bodyTrigram = movingLine <= 3 ? upper : lower;
  const useTrigram = movingLine <= 3 ? lower : upper;
  const originalRelation = getElementRelation(bodyTrigram.element, useTrigram.element);
  const mutualUseTrigram = movingLine <= 3 ? mutualLower : mutualUpper;
  const mutualRelation = getElementRelation(bodyTrigram.element, mutualUseTrigram.element);
  const changingUseTrigram = movingLine <= 3 ? changingLower : changingUpper;
  const changingRelation = getElementRelation(bodyTrigram.element, changingUseTrigram.element);
  const passElement = getPassElementForRelation(bodyTrigram.element, useTrigram.element);
  const ritual = elementRituals[passElement];
  const score = Math.max(36, Math.min(92, Math.round((originalRelation.score + mutualRelation.score + changingRelation.score) / 3)));
  const relationClues = [
    createRelationClue("当下（本卦）", originalRelation, useTrigram),
    createRelationClue("过程（互卦）", mutualRelation, mutualUseTrigram),
    createRelationClue("结果（变卦）", changingRelation, changingUseTrigram)
  ];
  const energyBoard = [
    {
      stage: "当下（本卦）",
      status: originalRelation.status,
      value: originalRelation.score,
      note: `${originalRelation.label}：${originalRelation.meaning}`
    },
    {
      stage: "过程（互卦）",
      status: mutualRelation.status,
      value: Math.max(30, mutualRelation.score - 6),
      note: `${getHexagramTheme(mutualUpper, mutualLower)} 以${bodyTrigram.name}体对${mutualUseTrigram.name}用来看，为${mutualRelation.label}，中段需防暗线压力。`
    },
    {
      stage: "结果（变卦）",
      status: changingRelation.status,
      value: changingRelation.score,
      note: `${getHexagramTheme(changingUpper, changingLower)} ${changingRelation.label}，看最后是否值得继续投入。`
    }
  ];
  const clues = createDivinationClues([upper, lower, mutualUpper, mutualLower, changingUpper, changingLower]);

  return {
    id: `jiuyun-${Date.now()}`,
    numbers,
    hourBranch,
    createdAt: new Intl.DateTimeFormat("zh-MY", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    }).format(selectedDate),
    originalHexagram: composeHexagramName(upper, lower),
    mutualHexagram: composeHexagramName(mutualUpper, mutualLower),
    changingHexagram: composeHexagramName(changingUpper, changingLower),
    bodyTrigram,
    useTrigram,
    movingLine,
    passElement,
    bodyUseRelation: originalRelation.label,
    finalRelation: changingRelation.label,
    score,
    energyBoard,
    clues,
    relationClues,
    situation: `本卦为${composeHexagramName(upper, lower)}，核心是「${bodyTrigram.name}体遇${useTrigram.name}用」，五行关系为${originalRelation.label}。白话说：${originalRelation.meaning} ${getHexagramTheme(upper, lower)} ${relationClues[0].insight}`,
    process: `互卦为${composeHexagramName(mutualUpper, mutualLower)}，它代表事情中段的隐秘夹层与不可控因素。以${bodyTrigram.name}体对${mutualUseTrigram.name}用来看，五行呈${mutualRelation.label}。${getHexagramTheme(mutualUpper, mutualLower)} ${relationClues[1].insight}`,
    outcome: `变卦为${composeHexagramName(changingUpper, changingLower)}，代表最终演变。用卦由${useTrigram.name}转向${changingUseTrigram.name}，与体卦形成${changingRelation.label}：${changingRelation.meaning} ${relationClues[2].insight}`,
    mindset: `整体定局：${energyBoard[0].status}起局，${energyBoard[1].status}过关，${energyBoard[2].status}收尾。今日战略心法是：先承认现实压力，再用「${passElement}」通关，把克制、泄气或压迫转成可执行的步骤。`,
    actionPlan: {
      timing: `${hourBranch}时后 1 个时辰内，或今天第一个不被打扰的 20 分钟`,
      direction: ritual.direction,
      color: ritual.color,
      object: ritual.object,
      action: ritual.action,
      mantra: `我以${passElement}通关，先看清，再行动。`
    },
    executiveBrief: {
      theme: "商业与人生决策",
      rootQuestion: "核心决策推演与资源配置",
      momentum: originalRelation.score >= 60 ? "主动态势" : "谨慎推进",
      strategicDirection: `先稳固本卦${bodyTrigram.name}体卦优势，用${passElement}能量化解中段阻力`,
      maxOpportunity: "把握关键合作关系与贵人动向",
      maxRisk: "避免凭感觉过度承诺或遗漏关键契约条款",
      keyUnknown: "对方实际履约能力与时间节点",
      immediateStep: "今天内完成一次书面规则或账目核对"
    },
    decisionIntake: {
      facts: ["用户已提交起卦问题与决策要点"],
      interpretations: ["对过程中的不可控因素存有疑虑"],
      emotions: ["渴望求得清晰明确的行动抓手"],
      goal: "控制风险，最大化决策成效与资源收益",
      unknowns: ["关键时间点与对方真实履约态度"]
    },
    evidenceEngine: {
      strong: ["已确定的时间与起卦参数"],
      medium: ["当前行业与人际互动迹象"],
      weak: ["对结果的主观情绪猜测"],
      contradictions: ["卦象推演与现实证据基本吻合"]
    },
    decisionMatrix: [
      {
        option: "方案 A：主动推进 / 把握主导",
        targetFit: "高",
        return: "收益显现，节奏加快",
        risk: "初期投入与沟通成本较大",
        cost: "中等时间精力",
        reversibility: "中",
        hexagramSignal: `本卦${originalRelation.label}，主导权在我方`,
        evidenceSupport: "现实条件具备，适合启动"
      },
      {
        option: "方案 B：条件式等待 / 先补资料",
        targetFit: "中",
        return: "风险受控，稳妥过渡",
        risk: "错失第一波最佳进场时机",
        cost: "较低",
        reversibility: "高",
        hexagramSignal: `互卦${mutualRelation.label}，中段需补足细节`,
        evidenceSupport: "资料尚缺时推荐优先采用"
      }
    ],
    actionBoard: {
      immediate72h: ["核对核心条款与书面凭证", "完成第一阶段方向锁定"],
      observe7_14d: ["观察对方履约动向与外界信号"],
      stopDoing: ["停止不必要的口头承诺", "避免凭情绪追加投入"]
    },
    fiveInterventions: {
      timing: `${hourBranch}时起 1 个时辰内最佳`,
      place: `${ritual.direction}方位明亮有序的空间`,
      people: "求教合规专业人士或关键贵人",
      objects: `使用${ritual.color}系工具或${ritual.object}`,
      action: ritual.action
    },
    devilsAdvocate: {
      strongestCounterargument: "如果当前的核心假设前提不成立，最可能卡在何处？",
      possibleBiases: ["警惕沉没成本心理", "避免过度解读有利信号"],
      missingEvidence: ["缺乏第三方的客观书面证明"],
      worstCasePlanB: "设定止损线：若两周内未达黄灯条件则启动 Plan B"
    },
    triggers: {
      green: ["绿灯：对方书面确认，条件满足，全力推进"],
      yellow: ["黄灯：进度推迟，需要求书面补全或再次核实"],
      orange: ["橙灯：对方失联或改口，暂停后续资源追加"],
      red: ["红灯：触及底线红线，立即启动止损程序"]
    },
    timeline: {
      immediate72h: "0-72小时：完成第一步核验与书面规则确定",
      shortTerm14d: "7-14天：观察过程夹层动向与关键指标变化",
      mediumTerm30d: "30天：节点复盘，评估是否继续深化或转场",
      turningPoint: "若出现红灯信号，随时启动退出或转场程序"
    }
  };
}

type HexagramOneWordMeta = {
  title: string;
  word: string;
  theme: string;
  situation: string;
  keyPoint: string;
  action: string;
  clue: string;
};

const hexagram64Dictionary: Record<string, HexagramOneWordMeta> = {
  "qian-qian": { title: "乾为天", word: "破茧", theme: "主导权、上升、出手时机", situation: "你已经站在临界点，心里知道自己不能再躲在幕后。", keyPoint: "真正的卡点不是能力不足，而是你还在等别人允许你开始。", action: "今天主动开口争取一次资源，把主导权拿回来。", clue: "留意高处、金色或负责人" },
  "qian-dui": { title: "天泽履", word: "试探", theme: "谨慎前行、礼数、边界", situation: "你正踩在一条细线之上，机会在前，但一步错就容易失分。", keyPoint: "最大隐患是太急于证明自己，忽略了规矩和对方感受。", action: "今天先确认规则，再推进请求；说话留三分余地。", clue: "留意饭局中的一句提醒" },
  "qian-li": { title: "天火同人", word: "结盟", theme: "公开合作、共同目标、圈层", situation: "你需要的不是单打独斗，而是找到同频的人站到同一边。", keyPoint: "卡点在于目标还不够公开，别人看不懂你要往哪里去。", action: "今天把你的计划讲清楚，主动约一个关键伙伴。", clue: "留意屏幕、会议或南方消息" },
  "qian-zhen": { title: "天雷无妄", word: "止妄", theme: "真实动机、突发变化、不乱求", situation: "事情正在提醒你回到真实，不要被一时冲动带偏。", keyPoint: "隐患在于你把焦虑误认为机会，越急越容易走错。", action: "今天暂停一个临时决定，只做已经验证过的事。", clue: "留意突然响起的电话" },
  "qian-xun": { title: "天风姤", word: "相遇", theme: "意外人事、诱惑、入口", situation: "一个突然出现的人或机会正在搅动你的判断。", keyPoint: "转机是真的，但其中也夹着诱惑和不对等条件。", action: "今天先听对方说完，不马上承诺，留下查证时间。", clue: "留意介绍人或东南方讯息" },
  "qian-kan": { title: "天水讼", word: "争界", theme: "争议、合约、立场", situation: "你心里已有不服，只是还没把边界说清楚。", keyPoint: "最大的风险是口头承诺太多，后面变成责任争执。", action: "今天把条件写下来，所有重要沟通留下记录。", clue: "留意黑色文件或聊天记录" },
  "qian-gen": { title: "天山遯", word: "撤身", theme: "退场、止损、远离消耗", situation: "你正在面对一个看似还能撑、其实正在消耗你的局。", keyPoint: "真正的智慧不是硬赢，而是及时从不值得的战场抽身。", action: "今天减少解释，先撤出一个低回报承诺。", clue: "留意门口、墙角或山形物" },
  "qian-kun": { title: "天地否", word: "闭塞", theme: "上下不通、停滞、错频", situation: "你感觉明明做了很多，但回应迟迟不到位。", keyPoint: "卡点在于上下不同频，继续硬推只会增加误会。", action: "今天先换沟通对象或渠道，不要在原地重复解释。", clue: "留意沉默的年长女性" },
  "dui-qian": { title: "泽天夬", word: "决断", theme: "切割、公告、临门一刀", situation: "你已经忍到极限，内心其实知道必须做一个明确切割。", keyPoint: "隐患是拖延会让问题继续发酵，最后由别人替你决定。", action: "今天删掉一个模糊选项，只保留最重要的路径。", clue: "留意白色金属物或通知" },
  "dui-dui": { title: "兑为泽", word: "开口", theme: "沟通、喜悦、口舌", situation: "事情的转机藏在一句话里，但风险也藏在一句话里。", keyPoint: "最大卡点是你想讨好所有人，反而让真正立场变模糊。", action: "今天只说事实和需求，避免玩笑式试探。", clue: "留意年轻女性或饭局" },
  "dui-li": { title: "泽火革", word: "换皮", theme: "改革、更新、换身份", situation: "旧的角色已经装不下你，新局正在逼你换一种活法。", keyPoint: "卡点不是变化本身，而是你还想用旧方法解决新问题。", action: "今天改掉一个旧流程，公开一个新标准。", clue: "留意红色招牌或证件" },
  "dui-zhen": { title: "泽雷随", word: "跟势", theme: "顺势、跟随、关系节奏", situation: "你现在不适合硬带方向，反而要先观察势头往哪里走。", keyPoint: "转机在于顺势借力，隐患在于盲目跟风。", action: "今天跟进一个已经有动能的人或项目，但保留判断。", clue: "留意群组里最先行动的人" },
  "dui-xun": { title: "泽风大过", word: "重负", theme: "压力超载、硬撑、减负", situation: "你撑得太久，表面还能笑，内部结构却已经吃力。", keyPoint: "最大隐患是继续把别人的责任背在自己身上。", action: "今天拒绝一个额外请求，把最重的任务拆小。", clue: "留意梁柱、肩颈或长桌" },
  "dui-kan": { title: "泽水困", word: "卡局", theme: "资源受限、困住、低谷", situation: "你不是没有能力，而是眼前资源被锁住，越挣扎越耗。", keyPoint: "卡点在现金流、情绪低谷或对方不回应。", action: "今天先求小通，不求大成；解决一个最现实的缺口。", clue: "留意水边、账目或黑色物品" },
  "dui-gen": { title: "泽山咸", word: "电光", theme: "感应、吸引、第一反应", situation: "你对某个人或某件事已有强烈直觉，身体比理性更早知道答案。", keyPoint: "转机在感应，隐患在把短暂心动误当长期承诺。", action: "今天相信第一反应，但先用小行动验证。", clue: "留意微笑、香气或西方消息" },
  "dui-kun": { title: "泽地萃", word: "聚场", theme: "聚集、人脉、资源汇合", situation: "你身边资源正在聚拢，但还缺一个清楚的中心。", keyPoint: "卡点是人多意见多，热闹不等于成交。", action: "今天定一个共同目标，让大家围绕结果而不是情绪发言。", clue: "留意聚会或团队群讯息" },
  "li-qian": { title: "火天大有", word: "显丰", theme: "拥有、曝光、收获", situation: "你的资源并不少，只是需要被看见、被整理、被使用。", keyPoint: "隐患是太在意表面成绩，忽略后续承接能力。", action: "今天盘点可用资源，选一个最有把握的公开展示。", clue: "留意灯光下的贵人" },
  "li-dui": { title: "火泽睽", word: "错频", theme: "分歧、各看各的、误解", situation: "你和对方都觉得自己有理，但看的其实不是同一件事。", keyPoint: "最大卡点不是谁对谁错，而是频道不同。", action: "今天先复述对方立场，再表达你的底线。", clue: "留意争论、屏幕或女性意见" },
  "li-li": { title: "离为火", word: "聚焦", theme: "看清、曝光、断舍离", situation: "你的心思太散，太多声音正在分走你的注意力。", keyPoint: "转机在聚焦，隐患在热度过高导致判断失真。", action: "今天只做一件能被看见的关键事，其余先放下。", clue: "留意红色、灯光或眼睛疲劳" },
  "li-zhen": { title: "火雷噬嗑", word: "破障", theme: "咬断阻碍、执行、纪律", situation: "你面前有一个硬结，不处理就一直卡住。", keyPoint: "卡点在规则、责任或某个必须面对的难题。", action: "今天直接处理最难开口的部分，不再绕路。", clue: "留意合同、牙齿或突发声响" },
  "li-xun": { title: "火风鼎", word: "炼成", theme: "升级、重组、成器", situation: "你正在被重新调配，旧材料要经过火候才能成新局。", keyPoint: "转机在重组资源，隐患是急着出成果而火候不足。", action: "今天优化流程或包装，不急着对外承诺。", clue: "留意厨房、香气或三脚器物" },
  "li-kan": { title: "火水未济", word: "未竟", theme: "未完成、冷热冲突、临门差一步", situation: "事情看似快完成，但关键环节还没有真正闭合。", keyPoint: "最大风险是以为已经稳了，提前放松或庆祝。", action: "今天补上最后一个检查清单，别急着宣布结果。", clue: "留意冷热交替或未读消息" },
  "li-gen": { title: "火山旅", word: "漂泊", theme: "外地、临时、无根感", situation: "你像站在别人的场域里，能发挥但不宜久留。", keyPoint: "卡点是缺少根基，短期机会不能当长期归宿。", action: "今天明确临时目标，不把临时关系过度投入。", clue: "留意旅途、酒店或陌生场地" },
  "li-kun": { title: "火地晋", word: "晋升", theme: "被看见、上升、推进", situation: "你正在被推到更亮的位置，之前的积累开始有回声。", keyPoint: "转机在曝光，隐患是基础没跟上名声。", action: "今天主动提交成果，让正确的人看见。", clue: "留意日出、证书或上级目光" },
  "zhen-qian": { title: "雷天大壮", word: "壮行", theme: "力量上升、冲劲、慎勇", situation: "你现在气势很强，内心想立刻冲出去证明自己。", keyPoint: "隐患是力量大于耐心，容易因过猛而折损。", action: "今天可以推进，但必须先设边界和刹车。", clue: "留意运动、车辆或高声争执" },
  "zhen-dui": { title: "雷泽归妹", word: "错位", theme: "关系错位、名分不稳、急嫁急合", situation: "这件事有吸引力，却可能不是最稳的组合。", keyPoint: "卡点在位置不正或承诺太快，后续容易失衡。", action: "今天不要急着定名分，先看责任是否对等。", clue: "留意临时邀约或年轻女性" },
  "zhen-li": { title: "雷火丰", word: "虚盛", theme: "表面繁荣、虚火、防盛极必衰", situation: "眼前看起来热闹、机会多，但内部消耗也正在上升。", keyPoint: "最大隐患是名声有了，实际回报未必跟上。", action: "今天只选能产生实际现金流或成果的事。", clue: "留意闪光、广告或热闹场面" },
  "zhen-zhen": { title: "震为雷", word: "惊动", theme: "突发、启动、震荡", situation: "某个变化正在敲醒你，拖延已经不再舒服。", keyPoint: "转机在启动，隐患在被情绪推着乱跑。", action: "今天先做第一个动作，但不要连开三条战线。", clue: "留意雷声、消息提示或东方" },
  "zhen-xun": { title: "雷风恒", word: "恒守", theme: "长期关系、持续、守节奏", situation: "你正在问一件需要长期经营的事，不能只看今天的情绪。", keyPoint: "卡点在忽冷忽热，缺少稳定节奏。", action: "今天设定一个可持续的小习惯，坚持七天。", clue: "留意重复出现的名字" },
  "zhen-kan": { title: "雷水解", word: "松绑", theme: "解除、破冰、脱困", situation: "你正处于长期内耗与捆绑中，进退两难。", keyPoint: "转机已至，真正卡点是你过度留恋过去的沉没成本。", action: "今天斩断一个不再滋养你的关系或任务，动作越快越好。", clue: "留意黑衣人或东方消息" },
  "zhen-gen": { title: "雷山小过", word: "低飞", theme: "小有过度、宜下不宜上、注意细节", situation: "你想冲高，但现实提醒你先把脚边的小事处理好。", keyPoint: "隐患在小处失分，尤其是细节、礼数和时间点。", action: "今天不做大承诺，只修正一个最明显的小错误。", clue: "留意门槛、车声或东北方" },
  "zhen-kun": { title: "雷地豫", word: "预热", theme: "准备、动员、情绪带动", situation: "机会还没完全打开，但氛围已经可以先被你带起来。", keyPoint: "转机在提前布局，隐患是沉迷兴奋而不落地。", action: "今天先做预告、邀约或排练，把团队情绪调动起来。", clue: "留意音乐、活动或群众反应" },
  "xun-qian": { title: "风天小畜", word: "蓄势", theme: "小积累、未可大成、等待风口", situation: "你已经有想法，但力量还没积到可以一次突破。", keyPoint: "卡点在资源未满，急推会被现实拉回。", action: "今天先补一个资料、一个联系人或一个预算缺口。", clue: "留意风、文件或云层" },
  "xun-dui": { title: "风泽中孚", word: "取信", theme: "信任、诚意、口碑", situation: "事情能不能成，关键不在技巧，而在对方信不信你。", keyPoint: "转机在真诚表达，隐患是包装过度。", action: "今天拿出一个真实证据，比说十句好听话更有用。", clue: "留意鸟声、合约或推荐人" },
  "xun-li": { title: "风火家人", word: "内修", theme: "家宅、内部秩序、角色", situation: "外面的局要顺，先要把内部关系和分工理清。", keyPoint: "卡点在自己人之间的期待没有说开。", action: "今天处理一个家里或团队内部的小矛盾。", clue: "留意厨房、女性长辈或群聊" },
  "xun-zhen": { title: "风雷益", word: "增益", theme: "增长、帮助、互利", situation: "你正进入一个越付出越有回流的窗口。", keyPoint: "转机在先给价值，隐患是只想拿不想投入。", action: "今天主动帮一个关键人解决小问题。", clue: "留意东南方的合作邀请" },
  "xun-xun": { title: "巽为风", word: "渗透", theme: "柔进、传播、影响", situation: "这件事不能硬攻，需要像风一样慢慢进入对方系统。", keyPoint: "卡点是你想一次说服，但对方需要持续感受。", action: "今天做一次温和跟进，不逼单、不施压。", clue: "留意风口、植物或顾问" },
  "xun-kan": { title: "风水涣", word: "散结", theme: "分散、释怀、重组", situation: "原本纠结的能量正在散开，但也容易人心不齐。", keyPoint: "转机在释放旧情绪，隐患在团队散掉。", action: "今天把问题摊开讲清楚，再重新分配责任。", clue: "留意水雾、旅行或远方消息" },
  "xun-gen": { title: "风山渐", word: "渐进", theme: "循序、成长、慢成", situation: "这件事有前景，但它不会因为你急就立刻成熟。", keyPoint: "卡点在节奏，过快会破坏本来能成的关系。", action: "今天只推进一个阶段目标，留足观察空间。", clue: "留意阶梯、山路或学习资料" },
  "xun-kun": { title: "风地观", word: "观局", theme: "观察、品牌、被观察", situation: "你以为自己在看别人，其实别人也正在看你。", keyPoint: "转机在形象与站位，隐患是动作太多显得不稳。", action: "今天少说多看，整理你的对外呈现。", clue: "留意公众场合或西南方" },
  "kan-qian": { title: "水天需", word: "待机", theme: "等待、补给、时机未到", situation: "你已经准备往前，但眼前仍需要等一个合适窗口。", keyPoint: "卡点不是不能做，而是补给和时机还没到齐。", action: "今天先补资源，不急着冲结果。", clue: "留意饮品、雨水或贵人约饭" },
  "kan-dui": { title: "水泽节", word: "节制", theme: "限度、预算、规则", situation: "你的能量正在提醒你：不是所有欲望都值得满足。", keyPoint: "隐患在支出、承诺或情绪表达失去节制。", action: "今天设一个上限，钱、时间、话都要收住。", clue: "留意杯子、账单或西方" },
  "kan-li": { title: "水火既济", word: "成局", theme: "完成、平衡、收尾风险", situation: "事情看似已经成形，最容易在收尾时松懈。", keyPoint: "最大隐患是完成感太早，细节却还没锁死。", action: "今天做复盘和确认，不再新增变量。", clue: "留意冷热交替或完成通知" },
  "kan-zhen": { title: "水雷屯", word: "初难", theme: "开局艰难、混乱、萌芽", situation: "你正在新局开端，混乱不是失败，而是生长前的阻力。", keyPoint: "卡点在基础秩序未成，急着扩大会更乱。", action: "今天先建立最小可行步骤，不求完美。", clue: "留意新项目、婴儿或车辆" },
  "kan-xun": { title: "水风井", word: "源头", theme: "资源井、长期供给、系统", situation: "答案不在表面热闹，而在你长期取水的源头。", keyPoint: "转机在修复系统，隐患是只换包装不清井。", action: "今天整理客户池、知识库或现金流来源。", clue: "留意井、水槽或老客户" },
  "kan-kan": { title: "坎为水", word: "暗流", theme: "陷阱、隐藏风险、反复试炼", situation: "你脚下有看不见的暗流，直觉已经提醒你不要冒进。", keyPoint: "最大隐患是盲目信任、冲动投资或低估风险。", action: "今天先踩刹车，查证一项关键资料。", clue: "留意黑色、夜晚或水声" },
  "kan-gen": { title: "水山蹇", word: "险阻", theme: "路难、受阻、求助", situation: "你不是不努力，而是这条路本身暂时不好走。", keyPoint: "卡点在外部阻力，硬闯只会消耗更多。", action: "今天换路线，向有经验的人求一个具体建议。", clue: "留意坡道、腿脚或东北方" },
  "kan-kun": { title: "水地比", word: "靠拢", theme: "结伴、归属、联盟", situation: "你现在需要找到可信赖的队伍，而不是独自承受。", keyPoint: "转机在靠近正确的人，隐患是为了归属感选错圈子。", action: "今天筛选伙伴，只靠近价值观稳定的人。", clue: "留意团队合照或年长女性" },
  "gen-qian": { title: "山天大畜", word: "厚蓄", theme: "储备、克制、大资源", situation: "你的力量正在积累，但还没到完全释放的时候。", keyPoint: "转机在蓄养实力，隐患是太早亮牌。", action: "今天把资源藏好、计划写深，不急着公开。", clue: "留意仓库、证照或高墙" },
  "gen-dui": { title: "山泽损", word: "减法", theme: "舍弃、减负、换取更大", situation: "你拥有的太多反而拖慢了你，删减才会带来清明。", keyPoint: "卡点在舍不得，尤其是不再产生价值的关系或支出。", action: "今天砍掉一个低效成本，换回专注。", clue: "留意破损物或账单" },
  "gen-li": { title: "山火贲", word: "修饰", theme: "包装、形象、外美内实", situation: "你需要被看见，但不能只靠外表撑场。", keyPoint: "隐患是包装大于内容，容易让人期待落空。", action: "今天优化呈现，同时补一项真实能力证明。", clue: "留意照片、衣着或灯光" },
  "gen-zhen": { title: "山雷颐", word: "养口", theme: "饮食、语言、滋养", situation: "你最近吸收了太多杂讯，身心都需要重新喂养。", keyPoint: "卡点在口：说错话、吃错东西、听错信息。", action: "今天少争辩，吃一顿干净的饭，输入高质量内容。", clue: "留意餐桌、牙齿或一句话" },
  "gen-xun": { title: "山风蛊", word: "清腐", theme: "旧问题、腐败、整理根源", situation: "眼前的问题不是今天才有，而是旧结构积久成疾。", keyPoint: "转机在清理根源，隐患是继续粉饰太平。", action: "今天处理一个拖了很久的历史问题。", clue: "留意旧文件、霉味或长辈" },
  "gen-kan": { title: "山水蒙", word: "启蒙", theme: "不明、学习、请教", situation: "你现在并非没有路，而是信息还不足以做成熟判断。", keyPoint: "卡点在认知盲区，装懂会让你付学费。", action: "今天向专业人士问一个具体问题。", clue: "留意老师、儿童或书本" },
  "gen-gen": { title: "艮为山", word: "止步", theme: "停止、边界、静观", situation: "所有信号都在提醒你先停下来，不是每个门都要推开。", keyPoint: "转机在停止，隐患是固执地把停滞误判成失败。", action: "今天不新增承诺，先守住边界。", clue: "留意门槛、山形或安静的人" },
  "gen-kun": { title: "山地剥", word: "剥落", theme: "削弱、旧壳脱落、保核心", situation: "外层资源正在剥落，留下来的才是真正核心。", keyPoint: "隐患是想保住所有东西，反而连根基都被拖累。", action: "今天保护最重要的人、钱和信用，其余让它掉。", clue: "留意脱落、墙皮或西南方" },
  "kun-qian": { title: "地天泰", word: "通达", theme: "上下相通、顺流、开局", situation: "阻塞正在打开，你会发现上下之间开始有了回应。", keyPoint: "转机在顺势连接，隐患是太舒服后忘了巩固。", action: "今天推进一个早已准备好的合作。", clue: "留意桥、通道或好消息" },
  "kun-dui": { title: "地泽临", word: "靠近", theme: "临近、指导、机会靠近", situation: "机会正在走近你，但它会先观察你的态度和稳定度。", keyPoint: "转机在主动靠近，隐患是姿态过高或准备不足。", action: "今天拜访一个关键人，带着方案而不是空手。", clue: "留意上级、老师或西方" },
  "kun-li": { title: "地火明夷", word: "藏光", theme: "受伤、低调、隐藏锋芒", situation: "你的光暂时不适合太亮，越显眼越容易受伤。", keyPoint: "隐患在被误解、被压制或过早暴露底牌。", action: "今天低调完成关键事，不争一时名声。", clue: "留意黄昏、伤痕或暗灯" },
  "kun-zhen": { title: "地雷复", word: "回春", theme: "复苏、回归、重新开始", situation: "沉寂之后，新的动能正在从底层慢慢回来。", keyPoint: "转机在回到初心，隐患是急着一次恢复全部。", action: "今天重启一个小习惯，让身体先动起来。", clue: "留意旧人回讯或东方" },
  "kun-xun": { title: "地风升", word: "升阶", theme: "上升、累积、被提拔", situation: "你正处在可以往上走的阶段，但必须一步一步搭梯子。", keyPoint: "卡点在基础，不稳的上升会很快回落。", action: "今天完成一个能证明专业度的交付。", clue: "留意楼梯、植物或推荐" },
  "kun-kan": { title: "地水师", word: "整队", theme: "团队、纪律、带兵", situation: "事情已经不是个人情绪，而是需要组织和纪律。", keyPoint: "转机在整队，隐患是人多但没有统一号令。", action: "今天明确负责人、目标和期限。", clue: "留意制服、群组或北方" },
  "kun-gen": { title: "地山谦", word: "低身", theme: "谦逊、低姿态、稳胜", situation: "你越低调，越容易获得真正的支持。", keyPoint: "卡点在面子；放下面子，事情反而更容易成。", action: "今天主动请教或道谢，把姿态放柔。", clue: "留意安静的贵人或东北方" },
  "kun-kun": { title: "坤为地", word: "承载", theme: "守成、包容、厚积", situation: "现在不宜强攻，真正的力量来自稳定承接。", keyPoint: "转机在耐心与配合，隐患是委屈自己承担过量。", action: "今天整理资源和后勤，先把基础铺稳。", clue: "留意土地、母亲或米色物品" }
};


export function DivinationModule({
  points,
  onSpendPoints,
  onEarnPoints,
  onOpenModule
}: {
  points: number;
  onSpendPoints: (amount: number, source?: string, description?: string) => boolean;
  onEarnPoints: (amount: number, source?: string, description?: string) => void;
  onOpenModule: (module: DashboardModule) => void;
}) {
  const { requestConfirm } = useCreditConfirm();
  const [mobileView, setMobileView] = useState<"input" | "result" | "history">("input");
  const [numbers, setNumbers] = useState<[string, string, string]>(["3", "8", "9"]);
  const [rawQuestion, setRawQuestion] = useState("");
  const [domainPrimary, setDomainPrimary] = useState("商业");
  const [domainSecondary, setDomainSecondary] = useState("");
  const [divinationDate, setDivinationDate] = useState("");
  const [divinationTime, setDivinationTime] = useState("");
  const [readings, setReadings] = useState<DivinationReading[]>([]);
  const [selectedReading, setSelectedReading] = useState<DivinationReading | null>(null);
  const [activeTab, setActiveTab] = useState(0);
  const [checkIns, setCheckIns] = useState<DivinationCheckIn[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const activeProducts = selectedReading ? elementProductRecommendations[selectedReading.passElement] : elementProductRecommendations.火;

  useEffect(() => {
    const storedReadings = window.localStorage.getItem(divinationStorageKey);
    const storedCheckIns = window.localStorage.getItem(divinationCheckInKey);

    if (storedReadings) {
      try {
        const parsed = JSON.parse(storedReadings) as DivinationReading[];
        setReadings(parsed);
        if (parsed.length > 0) {
          setSelectedReading(parsed[0]);
          if (parsed[0].userQuestion) setRawQuestion(parsed[0].userQuestion);
        }
      } catch {
        window.localStorage.removeItem(divinationStorageKey);
      }
    }

    if (storedCheckIns) {
      try {
        setCheckIns(JSON.parse(storedCheckIns) as DivinationCheckIn[]);
      } catch {
        window.localStorage.removeItem(divinationCheckInKey);
      }
    }
  }, []);

  function updateNumber(index: number, value: string) {
    const next = [...numbers] as [string, string, string];
    next[index] = value.replace(/\D/g, "").slice(0, 4);
    setNumbers(next);
  }

  function handleSelectDomain(domainId: string) {
    setDomainPrimary(domainId);
    const preset = domainPresets.find((d) => d.id === domainId);
    if (preset && !rawQuestion.trim()) {
      setRawQuestion(preset.defaultQ);
    }
  }

  async function getDivinationAccessToken() {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return "";
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token || "";
  }

  async function handleGenerateReading() {
    if (isGenerating) return;

    if (numbers.some((value) => !value.trim())) {
      setError("请先输入 3 个数字。");
      return;
    }

    if (points < divinationCost) {
      setError(`点数不足，九运决策分析需要 ${divinationCost} 点。`);
      return;
    }

    setIsGenerating(true);
    setError("");

    try {
      const selectedDate = createDivinationDate(divinationDate, divinationTime);
      const baseReading = createDivinationReading(numbers, selectedDate);
      if (rawQuestion.trim()) {
        baseReading.userQuestion = rawQuestion.trim();
        if (baseReading.executiveBrief) {
          baseReading.executiveBrief.theme = `${domainPrimary}决策`;
          baseReading.executiveBrief.rootQuestion = rawQuestion.trim();
        }
      }

      const accessToken = await getDivinationAccessToken();

      let aiReading: Partial<DivinationReading> | undefined;

      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 12000);

        const response = await fetch("/api/divination", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {})
          },
          signal: controller.signal,
          body: JSON.stringify({
            userQuestion: rawQuestion.trim() || undefined,
            domainPrimary,
            domainSecondary,
            numbers,
            selectedDate: selectedDate.toISOString(),
            reading: baseReading
          })
        });

        clearTimeout(timeoutId);

        if (response.ok) {
          const data = (await response.json().catch(() => ({}))) as {
            reading?: Partial<DivinationReading>;
          };
          if (data?.reading) {
            aiReading = data.reading;
          }
        }
      } catch (networkErr) {
        console.warn("AI 决策引擎请求超时或网络延迟，已自动切换为内置东方智慧决策模型:", networkErr);
      }

      const reading: DivinationReading = {
        ...baseReading,
        ...(aiReading || {}),
        id: baseReading.id,
        numbers: baseReading.numbers,
        hourBranch: baseReading.hourBranch,
        createdAt: baseReading.createdAt,
        userQuestion: rawQuestion.trim() || baseReading.userQuestion,
        originalHexagram: baseReading.originalHexagram,
        mutualHexagram: baseReading.mutualHexagram,
        changingHexagram: baseReading.changingHexagram,
        bodyTrigram: baseReading.bodyTrigram,
        useTrigram: baseReading.useTrigram,
        movingLine: baseReading.movingLine,
        passElement: aiReading?.passElement || baseReading.passElement,
        energyBoard: aiReading?.energyBoard?.length ? aiReading.energyBoard : baseReading.energyBoard,
        relationClues: aiReading?.relationClues?.length ? aiReading.relationClues : baseReading.relationClues,
        clues: aiReading?.clues?.length ? aiReading.clues : baseReading.clues,
        actionPlan: aiReading?.actionPlan || baseReading.actionPlan,
        score: typeof aiReading?.score === "number" ? aiReading.score : baseReading.score,
        executiveBrief: aiReading?.executiveBrief || baseReading.executiveBrief,
        decisionIntake: aiReading?.decisionIntake || baseReading.decisionIntake,
        evidenceEngine: aiReading?.evidenceEngine || baseReading.evidenceEngine,
        decisionMatrix: aiReading?.decisionMatrix?.length ? aiReading.decisionMatrix : baseReading.decisionMatrix,
        actionBoard: aiReading?.actionBoard || baseReading.actionBoard,
        fiveInterventions: aiReading?.fiveInterventions || baseReading.fiveInterventions,
        devilsAdvocate: aiReading?.devilsAdvocate || baseReading.devilsAdvocate,
        triggers: aiReading?.triggers || baseReading.triggers,
        timeline: aiReading?.timeline || baseReading.timeline
      };

      const confirmed = await requestConfirm({
        cost: divinationCost,
        action: "九运策局 · 人生与商业决策分析",
        points
      });
      if (!confirmed || !onSpendPoints(divinationCost, "jiuyun_divination", "AI 东方人生与商业决策分析")) {
        setError("已取消起卦分析，未扣点。");
        return;
      }

      const nextReadings = [reading, ...readings].slice(0, 8);
      setReadings(nextReadings);
      setSelectedReading(reading);
      setActiveTab(0);
      setMobileView("result");
      setError("");
      window.scrollTo({ top: 0, behavior: "smooth" });
      window.localStorage.setItem(divinationStorageKey, JSON.stringify(nextReadings));
    } catch {
      setError("AI 决策演测生成异常，请重试。");
    } finally {
      setIsGenerating(false);
    }
  }

  function handleCheckIn() {
    if (!selectedReading || !note.trim()) {
      setError("请先选择决策记录，并写下今日复盘或行动感应。");
      return;
    }

    const reward = 18;
    const checkIn: DivinationCheckIn = {
      id: `checkin-${Date.now()}`,
      readingTitle: selectedReading.originalHexagram,
      createdAt: new Intl.DateTimeFormat("zh-MY", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
      }).format(new Date()),
      note: note.trim(),
      reward,
      status: "已通过"
    };
    const nextCheckIns = [checkIn, ...checkIns].slice(0, 8);
    setCheckIns(nextCheckIns);
    setNote("");
    setError("");
    onEarnPoints(reward, "divination_checkin_reward", "九运决策每日复盘打卡奖励");
    window.localStorage.setItem(divinationCheckInKey, JSON.stringify(nextCheckIns));
  }

  function randomizeNumbers() {
    const n1 = String(Math.floor(Math.random() * 90) + 10);
    const n2 = String(Math.floor(Math.random() * 90) + 10);
    const n3 = String(Math.floor(Math.random() * 90) + 10);
    setNumbers([n1, n2, n3]);
  }

  return (
    <div className="space-y-4">
      {/* Mobile-only Segmented Control: Instant 1-tap switching without long scrolling */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#0D1012]/90 p-1.5 xl:hidden">
        <button
          type="button"
          onClick={() => setMobileView("input")}
          className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-bold transition ${
            mobileView === "input"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70"
          }`}
        >
          ⚡ 起卦
        </button>
        <button
          type="button"
          onClick={() => setMobileView("result")}
          className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-bold transition ${
            mobileView === "result"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70"
          }`}
        >
          📊 策局结果
        </button>
        <button
          type="button"
          onClick={() => setMobileView("history")}
          className={`min-h-[40px] rounded-xl px-2 py-2 text-xs font-bold transition ${
            mobileView === "history"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607]"
              : "text-white/70"
          }`}
        >
          🕒 记录 ({readings.length})
        </button>
      </div>

      <section className="grid gap-6 xl:grid-cols-[0.8fr_1.2fr]">
        {/* LEFT COLUMN: Problem Intake & Control Console */}
        <div className={mobileView === "result" ? "hidden xl:grid xl:gap-5" : "grid gap-5"}>
          <div className={`rounded-2xl border border-white/10 bg-[#0D1012]/90 p-4 shadow-sm sm:p-5 ${mobileView === "input" ? "block" : "hidden xl:block"}`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#C79A54]">AI Decision Engine</p>
                <h2 className="mt-0.5 text-xl font-bold text-white sm:text-2xl">九运策局</h2>
              </div>
              <StatusPill>{divinationCost} 点 / 次</StatusPill>
            </div>

            {/* Natural Language Question Input */}
            <div className="mt-3.5">
              <label className="block">
                <span className="text-xs font-bold text-white/85">1. 想解决什么事？</span>
                <textarea
                  value={rawQuestion}
                  onChange={(e) => setRawQuestion(e.target.value)}
                  rows={2}
                  className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#080A0C] px-3.5 py-2.5 text-sm font-medium text-white outline-none focus:border-[#C79A54] placeholder:text-white/40"
                  placeholder="例如：这个月适合签合作吗？"
                />
              </label>
            </div>

          {/* 9 Domain Presets */}
          <div className="mt-4">
            <span className="text-xs font-bold text-white">2. 选择决策领域 (Domain Model)</span>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-3">
              {domainPresets.map((preset) => {
                const isActive = domainPrimary === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectDomain(preset.id)}
                    className={`flex flex-col items-start justify-between rounded-lg border p-2.5 text-left transition ${
                      isActive
                        ? "border-[#C79A54] bg-[#C79A54]/15 text-[#FFF0D0] shadow-[0_0_16px_rgba(199,154,84,0.2)]"
                        : "border-white/10 bg-[#0D1012]/90 text-white/80 hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-base">{preset.icon}</span>
                      <span className="text-xs font-bold">{preset.label}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Divination Numbers & Date/Time */}
          <div className="mt-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white/85">3. 三数起卦</span>
              <button
                type="button"
                onClick={randomizeNumbers}
                className="rounded-full border border-[#C79A54]/40 bg-[#C79A54]/15 px-3 py-1 text-[11px] font-bold text-[#E8D4A8] transition active:scale-95"
              >
                🎲 随机灵感
              </button>
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {numbers.map((value, index) => (
                <label key={index} className="block">
                  <input
                    value={value}
                    onChange={(event) => updateNumber(index, event.target.value)}
                    className="h-12 w-full rounded-xl border border-white/15 bg-[#13171A] text-center text-xl font-bold text-[#E8D4A8] outline-none focus:border-[#C79A54]"
                    inputMode="numeric"
                    aria-label={`数字 ${index + 1}`}
                    placeholder={`${index + 1}`}
                  />
                </label>
              ))}
            </div>
          </div>

          <details className="mt-3 rounded-xl border border-white/10 bg-[#13171A]/60 px-3 py-2">
            <summary className="cursor-pointer text-xs font-semibold text-white/65">
              可选：指定起卦时间（默认当前）
            </summary>
            <div className="mt-2.5 grid gap-2.5 sm:grid-cols-2">
              <label className="block">
                <span className="text-[11px] font-semibold text-white/60">起卦日期</span>
                <input
                  type="date"
                  value={divinationDate}
                  onChange={(event) => setDivinationDate(event.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-white/15 bg-[#080A0C] px-3 text-xs font-semibold text-white outline-none focus:border-[#C79A54]"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-semibold text-white/60">起卦时间</span>
                <input
                  type="time"
                  value={divinationTime}
                  onChange={(event) => setDivinationTime(event.target.value)}
                  className="mt-1 h-10 w-full rounded-lg border border-white/15 bg-[#080A0C] px-3 text-xs font-semibold text-white outline-none focus:border-[#C79A54]"
                />
              </label>
            </div>
          </details>

          {/* Action Trigger Button */}
          <div className="mt-4 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={handleGenerateReading}
              disabled={isGenerating}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8D4A8] via-[#C79A54] to-[#997233] px-5 py-3 text-sm font-bold text-[#050607] shadow-[0_6px_20px_rgba(199,154,84,0.3)] transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Flame className="size-4" />
              <span>{isGenerating ? "AI 决策引擎计算中..." : `立即解局 · ${divinationCost} 点`}</span>
            </button>
          </div>

          {error ? <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/15 p-3 text-xs font-bold text-rose-200">{error}</p> : null}
        </div>

        {/* History Readings Archive */}
        <div className={`rounded-2xl border border-white/10 bg-[#13171A] p-4 shadow-xs ${mobileView === "history" ? "block" : "hidden xl:block"}`}>
          <div className="flex items-center gap-2">
            <Archive className="size-4 text-[#E8D4A8]" />
            <h3 className="font-bold text-white text-sm">历史决策推演档案</h3>
          </div>
          <div className="mt-3 grid gap-2">
            {readings.length ? (
              readings.map((reading) => (
                <button
                  key={reading.id}
                  type="button"
                  onClick={() => {
                    setSelectedReading(reading);
                    if (reading.userQuestion) setRawQuestion(reading.userQuestion);
                    setMobileView("result");
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`rounded-lg border p-3 text-left transition ${
                    selectedReading?.id === reading.id ? "border-[#C79A54] bg-[#0D1012]/90 shadow-xs" : "border-white/10 bg-[#13171A]/85 hover:bg-[#0D1012]/90"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold text-white text-sm">{reading.originalHexagram}</span>
                    <span className="rounded bg-[#C79A54]/15 px-2 py-0.5 text-xs font-bold text-[#E8D4A8]">{reading.score} 分</span>
                  </div>
                  {reading.userQuestion ? (
                    <p className="mt-1 line-clamp-1 text-xs font-semibold text-white/75">“{reading.userQuestion}”</p>
                  ) : null}
                  <p className="mt-1 text-[11px] font-semibold text-white/60">
                    {reading.createdAt} · {reading.hourBranch}时 · 动爻 {reading.movingLine}
                  </p>
                </button>
              ))
            ) : (
              <EmptyStateCard
                icon={Flame}
                title="暂无决策记录"
                desc="在上方选择领域并描述问题，输入 3 个数字即可开始全景决策分析。"
                action="快速填入测试数字"
                onAction={() => {
                  setNumbers(["3", "8", "9"]);
                  setError("");
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: 6-Screen Decision Dashboard */}
      <div className={`rounded-2xl border border-white/10 bg-[#0D1012]/90 p-4 shadow-sm sm:p-5 ${mobileView === "result" ? "block" : "hidden xl:block"}`}>
        {selectedReading ? (
          <div>
            {/* Dashboard Header Bar */}
            <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#E8D4A8]">6-Screen Panoramic Dashboard</p>
                <h3 className="mt-1 text-2xl font-bold text-white">东方全景决策看板</h3>
                <p className="mt-1 text-xs font-semibold text-white/75">
                  卦象：<span className="font-bold text-white">{selectedReading.originalHexagram}</span> · 数字 {selectedReading.numbers.join(" / ")} · {selectedReading.hourBranch}时 · 动爻 {selectedReading.movingLine}
                </p>
              </div>
              <div className="rounded-xl bg-[#063F4A] px-4 py-2.5 text-right text-white shadow-xs">
                <p className="text-[11px] font-bold text-white/70">决策指数</p>
                <p className="text-2xl font-bold text-[#E8D4A8]">{selectedReading.score} <span className="text-xs font-normal text-white/80">/ 100</span></p>
              </div>
            </div>

            {/* Navigation Tabs Header */}
            <div className="-mx-4 mt-4 flex gap-1.5 overflow-x-auto border-b border-white/10 px-4 pb-2 scrollbar-soft xl:mx-0 xl:flex-wrap xl:px-0">
              {dashboardTabs.map((tab) => {
                const IconComp = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                      isActive
                        ? "bg-[#063F4A] text-white shadow-xs"
                        : "border border-white/10 bg-[#13171A] text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <IconComp className="size-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* SCREEN TAB CONTENTS */}
            <div className="mt-5">
              {/* SCREEN 0: Executive Brief */}
              {activeTab === 0 ? (
                <div className="grid gap-5">
                  {/* Problem Intake Summary Card */}
                  {selectedReading.userQuestion ? (
                    <div className="rounded-xl border border-white/10 bg-[#13171A] p-4 shadow-xs">
                      <p className="text-xs font-bold text-[#E8D4A8]">当前决策提问</p>
                      <p className="mt-1.5 text-sm font-bold text-white">“{selectedReading.userQuestion}”</p>
                    </div>
                  ) : null}

                  {/* Core Brief Highlights */}
                  <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4 shadow-xs">
                      <div className="flex items-center gap-1.5 text-[#E8D4A8]">
                        <Target className="size-4" />
                        <p className="text-xs font-bold">战略方向</p>
                      </div>
                      <p className="mt-2 text-xs font-bold leading-6 text-white">
                        {selectedReading.executiveBrief?.strategicDirection || selectedReading.mindset}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#13171A] p-4 shadow-xs">
                      <div className="flex items-center gap-1.5 text-[#E8D4A8]">
                        <TrendingUp className="size-4" />
                        <p className="text-xs font-bold">最大机会</p>
                      </div>
                      <p className="mt-2 text-xs font-bold leading-6 text-[#E8D4A8]">
                        {selectedReading.executiveBrief?.maxOpportunity || "把握关键合作关系与贵人动向"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-rose-500/10 p-4 shadow-xs">
                      <div className="flex items-center gap-1.5 text-rose-300">
                        <AlertTriangle className="size-4" />
                        <p className="text-xs font-bold">最大风险</p>
                      </div>
                      <p className="mt-2 text-xs font-bold leading-6 text-rose-300">
                        {selectedReading.executiveBrief?.maxRisk || "避免凭感觉过度承诺或遗漏契约条款"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#13171A] p-4 shadow-xs">
                      <div className="flex items-center gap-1.5 text-[#C79A54]">
                        <HelpCircle className="size-4" />
                        <p className="text-xs font-bold">核心未知数</p>
                      </div>
                      <p className="mt-2 text-xs font-bold leading-6 text-white">
                        {selectedReading.executiveBrief?.keyUnknown || "对方实际履约能力与时间节点"}
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-emerald-500/10 p-4 shadow-xs lg:col-span-2">
                      <div className="flex items-center gap-1.5 text-emerald-300">
                        <Zap className="size-4" />
                        <p className="text-xs font-bold">72 小时第一步行动</p>
                      </div>
                      <p className="mt-2 text-xs font-bold leading-6 text-emerald-300">
                        {selectedReading.executiveBrief?.immediateStep || selectedReading.actionPlan.action}
                      </p>
                    </div>
                  </div>

                  {/* Problem Intake Parsing (问关) */}
                  {selectedReading.decisionIntake ? (
                    <div className="rounded-xl border border-white/10 bg-[#13171A] p-4.5 shadow-xs">
                      <h4 className="text-sm font-bold text-white">事实与主观解构 (Intake Parser)</h4>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-lg bg-[#0D1012]/90 p-3 border border-white/10">
                          <span className="text-[11px] font-bold text-[#E8D4A8]">📌 客观事实 (Facts)</span>
                          <ul className="mt-1.5 list-disc pl-4 text-xs font-semibold text-white/90">
                            {selectedReading.decisionIntake.facts.map((f, i) => (
                              <li key={i}>{f}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg bg-[#0D1012]/90 p-3 border border-white/10">
                          <span className="text-[11px] font-bold text-[#C79A54]">💭 主观推测 (Interpretations)</span>
                          <ul className="mt-1.5 list-disc pl-4 text-xs font-semibold text-white/90">
                            {selectedReading.decisionIntake.interpretations.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg bg-[#0D1012]/90 p-3 border border-white/10">
                          <span className="text-[11px] font-bold text-rose-300">❤️ 情绪状态 (Emotions)</span>
                          <ul className="mt-1.5 list-disc pl-4 text-xs font-semibold text-white/90">
                            {selectedReading.decisionIntake.emotions.map((item, i) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="rounded-lg bg-[#0D1012]/90 p-3 border border-white/10">
                          <span className="text-[11px] font-bold text-emerald-300">🎯 核心目标 (Goal)</span>
                          <p className="mt-1.5 text-xs font-bold text-white/90">{selectedReading.decisionIntake.goal}</p>
                        </div>
                      </div>
                    </div>
                  ) : null}
                </div>
              ) : null}

              {/* SCREEN 1: Metaphysics & Evidence Dual-Track */}
              {activeTab === 1 ? (
                <div className="grid gap-5">
                  {/* Track 1: Metaphysics */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#E8D4A8]">Track 1</span>
                        <h4 className="text-base font-bold text-white">东方术数局势推演</h4>
                      </div>
                      <StatusPill>三数成卦 · 体用生克</StatusPill>
                    </div>

                    <div className="mt-4 grid gap-3 md:grid-cols-3">
                      {[
                        ["本卦 (当下)", selectedReading.originalHexagram, selectedReading.situation],
                        ["互卦 (过程)", selectedReading.mutualHexagram, selectedReading.process],
                        ["变卦 (结果)", selectedReading.changingHexagram, selectedReading.outcome]
                      ].map(([stageLabel, hexName, content]) => (
                        <div key={stageLabel} className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                          <span className="text-xs font-bold text-[#E8D4A8]">{stageLabel}</span>
                          <p className="mt-1 text-base font-bold text-white">{hexName}</p>
                          <p className="mt-2 text-xs font-semibold leading-5 text-white/75">{content}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Track 2: Real Evidence Engine */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#C79A54]">Track 2</span>
                        <h4 className="text-base font-bold text-white">现实证据交叉验证 (Evidence Engine)</h4>
                      </div>
                      <StatusPill>双轨对冲验证</StatusPill>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">🥇 强证据 (Confirmed Facts)</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-white/90">
                          {(selectedReading.evidenceEngine?.strong || ["具有客观书面凭证", "时间与关键数据明确"]).map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                        <span className="text-xs font-bold text-[#C79A54]">🥈 中度证据 (Indicators)</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-white/90">
                          {(selectedReading.evidenceEngine?.medium || ["当前社交与互动迹象", "行业普遍表现"]).map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                        <span className="text-xs font-bold text-white/70">🥉 弱证据 / 假设 (Suppositions)</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-white/90">
                          {(selectedReading.evidenceEngine?.weak || ["个人主观直觉与情绪猜想"]).map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5">
                        <span className="text-xs font-bold text-rose-300">🚨 逻辑矛盾点 (Contradictions)</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-rose-300">
                          {(selectedReading.evidenceEngine?.contradictions || ["凭口头承诺预估收益", "未确认对方履约资金"]).map((item, i) => (
                            <li key={i}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* SCREEN 2: Decision Matrix & Strategies */}
              {activeTab === 2 ? (
                <div className="grid gap-5">
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <h4 className="text-base font-bold text-white">AB 方案比对决策矩阵 (Decision Matrix)</h4>
                    <p className="mt-1 text-xs font-semibold text-white/75">对比不同行动路径的期望收益、试错成本与卦象匹配度。</p>

                    <div className="mt-4 overflow-x-auto">
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="border-b border-white/10 bg-[#13171A] text-[#E8D4A8]">
                            <th className="p-3 font-bold">方案 Option</th>
                            <th className="p-3 font-bold">目标匹配</th>
                            <th className="p-3 font-bold">预期收益</th>
                            <th className="p-3 font-bold">潜在风险</th>
                            <th className="p-3 font-bold">投入成本</th>
                            <th className="p-3 font-bold">可逆性</th>
                            <th className="p-3 font-bold">卦象信号</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-semibold text-white/90">
                          {(selectedReading.decisionMatrix || [
                            {
                              option: "方案 A：积极推进",
                              targetFit: "高",
                              return: "直接见效，收益上限高",
                              risk: "需要大量初期资金与时间",
                              cost: "中高",
                              reversibility: "中",
                              hexagramSignal: `本卦${selectedReading.bodyUseRelation || "生合"}`
                            },
                            {
                              option: "方案 B：稳健观望",
                              targetFit: "中",
                              return: "保持现金流，控风险",
                              risk: "可能错失第一波市场节点",
                              cost: "低",
                              reversibility: "高",
                              hexagramSignal: `互卦${selectedReading.mutualHexagram}`
                            }
                          ]).map((row, idx) => (
                            <tr key={idx} className={idx % 2 === 0 ? "bg-[#0D1012]/90" : "bg-[#13171A]"}>
                              <td className="p-3 font-bold text-white">{row.option}</td>
                              <td className="p-3 text-[#E8D4A8]">{row.targetFit}</td>
                              <td className="p-3">{row.return}</td>
                              <td className="p-3 text-rose-300">{row.risk}</td>
                              <td className="p-3">{row.cost}</td>
                              <td className="p-3">{row.reversibility}</td>
                              <td className="p-3 font-bold text-[#C79A54]">{row.hexagramSignal}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Strategic Mindset */}
                  <div className="rounded-xl border border-[#C79A54]/40 bg-[#13171A] p-4.5 shadow-xs">
                    <div className="flex items-center gap-2 text-[#C79A54]">
                      <Sparkles className="size-5" />
                      <h4 className="text-sm font-bold text-white">今日决策心法</h4>
                    </div>
                    <p className="mt-2 text-xs font-bold leading-6 text-white">{selectedReading.mindset}</p>
                  </div>
                </div>
              ) : null}

              {/* SCREEN 3: 5D Strategic Wind-Shui Engine */}
              {activeTab === 3 ? (
                <div className="grid gap-5">
                  <div className="rounded-xl border border-[#063F4A]/20 bg-[#13171A] p-4.5 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#E8D4A8]">Action Wind-Shui Engine</span>
                        <h4 className="text-lg font-bold text-white">5D 战略风水介入闭环</h4>
                        <p className="mt-1 text-xs font-semibold text-white/75">将风水从“单纯摆物”升级为“天时+地利+人和+物用+事为”的综合动作。</p>
                      </div>
                      <StatusPill>需用「{selectedReading.passElement}」通关</StatusPill>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                      <div className="rounded-lg border border-white/10 bg-[#0D1012]/90 p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">⏰ 1. 天时 (Timing)</span>
                        <p className="mt-2 text-xs font-bold text-white">
                          {selectedReading.fiveInterventions?.timing || selectedReading.actionPlan.timing}
                        </p>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#0D1012]/90 p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">📍 2. 地利 (Place/Space)</span>
                        <p className="mt-2 text-xs font-bold text-white">
                          {selectedReading.fiveInterventions?.place || selectedReading.actionPlan.direction}
                        </p>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#0D1012]/90 p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">🤝 3. 人和 (People)</span>
                        <p className="mt-2 text-xs font-bold text-white">
                          {selectedReading.fiveInterventions?.people || "求教专业合规人士或关键贵人"}
                        </p>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#0D1012]/90 p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">🔮 4. 物用 (Objects/Tools)</span>
                        <p className="mt-2 text-xs font-bold text-white">
                          {selectedReading.fiveInterventions?.objects || selectedReading.actionPlan.object}
                        </p>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#0D1012]/90 p-3.5 sm:col-span-2 lg:col-span-2">
                        <span className="text-xs font-bold text-[#E8D4A8]">⚡ 5. 事为 (Management Action)</span>
                        <p className="mt-2 text-xs font-bold text-white">
                          {selectedReading.fiveInterventions?.action || selectedReading.actionPlan.action}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Commerce Product Recommendation */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="text-sm font-bold text-white">推荐通关物理介入介质 ({selectedReading.passElement}元素)</h4>
                      <button
                        type="button"
                        onClick={() => onOpenModule("wallet")}
                        className="text-xs font-bold text-[#E8D4A8] hover:underline"
                      >
                        去商城查看全部 →
                      </button>
                    </div>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {activeProducts.map((p) => (
                        <div key={p.title} className="rounded-lg border border-white/10 bg-[#13171A] p-3">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white">{p.title}</span>
                            <span className="text-xs font-bold text-[#E8D4A8]">{p.price}</span>
                          </div>
                          <p className="mt-1 text-[11px] font-semibold text-white/60">{p.desc}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : null}

              {/* SCREEN 4: Action Board & Trigger System */}
              {activeTab === 4 ? (
                <div className="grid gap-5">
                  {/* Action Board */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <h4 className="text-base font-bold text-white">Action Board (行动分类)</h4>

                    <div className="mt-4 grid gap-3 sm:grid-cols-3">
                      <div className="rounded-lg border border-white/10 bg-emerald-500/10 p-3.5">
                        <span className="text-xs font-bold text-emerald-300">⚡ 72 小时内必做</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-emerald-300">
                          {(selectedReading.actionBoard?.immediate72h || ["核对合同关键条款", "与核心当事人面对面确认"]).map((act, i) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">👁️ 7-14 天观察清单</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-[#E8D4A8]">
                          {(selectedReading.actionBoard?.observe7_14d || ["观察对方实际打款速度", "跟踪市场反馈数据"]).map((act, i) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5">
                        <span className="text-xs font-bold text-rose-300">🛑 绝对禁止 (Stop Doing)</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-rose-300">
                          {(selectedReading.actionBoard?.stopDoing || ["停止不必要的口头承诺", "避免凭情绪追加追加预算"]).map((act, i) => (
                            <li key={i}>{act}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* 4-Color Trigger System */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <h4 className="text-base font-bold text-white">四色信号灯触发机制 (Trigger Engine)</h4>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-3.5">
                        <div className="flex items-center gap-1.5 text-[#047857]">
                          <CheckCircle2 className="size-4" />
                          <span className="text-xs font-bold">🟢 绿灯信号 (全面推进)</span>
                        </div>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-[#047857]">
                          {(selectedReading.triggers?.green || ["首期资金或履约定金到位", "双方签署正式法务合同"]).map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5">
                        <div className="flex items-center gap-1.5 text-[#B45309]">
                          <AlertCircle className="size-4" />
                          <span className="text-xs font-bold">🟡 黄灯信号 (减速观察)</span>
                        </div>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-[#B45309]">
                          {(selectedReading.triggers?.yellow || ["对方拖延回复超过 48 小时", "提出额外补充条件"]).map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-orange-500/30 bg-orange-500/10 p-3.5">
                        <div className="flex items-center gap-1.5 text-[#C2410C]">
                          <AlertTriangle className="size-4" />
                          <span className="text-xs font-bold">🟠 橙灯信号 (启动 Plan B)</span>
                        </div>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-[#C2410C]">
                          {(selectedReading.triggers?.orange || ["关键团队成员出现异动", "外部法规政策产生调整"]).map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-rose-500/35 bg-rose-500/10 p-3.5">
                        <div className="flex items-center gap-1.5 text-[#B91C1C]">
                          <Ban className="size-4" />
                          <span className="text-xs font-bold">🔴 红灯信号 (坚决止损)</span>
                        </div>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-[#B91C1C]">
                          {(selectedReading.triggers?.red || ["出现实质违约或账目严重不符", "核心止损底线被突破"]).map((t, i) => (
                            <li key={i}>{t}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* SCREEN 5: Devil's Advocate & Review */}
              {activeTab === 5 ? (
                <div className="grid gap-5">
                  {/* Devil's Advocate */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <div className="flex items-center gap-2 text-rose-300">
                      <ShieldAlert className="size-5" />
                      <h4 className="text-base font-bold text-white">魔鬼代言人 (Devil's Advocate Engine)</h4>
                    </div>

                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-3.5 sm:col-span-2">
                        <span className="text-xs font-bold text-rose-300">🥊 最强反方论点 (Strongest Counterargument)</span>
                        <p className="mt-1.5 text-xs font-bold text-rose-300">
                          {selectedReading.devilsAdvocate?.strongestCounterargument || "如果市场大环境出现不可抗力调整，现有盈利预期将大幅打折。"}
                        </p>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                        <span className="text-xs font-bold text-[#E8D4A8]">🧠 需警惕的认知偏误</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-white/90">
                          {(selectedReading.devilsAdvocate?.possibleBiases || ["沉没成本偏误", "过度乐观假设"]).map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#13171A] p-3.5">
                        <span className="text-xs font-bold text-[#C79A54]">🧩 缺失的关键证据</span>
                        <ul className="mt-2 list-disc pl-4 text-xs font-semibold text-white/90">
                          {(selectedReading.devilsAdvocate?.missingEvidence || ["对方近 6 个月真实现金流", "第三方评估报告"]).map((e, i) => (
                            <li key={i}>{e}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  {/* Daily Check-in & Review */}
                  <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-4.5 shadow-xs">
                    <h4 className="text-sm font-bold text-white">每日开运与决策打卡复盘</h4>
                    <textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      className="mt-3 min-h-20 w-full rounded-lg border border-white/15 bg-[#0D1012]/90 px-3.5 py-2.5 text-xs font-semibold text-white outline-none focus:border-[#063F4A] placeholder:text-white/60"
                      placeholder="写下今日行动后的真实感应或进展，例如：今天依照指示核对了账目，确实发现了细节问题。"
                    />
                    <button
                      type="button"
                      onClick={handleCheckIn}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-[#063F4A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#042C34]"
                    >
                      提交复盘并领取积分 (+18 点) <Coins className="size-4" />
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <EmptyStateCard
            icon={Flame}
            title="等待决策提问起卦"
            desc="请在左侧输入您想解决的决策问题，选择领域并提交抽爻，系统将生成全景决策看板。"
          />
        )}
      </div>

      <CeremonialLoader
        isOpen={isGenerating}
        title="AI 决策引擎正在演测九运天机..."
        subtitle="正在解构事实证据、体用卦象与 5D 战略闭环"
        onClose={() => setIsGenerating(false)}
      />
      </section>
    </div>
  );
}

