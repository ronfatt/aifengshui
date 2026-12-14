"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Crown,
  Flame,
  Megaphone,
  Play,
  Share2,
  Sparkles,
  X
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { TODAY_FORTUNE } from "@/data/mock/demo-seed";
import { MemberShell } from "@/components/layout/MemberShell";
import {
  CloudSectionTitle,
  PavilionLandscapeOverlay
} from "@/components/shared/OrientalMotifs";
import { QrCodeCanvas } from "@/components/shared/QrCodeCanvas";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact, getMalaysiaDateKey, getMalaysiaGreeting } from "@/utils/format";

const DAILY_BLESSINGS = [
  { title: "上上清吉签", poem: "清风入室万事顺，静水深流自有声。", tip: "今日适合整理桌面与开启新计划" },
  { title: "和气生财签", poem: "春风和煦逢贵人，细水长流福泽深。", tip: "今日宜与团队伙伴温和沟通协作" },
  { title: "自在安宁签", poem: "心定气闲云自散，一盏清茶照初心。", tip: "傍晚点一炷清雅檀香，舒缓节奏" }
];

export default function HomePage() {
  const member = useDemoStore((s) => s.member);
  const lastBlessingDate = useDemoStore((s) => s.lastBlessingDate);
  const claimDailyBlessing = useDemoStore((s) => s.claimDailyBlessing);
  const products = useDemoStore((s) => s.products);
  const courses = useDemoStore((s) => s.courses);
  const enrolledCourses = useDemoStore((s) => s.enrolledCourses);
  const notifications = useDemoStore((s) => s.notifications);
  const addToCart = useDemoStore((s) => s.addToCart);

  const [showMoreActions, setShowMoreActions] = useState(false);
  const [cardModalOpen, setCardModalOpen] = useState(false);
  const [blessingModalOpen, setBlessingModalOpen] = useState(false);
  const [blessingFlipped, setBlessingFlipped] = useState(false);
  const [blessingIdx, setBlessingIdx] = useState(0);

  const todayMYT = getMalaysiaDateKey();
  const blessingClaimedToday = lastBlessingDate === todayMYT;

  const unreadCount = notifications.filter((n) => !n.read).length;
  const greeting = getMalaysiaGreeting();
  const primaryEnrollment = enrolledCourses[0];
  const primaryCourse = courses.find((c) => c.id === primaryEnrollment?.courseId) || courses[0];
  const recommendedProducts = products.slice(0, 6);
  const upcomingCourses = courses.slice(0, 3);

  const memberQrValue =
    typeof window !== "undefined"
      ? `${window.location.origin}/register?ref=${member.referralCode}`
      : `https://fujing.my/register?ref=${member.referralCode}`;

  const primaryActions = [
    { label: "每日签到", href: "/check-in", img: "/assets/icons/checkin-3d.jpg" },
    { label: "姻缘树", href: "/wishing-tree", img: "/assets/icons/wishing-tree-3d.jpg" },
    { label: "预约咨询", href: "/consultation", img: "/assets/icons/consult-3d.jpg" },
    { label: "我的订单", href: "/orders", img: "/assets/icons/orders-3d.jpg" }
  ];

  const secondaryActions = [
    { label: "十二生肖", href: "/zodiac", icon: Sparkles },
    { label: "八字分析", href: "/bazi", icon: Flame },
    { label: "财神祝福", href: "/fortune-god", icon: Award },
    { label: "推广中心", href: "/promotion", icon: Share2 }
  ];

  const handleOpenBlessing = () => {
    setBlessingFlipped(false);
    setBlessingIdx(Math.floor(Math.random() * DAILY_BLESSINGS.length));
    setBlessingModalOpen(true);
  };

  const handleFlipBlessing = () => {
    setBlessingFlipped(true);
    if (!blessingClaimedToday) {
      claimDailyBlessing();
    }
  };

  return (
    <MemberShell>
      {/* Full-bleed Light Cyan Ink Landscape Top Canvas (matching Reference 2) */}
      <section className="relative overflow-hidden pb-5 pt-4 safe-top lg:mx-8 lg:mt-6 lg:rounded-[28px] lg:shadow-hero">
        <img
          src="/assets/landscape/hero-ink-cyan.svg"
          alt="浅青东方水墨山水背景"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-fujing-bg to-transparent lg:hidden" />
        <div className="animate-cloud-drift pointer-events-none absolute left-10 top-12 h-16 w-40 rounded-full bg-white/50 blur-xl" />

        {/* A. Header integrated seamlessly over ink landscape */}
        <header className="relative z-10 flex items-center justify-between px-4 lg:px-6">
          <Link href="/profile" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#7CE4F2] to-brand-dark font-inter text-xs font-bold text-white shadow-card">
              {member.avatarInitials}
            </div>
            <div className="flex items-center gap-2">
              <span className="font-serif text-[17px] font-bold text-fujing-text">
                {greeting}，{member.displayName}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F5D692] to-[#D6AC61] px-2.5 py-0.5 text-[10px] font-bold text-[#5C3A06] shadow-sm">
                <Crown className="h-2.5 w-2.5" />
                {member.membershipTier}
              </span>
            </div>
          </Link>

          <Link
            href="/notifications"
            aria-label="通知中心"
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-white/80 text-fujing-text shadow-sm backdrop-blur-sm transition active:scale-95"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-fujing-danger ring-2 ring-white" />
            )}
          </Link>
        </header>

        {/* B. Hero Banner Content */}
        <div className="relative z-10 mt-3 flex items-center justify-between gap-2 px-5 pt-2 sm:px-7">
          <div className="max-w-[54%] space-y-2">
            <div className="font-serif text-sm font-semibold tracking-widest text-fujing-textSecondary">
              今日运势
            </div>
            <h1 className="font-calligraphy text-[46px] leading-[1.02] tracking-wider text-fujing-text sm:text-5xl">
              {TODAY_FORTUNE.theme}
            </h1>
            <Link
              href="/fortune"
              className="fujing-btn-gradient inline-flex min-h-[36px] items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition active:scale-95"
            >
              查看详情
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <button
            type="button"
            onClick={handleOpenBlessing}
            className="animate-float-gentle group relative shrink-0"
            aria-label="点击财神爷抽取今日福签"
          >
            <div className="h-40 w-40 overflow-hidden rounded-full [mask-image:radial-gradient(circle,black_64%,transparent_98%)] transition group-active:scale-95 sm:h-44 sm:w-44">
              <img
                src="/assets/mascots/fortune-god-3d.jpg"
                alt="3D Q版财神爷"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-fujing-gold/60 bg-fujing-goldLight/95 px-2.5 py-0.5 text-[10px] font-bold text-fujing-warning shadow-sm">
              轻点抽福签
            </span>
          </button>
        </div>
      </section>

      <div className="space-y-5 px-4 pt-1 lg:px-8 lg:pt-6">
        {/* C. Quick Actions — Airy open layout directly on Light Cyan canvas (no heavy white box!) */}
        <section>
          <div className="grid grid-cols-4 gap-2">
            {primaryActions.map((act) => (
              <Link
                key={act.label}
                href={act.href}
                className="flex min-h-[82px] flex-col items-center justify-center gap-1.5 rounded-2xl p-1 transition active:scale-95"
              >
                <div className="h-14 w-14 overflow-hidden rounded-2xl border border-white/90 bg-white shadow-[0_6px_16px_rgba(0,155,178,0.12)]">
                  <img src={act.img} alt={act.label} className="h-full w-full object-cover" />
                </div>
                <span className="text-xs font-semibold text-fujing-text">{act.label}</span>
              </Link>
            ))}
          </div>

          {showMoreActions && (
            <div className="mt-3 grid grid-cols-4 gap-2 rounded-2xl bg-white/75 p-2.5 shadow-card backdrop-blur-sm">
              {secondaryActions.map((act) => {
                const Icon = act.icon;
                return (
                  <Link
                    key={act.label}
                    href={act.href}
                    className="flex min-h-[64px] flex-col items-center justify-center gap-1.5 rounded-xl p-1 transition hover:bg-fujing-surfaceSecondary active:scale-95"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-fujing-btn">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-medium text-fujing-textSecondary">
                      {act.label}
                    </span>
                  </Link>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowMoreActions((v) => !v)}
            className="mt-1 flex w-full items-center justify-center gap-1 py-1 text-[11px] font-medium text-fujing-textMuted hover:text-fujing-btn"
          >
            {showMoreActions ? "收起更多服务" : "展开更多 · 生肖 · 八字 · 财神 · 推广"}
            {showMoreActions ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </section>

        {/* D & E: My Courses + Oriental Pavilion VIP Member Card */}
        <div className="grid gap-4 lg:grid-cols-12">
          {primaryCourse && (
            <section className="space-y-2.5 lg:col-span-6">
              <CloudSectionTitle
                title="我的课程"
                rightSlot={
                  <Link
                    href="/my-courses"
                    className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
                  >
                    全部课程
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                }
              />
              <div className="fujing-card flex items-center gap-3.5 p-3">
                <img
                  src={primaryCourse.cover}
                  alt={primaryCourse.title}
                  className="h-16 w-24 shrink-0 rounded-2xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-[15px] font-bold text-fujing-text">
                    {primaryCourse.title}
                  </h3>
                  <div className="mt-2 flex items-center gap-2.5">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-brand-light">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#58D2E8] to-fujing-btn"
                        style={{ width: `${primaryEnrollment?.progressPct ?? 60}%` }}
                      />
                    </div>
                    <span className="tabular-nums font-inter text-xs font-semibold text-fujing-textSecondary">
                      {primaryEnrollment?.progressPct ?? 60}%
                    </span>
                  </div>
                </div>
                <Link
                  href={`/my-courses/${primaryEnrollment?.id || "enr-1"}/learn`}
                  aria-label="继续学习"
                  className="fujing-btn-gradient flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition active:scale-95"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-white" />
                </Link>
              </div>
            </section>
          )}

          {/* E. Digital Membership Card with Pavilion Line-Art & Live QR */}
          <section className="space-y-2.5 lg:col-span-6">
            <button
              type="button"
              onClick={() => setCardModalOpen(true)}
              className="fujing-primary-gradient group relative flex w-full items-center justify-between overflow-hidden rounded-[22px] border border-white/80 p-5 text-left shadow-hero transition active:scale-[0.99]"
            >
              <PavilionLandscapeOverlay />
              <div className="animate-card-sheen pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/40 to-transparent" />

              <div className="relative z-10 space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-xl font-bold text-fujing-text">
                    易玺会员
                  </span>
                  <span className="rounded-full bg-gradient-to-r from-[#F5D692] to-[#D6AC61] px-2 py-0.5 font-inter text-[10px] font-bold text-[#5C3A06]">
                    {member.membershipTier}
                  </span>
                </div>
                <div className="text-xs font-medium text-fujing-textSecondary">
                  福气值{" "}
                  <strong className="tabular-nums font-inter text-base font-bold text-fujing-text">
                    {member.points.toLocaleString()}
                  </strong>
                </div>
                <div className="font-inter text-[11px] text-fujing-textSecondary">
                  ID {member.memberNo} · 邀请码 {member.referralCode}
                </div>
              </div>

              <div className="relative z-10 shrink-0 rounded-2xl bg-white p-1.5 shadow-card">
                <QrCodeCanvas value={memberQrValue} size={64} className="!p-0 !shadow-none" />
              </div>
            </button>
          </section>
        </div>

        {/* F. Recommended Products */}
        <section className="space-y-2.5">
          <CloudSectionTitle
            title="甄选好物"
            rightSlot={
              <Link
                href="/shop"
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
              >
                前往商城
                <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />

          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {recommendedProducts.map((prod) => (
              <div
                key={prod.id}
                className="fujing-card flex w-36 shrink-0 flex-col justify-between overflow-hidden"
              >
                <Link href={`/shop/product/${prod.slug}`}>
                  <div className="aspect-square overflow-hidden bg-fujing-surfaceSecondary">
                    <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                  </div>
                  <div className="px-2.5 pt-2">
                    <h3 className="truncate font-serif text-sm font-semibold text-fujing-text">
                      {prod.name}
                    </h3>
                    <div className="mt-1 tabular-nums font-inter text-sm font-bold text-fujing-btn">
                      {formatRMCompact(prod.memberPriceSen)}
                    </div>
                  </div>
                </Link>
                <div className="p-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => addToCart(prod.id, 1)}
                    className="w-full rounded-xl bg-fujing-surfaceSecondary py-1.5 text-xs font-semibold text-fujing-btn transition hover:bg-brand-primary/40 active:scale-95"
                  >
                    加入购物车
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* G. Latest Courses */}
        <section className="space-y-2.5">
          <CloudSectionTitle
            title="即将开课"
            rightSlot={
              <Link
                href="/academy"
                className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
              >
                课程学院
                <ChevronRight className="h-4 w-4" />
              </Link>
            }
          />

          <div className="grid gap-3 md:grid-cols-3">
            {upcomingCourses.map((course) => (
              <Link
                key={course.id}
                href={`/academy/course/${course.slug}`}
                className="fujing-card flex items-center gap-3 p-3 transition hover:border-brand-dark/40"
              >
                <img
                  src={course.cover}
                  alt={course.title}
                  className="h-16 w-24 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate font-serif text-sm font-semibold text-fujing-text">
                    {course.title}
                  </div>
                  <div className="mt-1 text-xs text-fujing-textMuted">
                    {course.format} · {course.dateLabel}
                  </div>
                  <div className="mt-1 tabular-nums font-inter text-sm font-bold text-fujing-btn">
                    {formatRMCompact(course.priceSen)}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* H. Platform Announcement */}
        <section className="flex items-start gap-3 rounded-[20px] border border-brand-primary/40 bg-white/80 p-4 shadow-card">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-fujing-btn">
            <Megaphone className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-fujing-text">
              平台公告 · {BRAND_CONFIG.nameZh}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-fujing-textSecondary">
              欢迎使用全新浅青东方美学 V2 会员平台，商城已上线「福气赠品兑换区」，支持纯福气值兑换专属好礼。
            </p>
          </div>
        </section>
      </div>

      {/* Interactive Daily Fortune Flip Card Modal */}
      {blessingModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-fujing-text/45 p-4 backdrop-blur-sm"
          onClick={() => setBlessingModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xs overflow-hidden rounded-[28px] border border-white/80 bg-white p-5 text-center shadow-hero"
          >
            <div className="flex items-center justify-between">
              <span className="font-inter text-[10px] font-bold tracking-widest text-brand-dark">
                DAILY BLESSING
              </span>
              <button
                type="button"
                onClick={() => setBlessingModalOpen(false)}
                aria-label="关闭"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-fujing-surfaceSecondary text-fujing-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!blessingFlipped ? (
              <div className="mt-4 space-y-4">
                <div className="mx-auto h-40 w-40 animate-float-gentle overflow-hidden rounded-full border-4 border-brand-light shadow-card">
                  <img
                    src="/assets/mascots/fortune-god-3d.jpg"
                    alt="3D 财神爷"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="font-serif text-lg font-bold text-fujing-text">今日盲盒福签已备好</h3>
                <p className="text-xs text-fujing-textSecondary">
                  轻点翻开您的专属东方文化祝福签，首次领取附赠 +10 福气值
                </p>
                <button
                  type="button"
                  onClick={handleFlipBlessing}
                  className="fujing-btn-gradient w-full rounded-2xl py-3 text-sm font-semibold text-white shadow-sm active:scale-95"
                >
                  翻开今日福签
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-4">
                <div className="fujing-primary-gradient relative overflow-hidden rounded-[22px] border border-brand-primary p-5">
                  <PavilionLandscapeOverlay />
                  <div className="relative z-10">
                    <span className="inline-block rounded-full bg-fujing-goldLight px-3 py-0.5 text-[11px] font-bold text-fujing-warning">
                      {DAILY_BLESSINGS[blessingIdx].title}
                    </span>
                    <p className="mt-3 font-serif text-lg font-bold leading-relaxed text-fujing-text">
                      「{DAILY_BLESSINGS[blessingIdx].poem}」
                    </p>
                    <p className="mt-2 text-xs text-fujing-textSecondary">
                      {DAILY_BLESSINGS[blessingIdx].tip}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    href="/promotion"
                    onClick={() => setBlessingModalOpen(false)}
                    className="fujing-btn-gradient flex-1 rounded-2xl py-2.5 text-xs font-semibold text-white"
                  >
                    生成分享海报
                  </Link>
                  <button
                    type="button"
                    onClick={() => setBlessingModalOpen(false)}
                    className="rounded-2xl border border-fujing-border px-4 py-2.5 text-xs font-semibold text-fujing-textSecondary"
                  >
                    收下祝福
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Expanded Digital Membership Card Modal */}
      {cardModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-fujing-text/45 p-4 backdrop-blur-sm"
          onClick={() => setCardModalOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm overflow-hidden rounded-[26px] bg-white shadow-hero"
          >
            <div className="fujing-primary-gradient relative overflow-hidden p-6 text-fujing-text">
              <PavilionLandscapeOverlay />
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                aria-label="关闭"
                className="absolute right-4 top-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-fujing-text"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="relative z-10">
                <div className="font-serif text-xl font-bold">{BRAND_CONFIG.nameZh}</div>
                <div className="mt-1 text-xs text-fujing-textSecondary">
                  {member.displayName} · {member.membershipTier} MEMBER
                </div>
                <div className="mt-4 flex items-center justify-between text-xs">
                  <span>会员编号：{member.memberNo}</span>
                  <span>福气值：{member.points.toLocaleString()}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-center p-6 text-center">
              <QrCodeCanvas value={memberQrValue} size={180} />
              <p className="mt-3 text-xs text-fujing-textSecondary">
                出示此二维码参与线下课程签到或邀请好友注册
              </p>
              <p className="mt-1 font-inter text-sm font-bold tracking-widest text-fujing-btn">
                {member.referralCode}
              </p>
              <div className="mt-4 flex w-full gap-2">
                <Link
                  href="/promotion"
                  onClick={() => setCardModalOpen(false)}
                  className="fujing-btn-gradient flex-1 rounded-2xl py-2.5 text-center text-xs font-semibold text-white"
                >
                  前往推广中心
                </Link>
                <button
                  type="button"
                  onClick={() => setCardModalOpen(false)}
                  className="rounded-2xl border border-fujing-border px-4 py-2.5 text-xs font-medium text-fujing-textSecondary"
                >
                  关闭
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </MemberShell>
  );
}
