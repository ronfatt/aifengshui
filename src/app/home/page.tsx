"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Award,
  Bell,
  CalendarCheck,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Crown,
  Flame,
  Megaphone,
  Play,
  QrCode,
  Share2,
  Sparkles,
  X
} from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { TODAY_FORTUNE } from "@/data/mock/demo-seed";
import { MemberShell } from "@/components/layout/MemberShell";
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
  const checkInStreak = useDemoStore((s) => s.checkInStreak);
  const checkedInDates = useDemoStore((s) => s.checkedInDates);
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
  const checkedInToday = checkedInDates.includes(todayMYT);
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
      <div className="space-y-4 px-4 pt-5 safe-top lg:space-y-6 lg:px-8 lg:pt-6">
        {/* A. Header */}
        <header className="flex items-center justify-between">
          <Link href="/profile" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-[#7CE4F2] to-brand-dark font-inter text-sm font-bold text-white shadow-card">
              {member.avatarInitials}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-serif text-[18px] font-bold tracking-wide text-fujing-text">
                  {greeting}，{member.displayName}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-fujing-gold/55 bg-fujing-goldLight px-2.5 py-0.5 text-[11px] font-semibold text-fujing-warning">
                  <Crown className="h-3 w-3 text-fujing-gold" />
                  {member.membershipTier}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-fujing-textMuted">
                {TODAY_FORTUNE.dateLunar} · {BRAND_CONFIG.fullName}
              </p>
            </div>
          </Link>

          <Link
            href="/notifications"
            aria-label="通知中心"
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-white/80 bg-white/90 text-fujing-text shadow-card backdrop-blur-sm transition active:scale-95"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2.5 top-2.5 h-2.5 w-2.5 rounded-full bg-fujing-danger ring-2 ring-white" />
            )}
          </Link>
        </header>

        {/* B. Hero Banner — Light Cyan Ink Landscape + Pop-Out 3D Fortune God */}
        <section className="relative overflow-hidden rounded-[26px] border border-white/90 shadow-hero">
          <img
            src="/assets/landscape/hero-ink-cyan.svg"
            alt="浅青东方水墨山水背景"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="animate-cloud-drift pointer-events-none absolute -top-2 left-8 h-16 w-36 rounded-full bg-white/50 blur-xl" />

          <div className="relative z-10 flex min-h-[196px] items-center justify-between gap-2 px-5 py-5 sm:px-7">
            <div className="z-10 max-w-[56%] space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/90 bg-white/88 px-3 py-1 text-[11px] font-semibold text-fujing-btn shadow-sm backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5 text-fujing-gold" />
                今日运势 · {TODAY_FORTUNE.overallScore}分
              </span>
              <h2 className="font-calligraphy text-[44px] leading-[1.02] tracking-wider text-fujing-text sm:text-5xl">
                {TODAY_FORTUNE.theme}
              </h2>
              <p className="whitespace-nowrap text-xs font-medium text-fujing-textSecondary">
                {TODAY_FORTUNE.keyword} · 浅青 / 象牙白
              </p>
              <Link
                href="/fortune"
                className="fujing-btn-gradient inline-flex min-h-[38px] items-center gap-1 rounded-full px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition active:scale-95"
              >
                查看详情
                <ChevronRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <button
              type="button"
              onClick={handleOpenBlessing}
              className="animate-float-gentle group relative -mr-1 shrink-0 text-center"
              aria-label="点击财神爷抽取今日盲盒福签"
            >
              <div className="relative h-36 w-36 overflow-hidden rounded-full bg-gradient-to-b from-white/65 to-brand-light/40 p-1 shadow-[0_14px_30px_rgba(0,155,178,0.22)] ring-2 ring-white/80 transition group-active:scale-95 sm:h-44 sm:w-44">
                <img
                  src="/assets/mascots/fortune-god-3d.jpg"
                  alt="3D Q版财神爷"
                  className="h-full w-full rounded-full object-cover"
                />
              </div>
              <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-fujing-gold/70 bg-fujing-goldLight px-3 py-0.5 text-[10px] font-bold text-fujing-warning shadow-sm">
                轻点抽福签
              </span>
            </button>
          </div>
        </section>

        {/* C. Quick Actions (4 Bespoke 3D Soft-Clay Icons) */}
        <section className="rounded-[24px] border border-white/90 bg-white/85 p-4 shadow-card backdrop-blur-md">
          <div className="grid grid-cols-4 gap-2">
            {primaryActions.map((act) => (
              <Link
                key={act.label}
                href={act.href}
                className="flex min-h-[84px] flex-col items-center justify-center gap-1.5 rounded-2xl p-1 transition active:scale-95"
              >
                <div className="h-14 w-14 overflow-hidden rounded-2xl border border-white bg-fujing-surfaceSecondary shadow-[0_6px_16px_rgba(0,155,178,0.14)]">
                  <img src={act.img} alt={act.label} className="h-full w-full object-cover" />
                </div>
                <span className="text-xs font-semibold text-fujing-text">{act.label}</span>
              </Link>
            ))}
          </div>

          {showMoreActions && (
            <div className="mt-3 grid grid-cols-4 gap-2 border-t border-fujing-border/70 pt-3">
              {secondaryActions.map((act) => {
                const Icon = act.icon;
                return (
                  <Link
                    key={act.label}
                    href={act.href}
                    className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-2xl p-1.5 transition hover:bg-fujing-surfaceSecondary active:scale-95"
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
            className="mt-2 flex w-full items-center justify-center gap-1 pt-1 text-[11px] font-medium text-fujing-textMuted hover:text-fujing-btn"
          >
            {showMoreActions ? "收起更多服务" : "更多服务 · 生肖 · 八字 · 财神 · 推广"}
            {showMoreActions ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </section>

        {/* Youthful Oriental Bento Strip (Breaks up plain white cards!) */}
        <section className="grid grid-cols-12 gap-3">
          <Link
            href="/fortune"
            className="col-span-7 flex flex-col justify-between rounded-[22px] border border-brand-primary/50 bg-gradient-to-br from-[#E4FAFD] to-white p-3.5 shadow-card transition active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <span className="font-inter text-[10px] font-bold tracking-widest text-brand-dark">
                DAILY TIP
              </span>
              <span className="rounded-full bg-fujing-success/12 px-2 py-0.5 text-[10px] font-semibold text-fujing-success">
                今日宜
              </span>
            </div>
            <div className="mt-2 font-serif text-sm font-bold text-fujing-text">
              {TODAY_FORTUNE.suitable.slice(0, 2).join(" · ")}
            </div>
            <div className="mt-1 text-[11px] text-fujing-textMuted">
              忌：{TODAY_FORTUNE.avoid[0]}
            </div>
          </Link>

          <Link
            href="/check-in"
            className="col-span-5 flex flex-col justify-between rounded-[22px] border border-fujing-gold/40 bg-gradient-to-br from-[#FFF8E8] to-white p-3.5 shadow-card transition active:scale-[0.98]"
          >
            <div className="flex items-center justify-between">
              <CalendarCheck className="h-4 w-4 text-fujing-warning" />
              <span className="text-[10px] font-bold text-fujing-warning">
                {checkedInToday ? "已签到" : "+20 福气"}
              </span>
            </div>
            <div className="mt-2 tabular-nums font-inter text-base font-bold text-fujing-text">
              连签 {checkInStreak} 天
            </div>
            <div className="text-[11px] text-fujing-textMuted">
              {checkedInToday ? "明日继续" : "点击签到 >"}
            </div>
          </Link>
        </section>

        {/* D & E: My Courses + 3D Holographic Digital Membership Card */}
        <div className="grid gap-4 lg:grid-cols-12">
          {primaryCourse && (
            <section className="space-y-2.5 lg:col-span-6">
              <div className="flex items-baseline justify-between">
                <div className="flex items-baseline gap-2">
                  <h2 className="font-serif text-[18px] font-bold text-fujing-text">我的课程</h2>
                  <span className="font-inter text-[10px] font-semibold tracking-widest text-brand-dark/80">
                    ACADEMY
                  </span>
                </div>
                <Link
                  href="/my-courses"
                  className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
                >
                  全部课程
                  <ChevronRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="fujing-card flex items-center gap-3.5 p-3.5">
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
                  <img
                    src={primaryCourse.cover}
                    alt={primaryCourse.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-white/92 px-2 py-0.5 text-[10px] font-semibold text-fujing-btn shadow-sm">
                    {primaryCourse.format}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-serif text-[15px] font-bold text-fujing-text">
                    {primaryCourse.title}
                  </h3>
                  <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-fujing-textSecondary">
                    <span className="whitespace-nowrap font-medium">
                      学习进度 {primaryEnrollment?.progressPct ?? 60}%
                    </span>
                    <span className="truncate text-fujing-textMuted">
                      {primaryCourse.instructor}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-light">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-dark to-fujing-btn"
                      style={{ width: `${primaryEnrollment?.progressPct ?? 60}%` }}
                    />
                  </div>
                </div>
                <Link
                  href={`/my-courses/${primaryEnrollment?.id || "enr-1"}/learn`}
                  aria-label="继续学习"
                  className="fujing-btn-gradient flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition active:scale-95"
                >
                  <Play className="ml-0.5 h-4 w-4 fill-white" />
                </Link>
              </div>
            </section>
          )}

          {/* E. Holographic Oriental VIP Pass */}
          <section className="space-y-2.5 lg:col-span-6">
            <div className="flex items-baseline justify-between">
              <div className="flex items-baseline gap-2">
                <h2 className="font-serif text-[18px] font-bold text-fujing-text">电子会员卡</h2>
                <span className="font-inter text-[10px] font-semibold tracking-widest text-brand-dark/80">
                  VIP PASS
                </span>
              </div>
              <span className="text-[11px] text-fujing-textMuted">点击展开二维码</span>
            </div>
            <button
              type="button"
              onClick={() => setCardModalOpen(true)}
              className="group relative block w-full overflow-hidden rounded-[24px] border border-white/90 bg-gradient-to-br from-[#D2FAFD] via-[#8FEAF5] to-[#4ACCE4] p-5 text-left shadow-hero ring-1 ring-inset ring-fujing-gold/40 transition duration-300 hover:-translate-y-0.5 active:scale-[0.99]"
            >
              <img
                src="/assets/landscape/hero-ink-cyan.svg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-40 mix-blend-overlay"
              />
              {/* Pearl Iridescent Corner Glow */}
              <div className="pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full bg-gradient-to-br from-[#FFF2D6]/65 to-transparent blur-2xl" />
              <div className="pointer-events-none absolute inset-2 rounded-[18px] border border-white/50" />
              <div className="animate-card-sheen pointer-events-none absolute inset-y-0 w-1/3 bg-gradient-to-r from-transparent via-white/45 to-transparent" />

              <div className="relative z-10 flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-serif text-base font-bold tracking-wide text-fujing-text">
                      {BRAND_CONFIG.nameZh}会员
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-fujing-text px-2.5 py-0.5 font-inter text-[10px] font-semibold tracking-wider text-fujing-goldLight">
                      <Crown className="h-2.5 w-2.5 text-fujing-gold" />
                      {member.membershipTier} MEMBER
                    </span>
                  </div>
                  <p className="font-inter text-xs text-fujing-textSecondary">
                    ID {member.memberNo} · 邀请码 {member.referralCode}
                  </p>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/90 bg-white/88 text-fujing-text shadow-sm">
                  <QrCode className="h-5 w-5" />
                </div>
              </div>

              <div className="relative z-10 mt-5 flex items-end justify-between">
                <div>
                  <div className="text-[11px] font-medium text-fujing-textSecondary">福气值</div>
                  <div className="tabular-nums font-inter text-[28px] font-bold leading-tight text-fujing-text">
                    {member.points.toLocaleString()}
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/80 bg-white/88 px-3 py-1 text-[11px] font-semibold text-fujing-btn shadow-sm">
                  展开会员卡
                  <ChevronRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </button>
          </section>
        </div>

        {/* F. Recommended Products */}
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <h2 className="font-serif text-[18px] font-bold text-fujing-text">甄选好物</h2>
              <span className="font-inter text-[10px] font-semibold tracking-widest text-brand-dark/80">
                CURATED
              </span>
            </div>
            <Link
              href="/shop"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
            >
              前往商城
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
            {recommendedProducts.map((prod) => (
              <div
                key={prod.id}
                className="fujing-card flex w-40 shrink-0 flex-col justify-between overflow-hidden p-2.5"
              >
                <Link href={`/shop/product/${prod.slug}`}>
                  <div className="aspect-square overflow-hidden rounded-2xl bg-fujing-surfaceSecondary">
                    <img src={prod.image} alt={prod.name} className="h-full w-full object-cover" />
                  </div>
                  <h3 className="mt-2 truncate font-serif text-sm font-semibold text-fujing-text">
                    {prod.name}
                  </h3>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="tabular-nums font-inter text-sm font-bold text-fujing-btn">
                      {formatRMCompact(prod.memberPriceSen)}
                    </span>
                    <span className="tabular-nums text-[11px] text-fujing-textMuted line-through">
                      {formatRMCompact(prod.priceSen)}
                    </span>
                  </div>
                </Link>
                <button
                  type="button"
                  onClick={() => addToCart(prod.id, 1)}
                  className="mt-2 w-full rounded-xl bg-fujing-surfaceSecondary py-1.5 text-xs font-semibold text-fujing-btn transition hover:bg-brand-primary/40 active:scale-95"
                >
                  加入购物车
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* G. Latest Courses */}
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-2">
              <h2 className="font-serif text-[18px] font-bold text-fujing-text">即将开课</h2>
              <span className="font-inter text-[10px] font-semibold tracking-widest text-brand-dark/80">
                UPCOMING
              </span>
            </div>
            <Link
              href="/academy"
              className="inline-flex items-center gap-0.5 text-xs font-semibold text-fujing-btn"
            >
              课程学院
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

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
        <section className="flex items-start gap-3 rounded-[20px] border border-brand-primary/40 bg-white/75 p-4 shadow-card backdrop-blur-sm">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-light text-fujing-btn">
            <Megaphone className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-semibold text-fujing-text">平台公告 · 福境 2.0 体验版</div>
            <p className="mt-1 text-xs leading-relaxed text-fujing-textSecondary">
              欢迎体验全新浅青东方美学会员平台。您可在「我的」自由切换普通 / VIP / 推广会员身份，所有支付与提现均为安全 Demo 模拟。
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
                <div className="fujing-primary-gradient rounded-[22px] border border-brand-primary p-5 ring-1 ring-inset ring-fujing-gold/40">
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
            <div className="fujing-primary-gradient relative p-6 text-fujing-text">
              <button
                type="button"
                onClick={() => setCardModalOpen(false)}
                aria-label="关闭"
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 text-fujing-text"
              >
                <X className="h-4 w-4" />
              </button>
              <div className="font-serif text-xl font-bold">{BRAND_CONFIG.fullName}</div>
              <div className="mt-1 text-xs text-fujing-textSecondary">
                {member.displayName} · {member.membershipTier} MEMBER
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span>会员编号：{member.memberNo}</span>
                <span>福气值：{member.points.toLocaleString()}</span>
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
