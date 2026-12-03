"use client";

import { FormEvent, useEffect, useState } from "react";
import { BookOpenCheck, Bot, CheckCircle2, FileText, Loader2, Send, ShieldCheck, ShoppingBag, Sparkles, UserRound } from "lucide-react";
import { emptyMemberProfile, type MemberProfile } from "@/lib/member-profile";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MembershipTier } from "@/lib/types";
import { CeremonialLoader } from "@/components/ceremonial-loader";

type Message = {
  role: "user" | "assistant" | "system";
  content: string;
};

type OpenAIStatus = {
  configured: boolean;
  model: string;
  provider: string;
};

type ChatNextActionTarget = "report" | "shop" | "courses";
type InquiryTopic = "事业" | "财运" | "感情" | "合作" | "开业搬迁" | "健康";

type FengshuiChatProps = {
  tier?: MembershipTier;
  tierName?: string;
  aiMode?: string;
  initialPrompt?: string;
  profile?: MemberProfile;
  points?: number;
  onNextAction?: (target: ChatNextActionTarget) => void;
  onSpendPoints?: (amount: number, source?: string, description?: string) => boolean;
  onRefundPoints?: (amount: number, source?: string, description?: string) => void;
};

const initialMessages: Message[] = [
  {
    role: "assistant",
    content:
      "你好，我是 AI 风水命理师。你可以先选择问题类型，再直接问一个具体问题。系统会先判断问题性质，再拆现状、隐患、趋势、行动时机与化解建议。"
  }
];

const loadingSteps = ["读取命理资料", "拆解问题结构", "整理大师建议"];
const inquiryTopics: InquiryTopic[] = ["事业", "财运", "感情", "合作", "开业搬迁", "健康"];
const quickPrompts = [
  "我最近事业适合变动吗？",
  "今天适合谈合作吗？",
  "最近财运哪里要注意？",
  "感情关系该怎么处理？",
  "我现在适合创业吗？",
  "这个月适合签约收款吗？"
];

const topicFollowUps: Record<InquiryTopic, string[]> = {
  事业: ["那我现在应该先稳定还是主动变动？", "未来 30 天事业上最该避开什么？", "帮我整理成一份事业行动清单。"],
  财运: ["我最近现金流哪里最容易出问题？", "适合主动谈钱、收款或投资吗？", "帮我看一个更适合的守财行动。"],
  感情: ["这段关系现在最需要调整什么？", "我应该主动沟通还是先观察？", "帮我整理一段适合沟通的话。"],
  合作: ["这个合作最需要先谈清楚什么？", "对方是否适合长期合作？", "帮我列出签约前检查清单。"],
  开业搬迁: ["什么时候比较适合启动下一步？", "方位、颜色和布局有什么建议？", "帮我整理开业前 7 天准备清单。"],
  健康: ["我最近应该先调整哪一种生活习惯？", "情绪和睡眠上有什么提醒？", "帮我做一个 7 天稳定作息建议。"]
};

const nextStepActions = [
  {
    title: "生成深度报告",
    desc: "把这次分析保存成完整报告",
    icon: FileText,
    target: "report" as const,
    prompt: "请根据刚才的问题，用紫微十二宫、四化触发、梅花易数体用生克和评分权重，帮我整理成一份完整深度报告的大纲。"
  },
  {
    title: "推荐开运方案",
    desc: "查看适合的产品与布局建议",
    icon: ShoppingBag,
    target: "shop" as const,
    prompt: "请根据我的财帛宫、官禄宫、今日四化状态和梅花易数象意，推荐适合的开运产品、摆放方向和使用场景。"
  },
  {
    title: "学习相关课程",
    desc: "把建议变成可学习的方法",
    icon: BookOpenCheck,
    target: "courses" as const,
    prompt: "我想学习如何用紫微斗数、飞星四化和梅花易数判断类似问题，应该从哪类课程开始？"
  }
];

const mobileFollowUpChips = [
  "再具体一点",
  "给我行动清单",
  "哪里风险最大？",
  "适合什么时候做？"
];

const tierModeCopy: Record<MembershipTier, { title: string; desc: string; budget: string }> = {
  free: {
    title: "基础命理问答",
    desc: "适合快速确认方向，输出简短提醒与行动建议。",
    budget: "基础分析"
  },
  tactical: {
    title: "进阶命理指导",
    desc: "适合每日/每周行动判断，重点拆解问题、时机、风险与执行方法。",
    budget: "紫微趋势 + 梅花即时象意"
  },
  strategic: {
    title: "高阶战略顾问",
    desc: "适合创业、投资、合作和重大决策，会输出更完整的风险分层与行动路线。",
    budget: "双引擎 + 流月流年 + 商业五行策略"
  }
};

