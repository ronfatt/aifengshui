"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Crown,
  LogOut,
  Network,
  Share2,
  ShoppingBag,
  Trophy,
  UserRound,
  WalletCards
} from "lucide-react";
import { AppShell } from "@/components/shell";
import { FengshuiChat } from "@/components/fengshui-chat";
import { HierarchyTree } from "@/components/hierarchy-tree";
import { emptyMemberProfile, type MemberProfile } from "@/lib/member-profile";
import { profileRowToMemberProfile } from "@/lib/profile-adapter";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { companySponsorCode, generateShortReferralCode, normalizeReferralCode } from "@/lib/referral-code";
import type { MembershipTier, PartnerPackage } from "@/lib/types";
import {
  membershipTiers,
  type DashboardModule,
  type DashboardTab
} from "@/components/dashboard/shared";
import { DashboardTopBar, ProfileCompletionAlert } from "@/components/dashboard/top-bar";
import { DesktopTabBar, MobileBottomNav } from "@/components/dashboard/mobile-bottom-nav";
import { DivinationModule } from "@/components/dashboard/divination-module";
import { TodayFortune } from "@/components/dashboard/today-fortune";
import { SigilModule } from "@/components/dashboard/sigil-module";
import { DestinyProfileModule } from "@/components/dashboard/destiny-profile-module";
import { InviteFriendsModule, PartnerCommandCenter } from "@/components/dashboard/partner-modules";
import { MembershipPlanPanel, WalletAndReports } from "@/components/dashboard/wallet-and-reports";
import { ProductModule } from "@/components/dashboard/product-module";
import { CreditConfirmProvider } from "@/components/dashboard/credit-confirm-sheet";
import type { ReportDemandPreset } from "@/components/dashboard/report-helpers";

type WalletSubView = "wallet" | "products" | "membership" | "profile" | "invite" | "team" | "partner";

