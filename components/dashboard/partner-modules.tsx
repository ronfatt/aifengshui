"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ChevronRight, Coins, Download, Network, Share2, Trophy } from "lucide-react";
import { StatusPill } from "@/components/shell";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { EmptyStateCard, type DashboardModule } from "@/components/dashboard/shared";

const partnerMetrics = [
  ["Free 线索", "0", "等待真实推荐"],
  ["创业配套", "0", "RM9,800 / RM16,800 / RM38,000"],
  ["本月新增", "0", "等待真实注册"],
  ["Pool Share", "RM0", "本月总分享金额"]
] as const;

const partnerPackageMix = [
  ["RM9,800 创业启动包", 0, "30% Cash / 70% PV"],
  ["RM16,800 事业合伙人", 0, "50% Cash / 50% PV"],
  ["RM38,000 区域代理商", 0, "70% Cash / 30% PV"]
] as const;

const partnerLeadSegments = [
  ["Free 新人未完成资料", "0 人", "等待真实会员"],
  ["Free 已连续打卡 7 天", "0 人", "等待真实打卡"],
  ["已生成报告未咨询", "0 人", "等待真实报告"],
  ["RM9,800 已招 5 人以上", "0 人", "等待真实团队"],
  ["RM16,800 活跃合伙人", "0 人", "等待真实团队"],
  ["RM38,000 区域代理", "0 人", "等待真实团队"]
] as const;

const partnerFollowUps = [
  "邀请第一批会员完成注册资料",
  "引导新会员生成第一份报告",
  "整理真实客户问题与后续跟进",
  "确认创业配套购买资格与合规文案"
] as const;