const depthModes: Record<MembershipTier, { label: string; detail: string }> = {
  free: {
    label: "快速判断",
    detail: "方向 + 风险 + 3 个行动"
  },
  tactical: {
    label: "深度拆解",
    detail: "现状 + 隐患 + 趋势 + 通关"
  },
  strategic: {
    label: "高阶策略",
    detail: "周期 + 风险分层 + 决策路线"
  }
};

export function FengshuiChat({
  tier = "tactical",
  tierName = "进阶会员版",
  aiMode = "战术行动指南",
  initialPrompt = "",
  profile = emptyMemberProfile,
  points = 0,
  onNextAction,
  onSpendPoints,
  onRefundPoints
}: FengshuiChatProps) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [openAIStatus, setOpenAIStatus] = useState<OpenAIStatus | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<InquiryTopic>("事业");
  const tierCopy = tierModeCopy[tier];
  const depthMode = depthModes[tier];
  const isFree = tier === "free";
  const chatCost = tier === "strategic" ? 8 : tier === "tactical" ? 5 : 1;
  const displayName = profile.name && profile.name !== "未填写" ? profile.name : "会员";
  const displayBirthDate = profile.birthDate && profile.birthDate !== "2000-01-01" ? profile.birthDate : "未填写";
  const displayBirthTime = profile.birthTimeLabel && profile.birthTimeLabel !== "未填写" ? profile.birthTimeLabel : profile.birthTime || "未填写";
  const displayGender = profile.gender && profile.gender !== "未填写" ? profile.gender : "未填写";
  const hasRealAssistantReply = messages.some((message, index) => message.role === "assistant" && index > 0);
  const advisorChecks = tier === "strategic"
    ? ["命盘趋势", "梅花问事", "风险分层", "行动路线"]
    : tier === "tactical"
      ? ["命盘趋势", "梅花问事", "行动建议"]
      : ["今日方向", "基础建议"];

  useEffect(() => {
    if (initialPrompt) {
      setInput(initialPrompt);
    }
  }, [initialPrompt]);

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
    if (!isLoading) {
      setLoadingStep(0);
      return;
    }

    const interval = window.setInterval(() => {
      setLoadingStep((current) => Math.min(current + 1, loadingSteps.length - 1));
    }, 1200);

    return () => window.clearInterval(interval);
  }, [isLoading]);

  useEffect(() => {
    let mounted = true;

    async function loadStatus() {
      try {
        const response = await fetch("/api/fengshui-chat", {
          method: "GET",
          cache: "no-store"
        });
        const data = (await response.json()) as OpenAIStatus;

        if (mounted) {
          setOpenAIStatus(data);
        }
      } catch {
        if (mounted) {
          setOpenAIStatus({
            configured: false,
            model: "未连接",
            provider: "openai"
          });
        }
      }
    }

    loadStatus();

    return () => {
      mounted = false;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();

    if (!message || isLoading) {
      return;
    }

    const accessToken = await getMemberAccessToken();

    if (!accessToken) {
      setMessages((current) => [...current, { role: "system", content: "登录状态已过期，请重新登录后再使用 AI 风水命理师。" }]);
      return;
    }

    if (onSpendPoints && !onSpendPoints(chatCost, "ai_chat", `AI 风水命理师聊天：${message.slice(0, 36)}`)) {
      setMessages((current) => [...current, { role: "system", content: `点数不足，本次 AI 问答需要 ${chatCost} 点。请先充值或邀请好友获得奖励点数。` }]);
      return;
    }

    setMessages((current) => [...current, { role: "user", content: message }]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/fengshui-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          message: `问题类型：${selectedTopic}\n用户问题：${message}`,
          memberLevel: tierName,
          points: Math.max(0, points - chatCost),
          profile
        })
      });

      const raw = await response.text();
      let data: { answer?: string; error?: string } = {};

      try {
        data = raw ? (JSON.parse(raw) as { answer?: string; error?: string }) : {};
      } catch {
        data = {
          error: response.ok
            ? "AI 风水命理师返回格式异常，请稍后再试。"
            : `AI 服务请求失败（${response.status}），请稍后再试。`
        };
      }

      if (!response.ok) {
        throw new Error(data.error || "AI 风水命理师暂时无法回应。");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", content: data.answer || "暂时无法生成回复，请稍后再试。" }
      ]);
    } catch (error) {
      onRefundPoints?.(chatCost, "ai_chat_refund", "AI 风水命理师回应失败自动退点");
      const message = error instanceof Error ? error.message : "AI 风水命理师暂时无法回应。";
      const friendlyMessage =
        message === "Load failed" || message.includes("Failed to fetch")
          ? "连接 AI 服务失败，请检查网络后重试。若持续出现，请管理员检查 Vercel 的 OPENAI_API_KEY、OPENAI_MODEL 与 Functions 日志。"
          : message;
      setMessages((current) => [...current, { role: "system", content: friendlyMessage }]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0D1012]/90 text-white shadow-[0_20px_50px_rgba(0,0,0,0.5)] backdrop-blur-xl">
      <div className="border-b border-white/10 bg-gradient-to-br from-[#13171A] via-[#0D1012] to-[#C79A54]/10 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C79A54]">AI Eastern Wisdom</p>
            <h2 className="mt-1 font-serif text-xl font-bold text-white sm:text-2xl">AI 风水命理师</h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className={`rounded-full px-2.5 py-1 font-semibold ${openAIStatus?.configured ? "bg-[#04c9db]/15 text-[#04c9db] border border-[#04c9db]/30" : "bg-[#C79A54]/15 text-[#E8D4A8] border border-[#C79A54]/30"}`}>
              {openAIStatus?.configured ? "AI 在线" : "AI 未连接"}
            </span>
            <span className="rounded-full border border-[#C79A54]/30 bg-[#C79A54]/15 px-2.5 py-1 font-semibold text-[#E8D4A8]">
              {chatCost} 点 / 次
            </span>
          </div>
        </div>
      </div>

      <div className="grid gap-0 lg:grid-cols-[300px_1fr]">
        <aside className="hidden border-r border-white/10 bg-[#0A0C0E] p-4 lg:block">
          <div className="rounded-2xl border border-[#C79A54]/35 bg-[#13171A] p-4">
            <div className="flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-xl bg-[#C79A54]/20 text-[#C79A54]">
                <Bot className="size-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#E8D4A8]">{tierCopy.title}</p>
                <p className="mt-0.5 text-xs text-white/55">{aiMode}</p>
              </div>
            </div>
            <p className="mt-3 text-xs leading-5 text-white/70">{tierCopy.desc}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {advisorChecks.map((item) => (
                <span key={item} className="inline-flex items-center gap-1 rounded-full bg-white/5 px-2.5 py-1 text-[11px] font-medium text-white/80">
                  <CheckCircle2 className="size-3 text-[#C79A54]" />
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-white/10 bg-[#13171A]/70 p-4">
            <div className="flex items-center gap-2">
              <UserRound className="size-4 text-[#C79A54]" />
              <p className="text-sm font-semibold text-white">当前读取资料</p>
            </div>
            <div className="mt-2.5 space-y-1.5 text-xs text-white/65">
              <p>姓名：<span className="font-semibold text-white">{displayName}</span></p>
              <p>生日：<span className="font-semibold text-white">{displayBirthDate}</span></p>
              <p>时辰：<span className="font-semibold text-white">{displayBirthTime}</span></p>
              <p>性别：<span className="font-semibold text-white">{displayGender}</span></p>
            </div>
          </div>

          <div className="mt-3 rounded-2xl border border-white/10 bg-[#13171A]/70 p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-[#04c9db]" />
              <p className="text-sm font-semibold text-white">本次咨询</p>
            </div>
            <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="text-white/50">消耗点数</p>
                <p className="mt-1 font-bold text-[#E8D4A8]">{chatCost} 点</p>
              </div>
              <div className="rounded-xl bg-white/5 p-2.5">
                <p className="text-white/50">当前余额</p>
                <p className="mt-1 font-bold text-[#04c9db]">{points.toLocaleString("en-US")} 点</p>
              </div>
            </div>
            <p className="mt-2.5 text-xs leading-5 text-white/50">{depthMode.label} · {depthMode.detail}</p>
          </div>
        </aside>

        <main className="flex flex-col p-3.5 pb-28 sm:p-5 sm:pb-5">
          {/* Topic chips */}
          <div className="-mx-3.5 flex gap-2 overflow-x-auto px-3.5 pb-2 scrollbar-soft sm:mx-0 sm:flex-wrap sm:px-0">
            {inquiryTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition active:scale-95 ${
                  selectedTopic === topic
                    ? "border-[#C79A54] bg-[#C79A54]/20 text-[#FFF0D0]"
                    : "border-white/10 bg-white/5 text-white/65 hover:border-[#C79A54]/40 hover:text-white"
                }`}
              >
                {topic}
              </button>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="-mx-3.5 mt-2 flex gap-2 overflow-x-auto px-3.5 pb-2 scrollbar-soft sm:mx-0 sm:grid sm:grid-cols-2 sm:px-0 xl:grid-cols-3">
            {quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => setInput(prompt)}
                className="min-w-[200px] shrink-0 rounded-xl border border-white/10 bg-[#13171A] px-3 py-2 text-left text-xs font-medium text-white/80 transition active:scale-[0.98] hover:border-[#C79A54]/45 hover:text-white sm:min-w-0"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message stream */}
          <div className="mt-3 max-h-[52dvh] min-h-[260px] flex-1 space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#080A0C]/90 p-3.5 scrollbar-soft sm:max-h-[480px] sm:p-4">
            {messages.map((message, index) => {
              if (message.role === "system") {
                return (
                  <div key={`${message.role}-${index}`} className="rounded-xl border border-[#C79A54]/35 bg-[#C79A54]/10 p-3.5">
                    <p className="whitespace-pre-wrap text-xs font-medium leading-6 text-[#FFF0D0]">{message.content}</p>
                  </div>
                );
              }

              const isAssistant = message.role === "assistant";

              return (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex ${isAssistant ? "justify-start" : "justify-end"}`}
                >
                  <div
                    className={
                      isAssistant
                        ? "max-w-[92%] rounded-2xl border border-white/10 bg-[#13171A] p-3.5 text-white shadow-sm"
                        : "max-w-[85%] rounded-2xl bg-gradient-to-br from-[#C79A54] to-[#997233] p-3.5 text-[#050607] font-medium"
                    }
                  >
                    <div className="mb-1.5 flex items-center gap-1.5">
                      {isAssistant ? <Bot className="size-3.5 text-[#C79A54]" /> : null}
                      <p className={isAssistant ? "text-[11px] font-semibold text-[#E8D4A8]" : "text-[11px] font-bold text-[#050607]/75"}>
                        {isAssistant ? "AI 风水命理师" : "我"}
                      </p>
                    </div>
                    <p className={isAssistant ? "whitespace-pre-wrap text-sm leading-6 text-white/88" : "whitespace-pre-wrap text-sm leading-6"}>
                      {message.content}
                    </p>
                  </div>
                </div>
              );
            })}
            {isLoading ? (
              <div className="max-w-[90%] rounded-2xl border border-white/10 bg-[#13171A] p-3.5 text-sm">
                <div className="flex items-center gap-2 font-semibold text-[#E8D4A8]">
                  <Loader2 className="size-4 animate-spin text-[#C79A54]" />
                  {loadingSteps[loadingStep]}
                </div>
                <div className="mt-2.5 grid grid-cols-3 gap-1">
                  {loadingSteps.map((step, index) => (
                    <span
                      key={step}
                      className={`h-1 rounded-full ${index <= loadingStep ? "bg-[#C79A54]" : "bg-white/10"}`}
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {hasRealAssistantReply ? (
            <div className="mt-3 rounded-2xl border border-[#C79A54]/25 bg-[#13171A]/90 p-3.5">
              <p className="text-xs font-semibold text-[#E8D4A8]">继续追问 / 生成报告</p>
              <div className="-mx-3.5 mt-2 flex gap-2 overflow-x-auto px-3.5 pb-1 scrollbar-soft sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0">
                {topicFollowUps[selectedTopic].map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => setInput(prompt)}
                    className="min-w-[190px] shrink-0 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-left text-xs font-medium text-white/80 transition hover:border-[#C79A54]/50 hover:text-white sm:min-w-0"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                {nextStepActions.map((action) => {
                  const Icon = action.icon;
                  return (
                    <button
                      key={action.title}
                      type="button"
                      onClick={() => {
                        setInput(action.prompt);
                        onNextAction?.(action.target);
                      }}
                      className="rounded-xl border border-white/10 bg-[#0D1012] p-2.5 text-left transition hover:border-[#C79A54]/50"
                    >
                      <div className="flex items-center gap-1.5">
                        <Icon className="size-3.5 text-[#C79A54]" />
                        <p className="text-xs font-semibold text-white">{action.title}</p>
                      </div>
                      <p className="mt-1 text-[11px] leading-4 text-white/55">{action.desc}</p>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <form
            onSubmit={handleSubmit}
            className="fixed inset-x-3 bottom-[74px] z-40 rounded-2xl border border-[#C79A54]/45 bg-[#0D1012]/95 p-2 shadow-[0_-8px_30px_rgba(0,0,0,0.7)] backdrop-blur-xl sm:static sm:mt-4 sm:bg-[#13171A] sm:p-3 sm:shadow-none"
          >
            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-white/15 bg-[#080A0C] px-3.5 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:border-[#C79A54] focus:ring-2 focus:ring-[#C79A54]/20"
                placeholder={isFree ? "输入问题：今天适合谈合作吗？" : "输入你的问题，例如：我适合换工作吗？"}
              />
              <button
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-r from-[#E8D4A8] via-[#C79A54] to-[#997233] text-[#050607] shadow-[0_4px_16px_rgba(199,154,84,0.3)] transition active:scale-95 disabled:opacity-50"
                type="submit"
                aria-label="发送"
                disabled={isLoading}
              >
                {isLoading ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
              </button>
            </div>
          </form>
        </main>
      </div>
      <CeremonialLoader
        isOpen={isLoading}
        title="AI 风水命理师推演中..."
        subtitle="正在结合您的生辰八字、流年大运与阴阳五行局进行深度解盘"
      />
    </div>
  );
}