export default function DashboardPage() {
  const router = useRouter();
  const moduleContentRef = useRef<HTMLElement | null>(null);
  const [activeModule, setActiveModule] = useState<DashboardModule>("divination");
  const [walletSubView, setWalletSubView] = useState<WalletSubView>("wallet");
  const [currentTier, setCurrentTier] = useState<MembershipTier>("free");
  const [pointBalance, setPointBalance] = useState(0);
  const [memberProfile, setMemberProfile] = useState<MemberProfile>(emptyMemberProfile);
  const [referralCode, setReferralCode] = useState(companySponsorCode);
  const [sponsorCode, setSponsorCode] = useState(companySponsorCode);
  const [referralSource, setReferralSource] = useState("organic_hq");
  const [partnerPackage, setPartnerPackage] = useState<PartnerPackage>("none");
  const [authStatus, setAuthStatus] = useState<"checking" | "authenticated" | "unauthenticated">("checking");
  const [membershipMessage, setMembershipMessage] = useState("");
  const [isStartingPayment, setIsStartingPayment] = useState(false);
  const [reportPreset, setReportPreset] = useState<ReportDemandPreset | null>(null);

  const hasPartnerAccess = partnerPackage !== "none";
  const currentPlan = membershipTiers.find((tier) => tier.id === currentTier) || membershipTiers[0];
  const isAccountHub =
    activeModule === "wallet" ||
    activeModule === "profile" ||
    activeModule === "invite" ||
    activeModule === "team" ||
    activeModule === "partner";

  useEffect(() => {
    let mounted = true;

    async function loadSupabaseProfile() {
      const supabase = createBrowserSupabaseClient();

      if (!supabase) {
        if (mounted) {
          setMemberProfile(emptyMemberProfile);
          setAuthStatus("unauthenticated");
          router.replace("/auth");
        }
        return;
      }

      const {
        data: { user }
      } = await supabase.auth.getUser();

      if (!user) {
        if (mounted) {
          setMemberProfile(emptyMemberProfile);
          setAuthStatus("unauthenticated");
          router.replace("/auth");
        }
        return;
      }

      const { data: profile } = await supabase.from("profiles").select("*").eq("id", user.id).single();
      const metadata = user.user_metadata || {};

      if (mounted) {
        if (profile) {
          setMemberProfile(profileRowToMemberProfile(profile));
          setCurrentTier(profile.membership_tier);
          setPointBalance(profile.credit_balance);
          setPartnerPackage(
            (profile.partner_package as PartnerPackage | undefined) ||
              (metadata.partner_package as PartnerPackage | undefined) ||
              "none"
          );
          setReferralCode(
            normalizeReferralCode(metadata.referral_code as string | undefined) ||
              generateShortReferralCode(user.id)
          );
          setSponsorCode(normalizeReferralCode(metadata.sponsor_code as string | undefined) || companySponsorCode);
          setReferralSource((metadata.referral_source as string | undefined) || "organic_hq");
        } else {
          setMemberProfile({
            ...emptyMemberProfile,
            email: user.email || emptyMemberProfile.email,
            name: user.user_metadata?.full_name || emptyMemberProfile.name
          });
          setReferralCode(normalizeReferralCode(metadata.referral_code as string | undefined) || companySponsorCode);
          setSponsorCode(normalizeReferralCode(metadata.sponsor_code as string | undefined) || companySponsorCode);
          setReferralSource((metadata.referral_source as string | undefined) || "organic_hq");
          setPartnerPackage((metadata.partner_package as PartnerPackage | undefined) || "none");
        }
        setAuthStatus("authenticated");
      }
    }

    loadSupabaseProfile();

    return () => {
      mounted = false;
    };
  }, [router]);

  useEffect(() => {
    if (authStatus !== "authenticated") return;

    const params = new URLSearchParams(window.location.search);
    const paymentStatus = params.get("payment");
    const orderNo = params.get("order");

    if (paymentStatus === "success") {
      setMembershipMessage(`付款成功${orderNo ? `（订单 ${orderNo}）` : ""}，系统已自动处理会员权益与点数。`);
    } else if (paymentStatus === "failed") {
      setMembershipMessage(`付款未完成${orderNo ? `（订单 ${orderNo}）` : ""}，会员等级与点数没有变更。`);
    } else if (paymentStatus === "invalid") {
      setMembershipMessage(`回调验证失败${orderNo ? `（订单 ${orderNo}）` : ""}，请联系后台核对付款记录。`);
    }
  }, [authStatus]);

  function syncCreditDelta(delta: number, source: string, description: string) {
    const supabase = createBrowserSupabaseClient();

    supabase?.auth
      .getSession()
      .then(async ({ data }) => {
        const token = data.session?.access_token;
        if (!token) return;

        const response = await fetch("/api/credits", {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ delta, source, description })
        });
        const payload = (await response.json().catch(() => ({}))) as { creditBalance?: number };

        if (response.ok && typeof payload.creditBalance === "number") {
          setPointBalance(payload.creditBalance);
          return;
        }

        if (delta > 0) {
          setPointBalance((current) => Math.max(0, current - delta));
        }
      })
      .catch(() => {
        if (delta > 0) {
          setPointBalance((current) => Math.max(0, current - delta));
        }
      });
  }

  function spendPoints(amount: number, source = "member_usage", description = "会员端功能消耗") {
    if (pointBalance < amount) {
      return false;
    }

    setPointBalance((current) => current - amount);
    syncCreditDelta(-amount, source, description);
    return true;
  }

  function earnPoints(amount: number, source = "member_reward", description = "会员端奖励点数") {
    setPointBalance((current) => current + amount);
    syncCreditDelta(amount, source, description);
  }

  function openModule(module: DashboardModule) {
    if (module === "partner" && !hasPartnerAccess) {
      setMembershipMessage("创业会员经营中心只开放给已购买创业配套的会员。");
      setActiveModule("wallet");
      setWalletSubView("invite");
      return;
    }

    setActiveModule(module);
    if (module === "wallet" || module === "profile" || module === "invite" || module === "team" || module === "partner") {
      setWalletSubView(module);
    }

    window.setTimeout(() => {
      moduleContentRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 60);
  }

  function handleSelectTab(tab: DashboardTab) {
    if (tab === "wallet") {
      setActiveModule("wallet");
      setWalletSubView("wallet");
    } else {
      setActiveModule(tab);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleChatNextAction(target: "report" | "shop" | "courses") {
    if (target === "report") {
      setReportPreset({
        title: "综合命理报告",
        focus: "business",
        questionCategory: "business",
        specificQuestion: "请综合分析我的人生优势、事业财运、关系模式、风险点、通关方式和长期行动方向。",
        message: "已预设综合命理报告：系统会融合四大命理底层分析，输出完整个人策略。"
      });
      openModule("wallet");
      return;
    }

    openModule("wallet");
  }

  async function requestMembershipUpgrade(tier: MembershipTier) {
    const plan = membershipTiers.find((item) => item.id === tier);
    if (!plan || tier === currentTier) return;

    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setMembershipMessage("无法读取登录状态，请重新登录后再升级会员。");
      return;
    }

    setIsStartingPayment(true);
    setMembershipMessage(`正在为 ${plan.name} 创建 DOKU 付款订单...`);

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        setMembershipMessage("会员登录已过期，请重新登录后再升级会员。");
        return;
      }

      const response = await fetch("/api/payments/doku/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ orderType: "subscription", membershipTier: tier })
      });
      const payload = (await response.json().catch(() => ({}))) as {
        paymentUrl?: string;
        error?: string;
        orderNo?: string;
      };

      if (!response.ok || !payload.paymentUrl) {
        setMembershipMessage(payload.error || "DOKU 付款订单创建失败，请稍后再试。");
        return;
      }

      setMembershipMessage(`订单 ${payload.orderNo || ""} 已创建，正在前往 DOKU 安全付款页。`);
      window.location.href = payload.paymentUrl;
    } finally {
      setIsStartingPayment(false);
    }
  }

  async function handleSignOut() {
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    router.push("/");
    router.refresh();
  }

  if (authStatus !== "authenticated") {
    return (
      <AppShell>
        <main className="premium-dashboard-bg min-h-screen px-4 py-16">
          <div className="premium-card mx-auto max-w-md p-6 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#C79A54]">Member Access</p>
            <h1 className="mt-3 text-xl font-bold text-[#0F172A]">正在确认会员登录状态</h1>
            <p className="mt-2 text-sm text-[#334155]">如果尚未登录，系统会自动带你回到登录页面。</p>
          </div>
        </main>
      </AppShell>
    );
  }

  const accountSubTabs: { id: WalletSubView; label: string; icon: typeof WalletCards }[] = [
    { id: "wallet", label: "钱包与报告", icon: WalletCards },
    { id: "products", label: "开运好物", icon: ShoppingBag },
    { id: "membership", label: "会员方案", icon: Crown },
    { id: "profile", label: "个人命盘", icon: UserRound },
    { id: "invite", label: "邀请好友", icon: Share2 },
    { id: "team", label: "推荐团队", icon: Network },
    ...(hasPartnerAccess ? [{ id: "partner" as const, label: "创业中心", icon: Trophy }] : [])
  ];

  return (
    <AppShell>
      <CreditConfirmProvider>
        <main className="premium-dashboard-bg min-h-screen px-3 pb-24 pt-0 sm:px-5 sm:pb-10 sm:pt-6">
        <div className="mx-auto max-w-6xl">
          {/* 1. 精简顶部状态栏 */}
          <DashboardTopBar
            memberProfile={memberProfile}
            planName={currentPlan.name}
            pointBalance={pointBalance}
            onOpenModule={openModule}
          />

          {/* 2. 资料未完善提醒（仅未填时显示） */}
          <ProfileCompletionAlert
            memberProfile={memberProfile}
            onOpenProfile={() => openModule("profile")}
          />

          {/* 付款/系统提示（仅在有消息时显示） */}
          {membershipMessage ? (
            <div className="mt-3 rounded-xl border border-[#C79A54]/35 bg-[#0D1012]/90 px-3.5 py-2.5 text-xs font-medium text-[#E8D4A8]">
              {membershipMessage}
            </div>
          ) : null}

          {/* 3. 桌面端 5 大核心导航 */}
          <DesktopTabBar activeModule={activeModule} onSelectTab={handleSelectTab} />

          {/* 4. 主内容区 */}
          <section ref={moduleContentRef} className="mt-4 scroll-mt-20">
            {activeModule === "divination" ? (
              <DivinationModule
                points={pointBalance}
                onSpendPoints={spendPoints}
                onEarnPoints={earnPoints}
                onOpenModule={openModule}
              />
            ) : null}

            {activeModule === "ai" ? (
              <FengshuiChat
                tier={currentTier}
                tierName={currentPlan.name}
                aiMode={currentPlan.positioning}
                initialPrompt=""
                profile={memberProfile}
                points={pointBalance}
                onNextAction={handleChatNextAction}
                onSpendPoints={spendPoints}
                onRefundPoints={earnPoints}
              />
            ) : null}

            {activeModule === "fortune" ? (
              <TodayFortune
                currentTier={currentTier}
                memberProfile={memberProfile}
                points={pointBalance}
                onSpendPoints={spendPoints}
              />
            ) : null}

            {activeModule === "sigil" ? (
              <SigilModule points={pointBalance} onSpendPoints={spendPoints} />
            ) : null}

            {isAccountHub ? (
              <div className="space-y-4">
                {/* 手机端横向滑动二级标签栏（我的/钱包中心） */}
                <div className="-mx-3 flex items-center gap-2 overflow-x-auto px-3 pb-1 scrollbar-soft sm:mx-0 sm:flex-wrap sm:px-0">
                  {accountSubTabs.map((sub) => {
                    const Icon = sub.icon;
                    const activeSub = walletSubView === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => {
                          setWalletSubView(sub.id);
                          if (sub.id !== "membership" && sub.id !== "products") {
                            setActiveModule(sub.id);
                          } else {
                            setActiveModule("wallet");
                          }
                        }}
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition active:scale-95 ${
                          activeSub
                            ? "border-[#C79A54] bg-[#C79A54]/20 text-[#FFF0D0]"
                            : "border-white/10 bg-[#0D1012]/80 text-white/70 hover:text-white"
                        }`}
                      >
                        <Icon className={`size-3.5 ${activeSub ? "text-[#C79A54]" : ""}`} />
                        <span>{sub.label}</span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/10 bg-[#0D1012]/80 px-3.5 py-2 text-xs font-semibold text-white/60 transition hover:text-[#E8D4A8] sm:hidden"
                  >
                    <LogOut className="size-3.5 text-[#C79A54]" />
                    <span>登出</span>
                  </button>
                </div>

                {walletSubView === "wallet" ? (
                  <WalletAndReports
                    currentTier={currentTier}
                    memberProfile={memberProfile}
                    points={pointBalance}
                    hasPartnerAccess={hasPartnerAccess}
                    onCreditBalanceChange={setPointBalance}
                    reportPreset={reportPreset}
                  />
                ) : null}

                {walletSubView === "products" ? <ProductModule /> : null}

                {walletSubView === "membership" ? (
                  <MembershipPlanPanel
                    currentTier={currentTier}
                    isStartingPayment={isStartingPayment}
                    onRequestUpgrade={requestMembershipUpgrade}
                  />
                ) : null}

                {walletSubView === "profile" ? (
                  <DestinyProfileModule
                    memberProfile={memberProfile}
                    onProfileUpdated={setMemberProfile}
                  />
                ) : null}

                {walletSubView === "invite" ? (
                  <InviteFriendsModule
                    referralCode={referralCode}
                    sponsorCode={sponsorCode}
                    referralSource={referralSource}
                  />
                ) : null}

                {walletSubView === "team" ? <HierarchyTree /> : null}

                {walletSubView === "partner" && hasPartnerAccess ? (
                  <PartnerCommandCenter
                    referralCode={referralCode}
                    onOpenModule={openModule}
                  />
                ) : null}
              </div>
            ) : null}
          </section>
        </div>
      </main>

      {/* 5. 手机端 WebApp 底部 5-Tab 固定导航 */}
      <MobileBottomNav activeModule={activeModule} onSelectTab={handleSelectTab} />
      </CreditConfirmProvider>
    </AppShell>
  );
}