export function InviteFriendsModule({
  referralCode,
  sponsorCode,
  referralSource
}: {
  referralCode: string;
  sponsorCode: string;
  referralSource: string;
}) {
  const inviteLink = typeof window === "undefined" ? `/auth?ref=${referralCode}` : `${window.location.origin}/auth?ref=${referralCode}`;
  const sourceLabel = referralSource === "member_referral" ? "会员推荐" : "总部自然流量";
  const [posterStatus, setPosterStatus] = useState("");
  const [isGeneratingPoster, setIsGeneratingPoster] = useState(false);

  function copyInviteLink() {
    navigator.clipboard?.writeText(inviteLink);
  }

  function shareWhatsApp() {
    const text = encodeURIComponent(`我在使用 AI Feng Shui Master，你可以用我的推荐链接注册，完成资料后双方各得 30 PV 产品积分：${inviteLink}`);
    window.open(`https://wa.me/?text=${text}`, "_blank");
  }

  function downloadReferralPoster() {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
      <rect width="1080" height="1350" fill="#F5FAFA"/>
      <rect x="70" y="70" width="940" height="1210" rx="46" fill="#063F4A"/>
      <circle cx="860" cy="230" r="150" fill="#1495A0" opacity="0.18"/>
      <circle cx="190" cy="1120" r="190" fill="#C79A54" opacity="0.16"/>
      <text x="120" y="170" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#C79A54" letter-spacing="8">AI FENG SHUI MASTER</text>
      <text x="120" y="300" font-family="Arial, sans-serif" font-size="74" font-weight="800" fill="#FFFFFF">邀请你免费测算</text>
      <text x="120" y="385" font-family="Arial, sans-serif" font-size="42" font-weight="700" fill="#E8D4A8">注册完成资料，双方各得 30 PV</text>
      <rect x="120" y="475" width="840" height="250" rx="32" fill="#FFFFFF" opacity="0.96"/>
      <text x="170" y="565" font-family="Arial, sans-serif" font-size="30" fill="#6C8790">专属推荐码</text>
      <text x="170" y="650" font-family="Arial, sans-serif" font-size="66" font-weight="800" fill="#063F4A" letter-spacing="6">${referralCode}</text>
      <rect x="120" y="780" width="840" height="240" rx="32" fill="#FFFFFF" opacity="0.1" stroke="#C79A54" stroke-width="3"/>
      <text x="170" y="860" font-family="Arial, sans-serif" font-size="36" font-weight="700" fill="#FFFFFF">扫码 / 输入链接注册</text>
      <text x="170" y="935" font-family="Arial, sans-serif" font-size="30" fill="#E8D4A8">${inviteLink}</text>
      <text x="120" y="1155" font-family="Arial, sans-serif" font-size="34" font-weight="700" fill="#FFFFFF">AI 给你速度，大师给你深度</text>
      <text x="120" y="1215" font-family="Arial, sans-serif" font-size="26" fill="#DDEFF2">命理分析仅供参考，行动决定结果。</text>
    </svg>`;
    const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `referral-poster-${referralCode}.svg`;
    link.click();
    URL.revokeObjectURL(url);
  }

  async function generateAiReferralPoster() {
    setIsGeneratingPoster(true);
    setPosterStatus("AI 正在生成推荐海报...");

    try {
      const supabase = createBrowserSupabaseClient();
      const {
        data: { session }
      } = supabase ? await supabase.auth.getSession() : { data: { session: null } };

      if (!session?.access_token) {
        setPosterStatus("请先登录会员账号，再生成 AI 推荐海报。");
        return;
      }

      const response = await fetch("/api/referrals/poster", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`
        }
      });
      const data = (await response.json()) as {
        error?: string;
        posterSvg?: string;
        fileName?: string;
        mode?: "ai" | "fallback";
        message?: string;
      };

      if (!response.ok || !data.posterSvg) {
        setPosterStatus(data.error || "AI 推荐海报生成失败，请稍后再试。");
        return;
      }

      const blob = new Blob([data.posterSvg], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = data.fileName || `ai-referral-poster-${referralCode}.svg`;
      link.click();
      URL.revokeObjectURL(url);
      setPosterStatus(data.message || (data.mode === "ai" ? "AI 推荐海报已生成。" : "已生成标准推荐海报。"));
    } catch (error) {
      setPosterStatus(error instanceof Error ? error.message : "AI 推荐海报生成失败，请稍后再试。");
    } finally {
      setIsGeneratingPoster(false);
    }
  }

  return (
    <section className="grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
      <div className="rounded border border-black/10 bg-[#063F4A] p-6 text-white shadow-soft">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Referral Center</p>
        <h2 className="mt-3 text-3xl font-semibold text-[#0F172A] font-bold">邀请好友注册</h2>
        <p className="mt-3 text-sm leading-7 text-white/68">
          分享你的专属推荐链接，好友完成注册后，你和好友各获得 30 PV 产品积分。推荐关系用于后续团队、奖励和订单归属。
        </p>
        <div className="mt-6 rounded border border-white/10 bg-white/8 p-4">
          <p className="text-xs text-white/70 font-medium">我的推荐码</p>
          <p className="mt-2 text-3xl font-semibold tracking-[0.12em] text-[#C79A54] text-[#0F172A] font-bold">{referralCode}</p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={copyInviteLink} className="rounded bg-[#C79A54] px-4 py-3 font-semibold text-[#063F4A]">
            复制推荐链接
          </button>
          <button type="button" onClick={shareWhatsApp} className="rounded border border-white/15 px-4 py-3 font-semibold text-white">
            WhatsApp 分享
          </button>
          <button type="button" onClick={generateAiReferralPoster} disabled={isGeneratingPoster} className="rounded border border-[#C79A54]/70 px-4 py-3 font-semibold text-[#E8D4A8] disabled:cursor-not-allowed disabled:opacity-60">
            {isGeneratingPoster ? "生成中..." : "生成 AI 海报"}
          </button>
          <button type="button" onClick={downloadReferralPoster} className="rounded border border-white/15 px-4 py-3 font-semibold text-white">
            标准海报
          </button>
        </div>
        {posterStatus ? <p className="mt-3 rounded bg-white/8 px-3 py-2 text-xs leading-5 text-white/62">{posterStatus}</p> : null}
      </div>

      <div className="rounded border border-black/10 bg-white p-6 shadow-sm">
        <h3 className="text-2xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">推荐归属</h3>
        <div className="mt-5 grid gap-3">
          {[
            ["推荐链接", inviteLink],
            ["我的上级", sponsorCode || "HQ001"],
            ["注册来源", sourceLabel],
            ["默认规则", "没有推荐码的新用户自动归属 HQ001"]
          ].map(([label, value]) => (
            <div key={label} className="rounded border border-black/10 bg-[#F5FAFA] p-4">
              <p className="text-xs text-[#64748B] font-medium">{label}</p>
              <p className="mt-2 break-all font-semibold text-[#063F4A] text-[#0F172A] font-bold">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 rounded border border-[#C79A54]/30 bg-[#C79A54]/10 p-4 text-sm leading-6 text-[#1E293B] font-semibold">
          推荐关系注册后锁定，若用户没有推荐码，系统会归属总部账号 HQ001，避免随机分配造成奖励争议。
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            ["PV Wallet", "所有会员", "推荐、活动与注册奖励进入 PV，可兑换产品，不可提现。"],
            ["Cash Wallet", "代理配套", "只有 RM9,800 / RM16,800 / RM38,000 代理配套才有现金佣金与提现审核。"],
            ["Pool Share Wallet", "代理配套", "只给代理配套会员，按公司合资格业绩 5% 月结分池。"]
          ].map(([name, access, desc]) => (
            <div key={name} className="rounded border border-black/10 bg-[#F5FAFA] p-4">
              <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{name}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#C79A54]">{access}</p>
              <p className="mt-2 text-xs leading-5 text-[#334155] font-medium">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function PartnerCommandCenter({
  referralCode,
  onOpenModule
}: {
  referralCode: string;
  onOpenModule: (module: DashboardModule) => void;
}) {
  const totalPartnerMembers = partnerPackageMix.reduce((sum, [, count]) => sum + count, 0);

  return (
    <section className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="rounded border border-black/10 bg-[#063F4A] p-6 text-white shadow-soft">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Partner Command</p>
              <h2 className="mt-3 text-3xl font-semibold text-[#0F172A] font-bold">创业会员经营中心</h2>
              <p className="mt-3 max-w-2xl text-sm leading-7 text-white/68">
                适合已经开始带团队的创业配套会员，每天看转化、跟进、Pool Share 与团队健康度。
              </p>
            </div>
            <span className="rounded bg-white/10 px-3 py-1 text-sm font-semibold text-[#E8D4A8]">推荐码 {referralCode}</span>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {partnerMetrics.map(([label, value, change]) => (
              <div key={label} className="rounded border border-white/10 bg-white/8 p-4">
                <p className="text-xs text-white/70 font-medium">{label}</p>
                <p className="mt-2 text-2xl font-semibold text-white">{value}</p>
                <p className="mt-2 text-xs text-[#E8D4A8]">{change}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 rounded border border-[#C79A54]/35 bg-[#C79A54]/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-[#E8D4A8]">团队规模概览</p>
                <p className="mt-1 text-sm text-white/60">当前视角：已招收 {totalPartnerMembers} 位创业配套 + 0 位 Free 会员。</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenModule("invite")}
                className="rounded bg-[#C79A54] px-4 py-2.5 text-sm font-semibold text-[#063F4A]"
              >
                继续邀请
              </button>
            </div>
          </div>
        </div>

        <div className="rounded border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Pool Share</p>
              <h3 className="mt-2 text-2xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">业绩共享池总金额</h3>
            </div>
            <StatusPill>合资格</StatusPill>
          </div>
          <div className="mt-5 rounded border border-[#C79A54]/35 bg-[#F5FAFA] p-6">
            <p className="text-sm text-[#334155] font-medium">本月总分享金额</p>
            <p className="mt-3 text-5xl font-semibold tracking-tight text-[#063F4A] text-[#0F172A] font-bold">RM0</p>
            <p className="mt-3 text-sm text-[#334155] font-medium">状态：待月结确认</p>
          </div>
          <p className="mt-4 rounded bg-[#C79A54]/10 p-3 text-xs leading-5 text-[#334155] font-medium">
            此金额为本月 Pool Share 总池，实际分配以公司月结、退款扣回与后台审批为准。
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="rounded border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-2xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">创业配套分布</h3>
            <StatusPill>{totalPartnerMembers} 位</StatusPill>
          </div>
          <div className="mt-5 grid gap-3">
            {partnerPackageMix.map(([name, count, action]) => {
              const percentage = totalPartnerMembers ? Math.round((count / totalPartnerMembers) * 100) : 0;

              return (
                <div key={name} className="rounded border border-black/10 bg-rice p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{name}</p>
                      <p className="mt-1 text-sm text-[#334155] font-medium">{action}</p>
                    </div>
                    <span className="text-2xl font-semibold text-[#C79A54] text-[#0F172A] font-bold">{count}</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-white">
                    <div className="h-2 rounded-full bg-[#1495A0]" style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded border border-black/10 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-2xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">今日跟进任务</h3>
            <button
              type="button"
              onClick={() => onOpenModule("team")}
              className="inline-flex items-center gap-2 rounded bg-[#063F4A] px-4 py-2.5 text-sm font-semibold text-white"
            >
              查看团队树 <ChevronRight className="size-4" />
            </button>
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {partnerFollowUps.map((task, index) => (
              <button key={task} type="button" className="rounded border border-black/10 bg-[#F5FAFA] p-4 text-left transition hover:-translate-y-0.5 hover:border-[#C79A54]/60 hover:shadow-sm">
                <div className="flex items-start gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded bg-[#DDEFF2] text-sm font-semibold text-[#063F4A]">{index + 1}</span>
                  <p className="text-sm font-semibold leading-6 text-ink">{task}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded border border-black/10 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Conversion Board</p>
            <h3 className="mt-2 text-2xl font-semibold text-[#063F4A] text-[#0F172A] font-bold">团队分层与下一步动作</h3>
          </div>
          <StatusPill>优先跟进</StatusPill>
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {partnerLeadSegments.map(([segment, count, action]) => (
            <div key={segment} className="rounded border border-black/10 bg-[#F5FAFA] p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-[#063F4A] text-[#0F172A] font-bold">{segment}</p>
                  <p className="mt-2 text-sm text-[#334155] font-medium">{action}</p>
                </div>
                <span className="rounded bg-white px-2.5 py-1 text-sm font-semibold text-[#063F4A]">{count}</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <button type="button" onClick={() => onOpenModule("invite")} className="rounded bg-[#C79A54] px-4 py-3 font-semibold text-[#063F4A]">
            分享推荐链接
          </button>
          <button type="button" onClick={() => onOpenModule("team")} className="rounded border border-[#063F4A]/20 px-4 py-3 font-semibold text-[#063F4A]">
            查看推荐团队
          </button>
          <button type="button" className="rounded border border-[#C79A54]/40 bg-[#C79A54]/10 px-4 py-3 font-semibold text-[#063F4A]">
            生成跟进名单
          </button>
        </div>
      </div>
    </section>
  );
}

