"use client";

import { useEffect, useMemo, useState } from "react";
import { CalendarDays, CheckCircle2, ChevronRight, Download, Flame, LockKeyhole, Palette, Share2, Sparkles, TrendingUp } from "lucide-react";
import { StatusPill } from "@/components/shell";
import { dailyRituals, recentInsights } from "@/lib/data";
import { getMingliCalendar } from "@/lib/mingli-calendar";
import { buildDailyFortuneMatrix, buildPublicDailyAlmanac, type PublicDailyAlmanac } from "@/lib/daily-fortune-engine";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import type { MemberProfile } from "@/lib/member-profile";
import type { MembershipTier } from "@/lib/types";
import { membershipTiers, ScoreRing, type DailyFortuneResponse } from "@/components/dashboard/shared";
import { useCreditConfirm } from "@/components/dashboard/credit-confirm-sheet";

function toneLabel(tone: "good" | "steady" | "caution") {
  if (tone === "good") return "旺";
  if (tone === "steady") return "平";
  return "慎";
}

function toneClass(tone: "good" | "steady" | "caution") {
  if (tone === "good") return "border-[#1495A0]/25 bg-[#1495A0]/10 text-[#063F4A]";
  if (tone === "steady") return "border-[#C79A54]/30 bg-[#C79A54]/12 text-[#063F4A]";
  return "border-[#7A1F16]/25 bg-[#7A1F16]/8 text-[#7A1F16]";
}

function clothingToneClass(tone: "good" | "steady" | "neutral" | "caution" | "danger") {
  if (tone === "good") return "border-[#1495A0]/25 bg-[#1495A0]/10";
  if (tone === "steady") return "border-[#C79A54]/30 bg-[#C79A54]/12";
  if (tone === "neutral") return "border-[#DDEEF2] bg-[#F5FAFA]";
  if (tone === "caution") return "border-[#E8D4A8] bg-[#FFF8E8]";
  return "border-[#7A1F16]/25 bg-[#7A1F16]/8";
}

const sevenDayFortuneCost = 68;

function escapeSvgText(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildAlmanacShareSvg(almanac: PublicDailyAlmanac, personal?: { zodiac?: string; dayMaster?: string }) {
  const clothing = almanac.clothingLevels.slice(0, 3);
  const personalLine = personal?.zodiac || personal?.dayMaster ? `你的重点：${personal?.zodiac ? `${personal.zodiac}生肖` : ""}${personal?.zodiac && personal?.dayMaster ? " · " : ""}${personal?.dayMaster ? `${personal.dayMaster}日主` : ""}` : "大众每日通胜";
  const clothingRows = clothing
    .map(
      (item, index) => `
        <g transform="translate(70 ${710 + index * 76})">
          <rect width="760" height="56" rx="18" fill="${index === 0 ? "#FFF8E8" : "#F5FAFA"}" stroke="#E8D4A8"/>
          <text x="28" y="36" font-size="22" font-weight="700" fill="#7A1F16">${escapeSvgText(item.level)}</text>
          <text x="190" y="36" font-size="22" font-weight="700" fill="#063F4A">${escapeSvgText(item.colors.join("、"))}</text>
          ${item.swatches
            .slice(0, 4)
            .map((swatch, swatchIndex) => `<circle cx="${610 + swatchIndex * 42}" cy="28" r="16" fill="${swatch}" stroke="#C79A54"/>`)
            .join("")}
        </g>`
    )
    .join("");

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">
  <rect width="900" height="1200" fill="#F5FAFA"/>
  <rect x="34" y="34" width="832" height="1132" rx="36" fill="#FFFDF7" stroke="#C79A54" stroke-width="3"/>
  <rect x="34" y="34" width="832" height="210" rx="36" fill="#7A1F16"/>
  <text x="450" y="104" text-anchor="middle" font-size="58" font-weight="800" fill="#F8F1DF">${escapeSvgText(almanac.date)}</text>
  <text x="450" y="154" text-anchor="middle" font-size="28" font-weight="700" fill="#C79A54">${escapeSvgText(almanac.lunarDate)}</text>
  <text x="450" y="198" text-anchor="middle" font-size="24" fill="#F8F1DF">${escapeSvgText(almanac.yearPillar)}年 ${escapeSvgText(almanac.monthPillar)}月 ${escapeSvgText(almanac.dayPillar)}日 · ${escapeSvgText(almanac.chong)}</text>

  <text x="70" y="306" font-size="24" font-weight="700" fill="#C79A54" letter-spacing="8">DAILY ALMANAC</text>
  <text x="70" y="360" font-size="46" font-weight="800" fill="#063F4A">每日吉方与穿衣指南</text>
  <text x="70" y="404" font-size="22" fill="#6C8790">${escapeSvgText(personalLine)}</text>

  <g transform="translate(70 456)">
    <rect width="360" height="170" rx="26" fill="#F5FAFA" stroke="#C79A54"/>
    <text x="34" y="48" font-size="24" font-weight="700" fill="#7A1F16">每日财位</text>
    <text x="34" y="108" font-size="54" font-weight="800" fill="#063F4A">${escapeSvgText(almanac.wealthDirection.direction)}</text>
    <text x="34" y="142" font-size="18" fill="#6C8790">报价、收款、签单、账目整理</text>
  </g>
  <g transform="translate(470 456)">
    <rect width="360" height="170" rx="26" fill="#FFF8E8" stroke="#C79A54"/>
    <text x="34" y="48" font-size="24" font-weight="700" fill="#7A1F16">每日喜神</text>
    <text x="34" y="108" font-size="54" font-weight="800" fill="#063F4A">${escapeSvgText(almanac.joyDirection.direction)}</text>
    <text x="34" y="142" font-size="18" fill="#6C8790">贵人、面谈、修复关系</text>
  </g>

  <text x="70" y="680" font-size="30" font-weight="800" fill="#7A1F16">每日穿衣指南</text>
  ${clothingRows}

  <g transform="translate(70 970)">
    <rect width="760" height="118" rx="26" fill="#063F4A"/>
    <text x="34" y="42" font-size="22" font-weight="700" fill="#C79A54">今日宜</text>
    <text x="34" y="78" font-size="24" font-weight="700" fill="#F8F1DF">${escapeSvgText(almanac.yi.join("、"))}</text>
    <text x="34" y="108" font-size="18" fill="#DDEFF2">今日忌：${escapeSvgText(almanac.ji.join("、"))}</text>
  </g>

  <text x="450" y="1130" text-anchor="middle" font-size="22" font-weight="700" fill="#C79A54">enhancefengshui.com · ${escapeSvgText(almanac.footer)}</text>
</svg>`;
}

function downloadBlob(url: string, filename: string) {
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
}

function downloadAlmanacSharePoster(almanac: PublicDailyAlmanac, personal?: { zodiac?: string; dayMaster?: string }) {
  const svg = buildAlmanacShareSvg(almanac, personal);
  const svgBlob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const svgUrl = URL.createObjectURL(svgBlob);
  const image = new Image();

  image.onload = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1200;
    const context = canvas.getContext("2d");

    if (!context) {
      downloadBlob(svgUrl, `daily-almanac-${almanac.date}.svg`);
      return;
    }

    context.fillStyle = "#F5FAFA";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          downloadBlob(svgUrl, `daily-almanac-${almanac.date}.svg`);
          return;
        }

        const jpgUrl = URL.createObjectURL(blob);
        downloadBlob(jpgUrl, `daily-almanac-${almanac.date}.jpg`);
        URL.revokeObjectURL(jpgUrl);
        URL.revokeObjectURL(svgUrl);
      },
      "image/jpeg",
      0.92
    );
  };

  image.onerror = () => {
    downloadBlob(svgUrl, `daily-almanac-${almanac.date}.svg`);
    URL.revokeObjectURL(svgUrl);
  };

  image.src = svgUrl;
}

function shareAlmanacToWhatsApp(almanac: PublicDailyAlmanac, personal?: { zodiac?: string; dayMaster?: string }) {
  const personalLine = personal?.zodiac || personal?.dayMaster ? `我的重点：${[personal?.zodiac ? `${personal.zodiac}生肖` : "", personal?.dayMaster ? `${personal.dayMaster}日主` : ""].filter(Boolean).join(" · ")}` : "大众每日通胜";
  const text = [
    `今日通胜 ${almanac.date}`,
    `${almanac.lunarDate}｜${almanac.dayPillar}日｜${almanac.chong}`,
    personalLine,
    `财位：${almanac.wealthDirection.direction}｜喜神：${almanac.joyDirection.direction}`,
    `穿衣首选：${almanac.clothingLevels[0]?.colors.join("、")}`,
    `宜：${almanac.yi.join("、")}｜忌：${almanac.ji.join("、")}`,
    "enhancefengshui.com"
  ].join("\n");

  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
}

function buildSevenDaySimpleAdvice(
  item: PublicDailyAlmanac,
  personal: { zodiac?: string; dayMaster?: string },
  index: number
) {
  const zodiacFortune = personal.zodiac ? item.zodiac.find((fortune) => fortune.zodiac === personal.zodiac) : null;
  const dayMasterFlow = personal.dayMaster ? item.dayMasterFlow.find((flow) => flow.stem === personal.dayMaster) : null;
  const bestWindow = item.timeWindows.find((windowItem) => windowItem.tone === "good") || item.timeWindows[0];

  const personalLine = zodiacFortune
    ? `${personal.zodiac}：${zodiacFortune.headline}，${zodiacFortune.advice}`
    : dayMasterFlow
      ? `${personal.dayMaster}日主：${dayMasterFlow.headline}，${dayMasterFlow.advice}`
      : index === 0
        ? "今天先看清现金流与沟通节奏，再推进关键事项。"
        : "适合提前安排事务，把重要沟通放在状态更稳的时段。";

  const fengshuiLine = `面向${item.wealthDirection.direction}整理财务或报价；若要见贵人，可借${item.joyDirection.direction}之气先沟通。`;
  const timingLine = `${bestWindow.label} ${bestWindow.time}：${bestWindow.advice}`;
  const cautionLine = zodiacFortune?.isClash
    ? "当天与你生肖相冲，先确认条款、时间和对方承诺，再做决定。"
    : `留意${item.chong}，涉及该生肖或方位的人事，先慢半拍。`;

  return {
    personalLine,
    fengshuiLine,
    timingLine,
    cautionLine
  };
}

export function PublicDailyAlmanacPanel({
  almanac,
  memberProfile,
  sevenDayItems,
  sevenDayUnlocked,
  onUnlockSevenDay
}: {
  almanac: PublicDailyAlmanac;
  memberProfile: MemberProfile;
  sevenDayItems: PublicDailyAlmanac[];
  sevenDayUnlocked: boolean;
  onUnlockSevenDay: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const personalCalendar = useMemo(() => getMingliCalendar(memberProfile.birthDate, memberProfile.birthTime || memberProfile.birthTimeLabel, "Gregorian"), [memberProfile.birthDate, memberProfile.birthTime, memberProfile.birthTimeLabel]);
  const personalZodiac = personalCalendar?.zodiac || "";
  const personalDayMaster = personalCalendar?.dayMaster || "";
  const personalZodiacFortune = almanac.zodiac.find((item) => item.zodiac === personalZodiac);
  const personalDayMasterFlow = almanac.dayMasterFlow.find((item) => item.stem === personalDayMaster);

  return (
    <section className="rounded-2xl border border-[#C79A54]/35 bg-[#FFF8E8] shadow-soft">
      <div className="rounded-t-2xl border-b border-[#C79A54]/25 bg-[#7A1F16] px-5 py-5 text-[#F8F1DF] md:px-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#C79A54]">Public Almanac</p>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl text-white font-bold">大众每日通胜</h2>
            <p className="mt-2 text-sm leading-6 text-[#F8F1DF]/72">
              {almanac.dateLabel} · {almanac.lunarDate} · {almanac.yearPillar}年 {almanac.monthPillar}月 {almanac.dayPillar}日 · {almanac.chong}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill>{almanac.dailyStar}</StatusPill>
            <StatusPill>冲{almanac.clashZodiac}</StatusPill>
          </div>
        </div>
      </div>

      <div className="grid gap-5 p-5 md:p-7">
        <div className="grid gap-3 md:grid-cols-4">
          {[
            ["公历", almanac.date],
            ["农历", almanac.lunarDate],
            ["当日干支", `${almanac.dayPillar}日`],
            ["贵人生肖", almanac.nobleZodiacs.join("、") || "待定"]
          ].map(([label, value]) => (
            <div key={label} className="rounded border border-[#C79A54]/25 bg-[#0D1012]/90 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D4A8]">{label}</p>
              <p className="mt-2 text-sm font-semibold text-[#E8D4A8]">{value}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_1fr_0.9fr]">
          <div className="rounded-xl border border-[#1495A0]/25 bg-[#1495A0]/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">Personal Highlight</p>
            <h3 className="mt-2 text-lg font-semibold text-[#E8D4A8]">你的生肖重点</h3>
            {personalZodiacFortune ? (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[#0D1012]/90 px-3 py-1 text-sm font-semibold text-[#E8D4A8]">{personalZodiac} · {personalZodiacFortune.score}/100</span>
                  {personalZodiacFortune.isClash ? <span className="rounded-full bg-[#7A1F16]/10 px-3 py-1 text-xs font-semibold text-[#E8D4A8]">今日相冲</span> : null}
                  {personalZodiacFortune.isNoble ? <span className="rounded-full bg-[#C79A54]/18 px-3 py-1 text-xs font-semibold text-[#E8D4A8]">贵人生肖</span> : null}
                </div>
                <p className="mt-3 text-sm font-bold text-white">{personalZodiacFortune.headline}</p>
                <p className="mt-1 text-xs leading-6 font-medium text-white/75">{personalZodiacFortune.advice}</p>
                <p className="mt-2 text-xs font-bold text-white">色：{personalZodiacFortune.luckyColor} · 方：{personalZodiacFortune.luckyDirection}</p>
              </>
            ) : (
              <p className="mt-3 text-xs leading-6 font-medium text-white/75">补完整出生日期后，系统会自动高亮你的生肖今日重点。</p>
            )}
          </div>

          <div className="rounded-xl border border-[#C79A54]/30 bg-[#0D1012]/90 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">Day Master</p>
            <h3 className="mt-2 text-lg font-semibold text-white">你的日主流日</h3>
            {personalDayMasterFlow ? (
              <>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="grid size-10 place-items-center rounded-full bg-[#063F4A] text-lg font-semibold text-white">{personalDayMaster}</span>
                  <span className="rounded-full bg-[#C79A54]/12 px-3 py-1 text-sm font-semibold text-[#E8D4A8]">{personalDayMasterFlow.tenGod}</span>
                  <span className="rounded-full bg-[#C79A54]/15 px-3 py-1 text-sm font-semibold text-[#E8D4A8]">{personalDayMasterFlow.score}/100</span>
                </div>
                <p className="mt-3 text-sm font-bold text-white">{personalDayMasterFlow.headline}</p>
                <p className="mt-1 text-xs leading-6 font-medium text-white/75">{personalDayMasterFlow.advice}</p>
              </>
            ) : (
              <p className="mt-3 text-xs leading-6 font-medium text-white/75">补完整生日和时辰后，会显示你的今日十神标签。</p>
            )}
          </div>

          <div className="rounded-xl border border-[#C79A54]/35 bg-[#FFFDF7] p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C79A54]">Share Poster</p>
            <h3 className="mt-2 text-lg font-bold text-white">生成今日分享图</h3>
            <p className="mt-2 text-xs leading-6 font-medium text-white/75">把每日吉方、穿衣和宜忌做成 JPG 海报，适合 WhatsApp / Facebook 分享。</p>
            <button
              type="button"
              onClick={() => downloadAlmanacSharePoster(almanac, { zodiac: personalZodiac, dayMaster: personalDayMaster })}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded bg-[#063F4A] px-4 py-3 text-sm font-semibold text-white"
            >
              下载今日海报 <Download className="size-4" />
            </button>
            <button
              type="button"
              onClick={() => shareAlmanacToWhatsApp(almanac, { zodiac: personalZodiac, dayMaster: personalDayMaster })}
              className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded border border-[#C79A54]/45 bg-[#0D1012]/90 px-4 py-3 text-sm font-semibold text-[#E8D4A8]"
            >
              WhatsApp 分享 <Share2 className="size-4" />
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          {[almanac.wealthDirection, almanac.joyDirection].map((item) => (
            <div key={item.title} className="rounded-xl border border-[#C79A54]/35 bg-[#0D1012]/90 p-5 shadow-sm">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">{item.title}</p>
                  <p className="mt-2 text-3xl font-semibold text-[#E8D4A8] text-white font-bold">{item.direction}</p>
                </div>
                <div className="grid size-20 place-items-center rounded-full border border-[#C79A54]/45 bg-[#C79A54]/12 text-3xl font-semibold text-[#E8D4A8]">
                  {item.direction.slice(-1)}
                </div>
              </div>
              <p className="mt-4 text-xs leading-6 font-medium text-white/75">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-3 rounded-xl border border-[#C79A54]/30 bg-[#C79A54]/12 p-4 md:grid-cols-[1fr_1fr_1.2fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">今日宜</p>
            <p className="mt-2 text-sm font-bold leading-6 text-white">{almanac.yi.join("、")}</p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">今日忌</p>
            <p className="mt-2 text-sm font-bold leading-6 text-[#E8D4A8]">{almanac.ji.join("、")}</p>
          </div>
          <div className="rounded bg-white/65 p-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">时辰提醒</p>
            <div className="mt-2 grid gap-2">
              {almanac.timeWindows.map((item) => (
                <div key={item.label} className="flex items-start justify-between gap-3 text-xs">
                  <span className="font-bold text-white font-bold">{item.label} · {item.time}</span>
                  <span className={`rounded px-2 py-0.5 font-semibold ${toneClass(item.tone)}`}>{toneLabel(item.tone)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#C79A54]/30 bg-[#0D1012]/90 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">Daily Clothing Guide</p>
              <h3 className="mt-2 text-xl font-bold text-white">每日穿衣指南</h3>
            </div>
            <span className="rounded bg-[#C79A54]/12 px-3 py-1 text-sm font-bold text-[#E8D4A8]">按流日五行调频</span>
          </div>
          <div className="mt-5 grid gap-3 lg:grid-cols-5">
            {almanac.clothingLevels.map((item) => (
              <div key={item.level} className={`rounded-xl border p-4 shadow-xs ${clothingToneClass(item.tone)}`}>
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-white text-sm">{item.level}</p>
                  <div className="flex gap-1.5">
                    {item.swatches.map((swatch) => (
                      <span key={swatch} className="size-5 rounded-full border border-black/20 shadow-xs text-white font-bold" style={{ backgroundColor: swatch }} />
                    ))}
                  </div>
                </div>
                <p className="mt-3 text-lg font-bold text-[#E8D4A8]">{item.colors.join("、")}</p>
                <p className="mt-2 text-xs leading-6 font-medium text-white/90">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-[#C79A54]/30 bg-[#0D1012]/90 p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C79A54]">7-Day Unlock</p>
              <h3 className="mt-2 text-xl font-bold text-white">未来 7 天运势预报</h3>
              <p className="mt-1 text-xs leading-6 font-medium text-white/75">适合安排约见、签约、出门、谈合作和避开风险时段。</p>
            </div>
            <StatusPill>{sevenDayUnlocked ? "已解锁" : `${sevenDayFortuneCost} 点解锁`}</StatusPill>
          </div>
          <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {(sevenDayUnlocked ? sevenDayItems : sevenDayItems.slice(0, 2)).map((item, index) => {
              const advice = buildSevenDaySimpleAdvice(item, { zodiac: personalZodiac, dayMaster: personalDayMaster }, index);

              return (
                <div key={item.date} className={`rounded-xl border p-3.5 shadow-xs ${index === 0 ? "border-[#C79A54]/60 bg-[#FFF8E8]" : "border-white/10 bg-[#13171A]"}`}>
                  <p className="text-xs font-bold text-white/60">{item.date}</p>
                  <p className="mt-1 font-bold text-white text-base">{item.dayPillar}日</p>
                  <p className="mt-2 text-xs font-bold text-white">财：{item.wealthDirection.direction} · 喜：{item.joyDirection.direction}</p>
                  <p className="mt-1 text-xs font-bold text-[#E8D4A8]">{item.chong}</p>
                  <p className="mt-2 text-xs font-bold text-white">宜：{item.yi.slice(0, 2).join("、")}</p>
                  <div className="mt-3 grid gap-2 border-t border-[#C79A54]/30 pt-3 text-xs leading-5">
                    <p className="text-white/75 font-medium text-white font-bold"><span className="font-bold text-white font-bold">个人：</span>{advice.personalLine}</p>
                    <p className="text-white/75 font-medium text-white font-bold"><span className="font-bold text-white font-bold">风水：</span>{advice.fengshuiLine}</p>
                    <p className="text-white/75 font-medium text-white font-bold"><span className="font-bold text-white font-bold">时机：</span>{advice.timingLine}</p>
                    <p className="text-[#E8D4A8] font-medium text-white font-bold"><span className="font-bold text-[#E8D4A8] text-white font-bold">提醒：</span>{advice.cautionLine}</p>
                  </div>
                </div>
              );
            })}
            {!sevenDayUnlocked ? (
              <div className="rounded border border-dashed border-[#C79A54]/45 bg-[#FFFDF7] p-3 md:col-span-2 xl:col-span-2">
                <LockKeyhole className="size-5 text-[#C79A54]" />
                <p className="mt-2 font-semibold text-[#E8D4A8] text-white font-bold">解锁完整 7 天预报</p>
                <p className="mt-1 text-sm leading-6 text-white/75 font-medium">包含每日财位、喜神、相冲、宜忌和行动窗口，适合提前规划一周。</p>
                <button
                  type="button"
                  onClick={onUnlockSevenDay}
                  className="mt-3 inline-flex items-center gap-2 rounded bg-[#7A1F16] px-4 py-2 text-sm font-semibold text-white"
                >
                  消耗 {sevenDayFortuneCost} 点解锁 <ChevronRight className="size-4" />
                </button>
              </div>
            ) : null}
          </div>
        </div>

        <div className="flex justify-center md:hidden">
          <button
            type="button"
            onClick={() => setExpanded((current) => !current)}
            className="inline-flex items-center gap-2 rounded-full border border-[#C79A54]/35 bg-[#0D1012]/90 px-4 py-2 text-sm font-semibold text-[#E8D4A8] shadow-sm"
          >
            {expanded ? "收起生肖与十神" : "展开生肖与十神"}
            <ChevronRight className={`size-4 transition ${expanded ? "rotate-90" : ""}`} />
          </button>
        </div>

        <div className={`${expanded ? "grid" : "hidden"} gap-5 md:grid xl:grid-cols-[0.9fr_1.1fr]`}>
          <div className="rounded border border-white/10 bg-[#0D1012]/90 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">Zodiac</p>
                <h3 className="mt-2 text-xl font-semibold">十二生肖运势</h3>
              </div>
              <span className="rounded bg-[#13171A] px-3 py-1 text-sm text-white/75 font-medium">贵人：{almanac.nobleZodiacs.join("、") || "待定"}</span>
            </div>
            <div className="mt-5 grid gap-2 sm:grid-cols-2">
              {almanac.zodiac.map((item) => (
                <div key={item.zodiac} className={`rounded border p-3 ${toneClass(item.tone)}`}>
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-lg font-semibold">{item.zodiac}</p>
                    <span className="rounded bg-[#13171A]/85 px-2 py-1 text-xs font-semibold">
                      {toneLabel(item.tone)} · {item.score}
                    </span>
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {item.isClash ? <span className="rounded bg-[#7A1F16]/10 px-2 py-0.5 text-[11px] font-semibold text-[#E8D4A8] text-white font-bold">今日相冲</span> : null}
                    {item.isNoble ? <span className="rounded bg-[#C79A54]/18 px-2 py-0.5 text-[11px] font-semibold text-[#E8D4A8] text-white font-bold">贵人生肖</span> : null}
                  </div>
                  <p className="mt-2 text-sm font-bold text-white">{item.headline}</p>
                  <p className="mt-1 text-xs leading-6 font-medium text-white/75">{item.advice}</p>
                  <p className="mt-2 text-[11px] font-bold text-white font-bold">色：{item.luckyColor} · 方：{item.luckyDirection}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded border border-white/10 bg-[#0D1012]/90 p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E8D4A8]">Day Master Flow</p>
                <h3 className="mt-2 text-xl font-semibold text-white">十神日元流日运势</h3>
              </div>
              <span className="rounded bg-[#C79A54]/12 px-3 py-1 text-sm font-semibold text-[#E8D4A8]">十日元参考</span>
            </div>
            <div className="mt-5 grid gap-2 md:grid-cols-2">
              {almanac.dayMasterFlow.map((item) => (
                <div key={item.stem} className="rounded-xl border border-white/10 bg-[#13171A] p-3.5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#063F4A] text-lg font-bold text-white">{item.stem}</span>
                    <div className="min-w-0">
                      <p className="font-bold text-white font-bold">{item.stem}{item.element} · 今日主星：{item.tenGod}</p>
                      <p className="text-xs font-bold text-[#C79A54]">{item.headline} · {item.score}/100</p>
                    </div>
                  </div>
                  <p className="mt-2.5 text-xs leading-6 font-medium text-white/75">{item.advice}</p>
                  <p className="mt-2 text-[11px] font-bold text-white font-bold">色：{item.luckyColor} · 方：{item.luckyDirection}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="rounded border border-[#C79A54]/25 bg-[#C79A54]/12 px-4 py-3 text-center text-sm font-semibold tracking-[0.18em] text-[#E8D4A8]">{almanac.footer}</p>
      </div>
    </section>
  );
}

export function TodayFortune({
  currentTier,
  memberProfile,
  points,
  onSpendPoints
}: {
  currentTier: MembershipTier;
  memberProfile: MemberProfile;
  points: number;
  onSpendPoints: (amount: number, source?: string, description?: string) => boolean;
}) {
  const { requestConfirm } = useCreditConfirm();
  const [fortuneTab, setFortuneTab] = useState<"personal" | "almanac">("personal");
  const [aiFortune, setAiFortune] = useState<DailyFortuneResponse | null>(null);
  const [isLoadingFortune, setIsLoadingFortune] = useState(false);
  const [sevenDayUnlocked, setSevenDayUnlocked] = useState(false);
  const activeTier = membershipTiers.find((tier) => tier.id === currentTier) || membershipTiers[1];
  const publicAlmanac = useMemo(() => buildPublicDailyAlmanac(), []);
  const sevenDayItems = useMemo(() => Array.from({ length: 7 }, (_, index) => {
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + index);
    return buildPublicDailyAlmanac(nextDate);
  }), []);
  const matrix = aiFortune?.matrix || buildDailyFortuneMatrix(memberProfile, activeTier.name);
  const dailyScores = [matrix.wealth, matrix.career, matrix.relationship];
  const weatherToneClass =
    matrix.weather.tone === "clear"
      ? "border-[#C79A54]/45 bg-[#C79A54]/12 text-[#C79A54]"
      : matrix.weather.tone === "cloudy"
        ? "border-white/15 bg-white/10 text-[#DDEFF2]"
        : "border-[#E8D4A8]/35 bg-[#E8D4A8]/12 text-[#E8D4A8]";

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

  async function generateDailyFortune() {
    setIsLoadingFortune(true);

    try {
      const accessToken = await getMemberAccessToken();

      if (!accessToken) {
        return;
      }

      const response = await fetch("/api/daily-fortune", {
        method: "POST",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`
        },
        body: JSON.stringify({
          profile: memberProfile,
          memberLevel: activeTier.name
        })
      });
      const data = (await response.json()) as DailyFortuneResponse;
      setAiFortune(data);
    } finally {
      setIsLoadingFortune(false);
    }
  }

  useEffect(() => {
    generateDailyFortune();
  }, [memberProfile.name, memberProfile.birthDate, memberProfile.birthTime, memberProfile.gender, currentTier]);

  useEffect(() => {
    const dateKey = publicAlmanac.date;
    setSevenDayUnlocked(window.localStorage.getItem(`aifengshui-seven-day-${dateKey}`) === "unlocked");
  }, [publicAlmanac.date]);

  async function unlockSevenDayFortune() {
    if (sevenDayUnlocked) return;
    const confirmed = await requestConfirm({
      cost: sevenDayFortuneCost,
      action: "解锁未来 7 天运势预报",
      points
    });
    if (!confirmed) return;
    const ok = onSpendPoints(sevenDayFortuneCost, "seven_day_fortune", "解锁未来 7 天运势预报");
    if (!ok) return;
    window.localStorage.setItem(`aifengshui-seven-day-${publicAlmanac.date}`, "unlocked");
    setSevenDayUnlocked(true);
  }

  return (
    <div className="space-y-4">
      {/* Segmented Switcher: Personal Fortune First */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-white/10 bg-[#0D1012]/90 p-1.5">
        <button
          type="button"
          onClick={() => setFortuneTab("personal")}
          className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
            fortuneTab === "personal"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607] shadow-sm"
              : "text-white/70 hover:text-white"
          }`}
        >
          ✨ 我的今日运势
        </button>
        <button
          type="button"
          onClick={() => setFortuneTab("almanac")}
          className={`min-h-[42px] rounded-xl px-3 py-2 text-xs font-bold transition sm:text-sm ${
            fortuneTab === "almanac"
              ? "bg-gradient-to-r from-[#E8D4A8] to-[#C79A54] text-[#050607] shadow-sm"
              : "text-white/70 hover:text-white"
          }`}
        >
          📅 每日老黄历 · 7天
        </button>
      </div>

      {fortuneTab === "almanac" ? (
        <PublicDailyAlmanacPanel
          almanac={publicAlmanac}
          memberProfile={memberProfile}
          sevenDayItems={sevenDayItems}
          sevenDayUnlocked={sevenDayUnlocked}
          onUnlockSevenDay={unlockSevenDayFortune}
        />
      ) : (
        <section className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
      <div className="rounded border border-white/10 bg-[#063F4A] p-6 text-white shadow-soft">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white/85 font-medium">每日紫微气象站 · {matrix.dateLabel}</p>
            <h2 className="mt-2 text-2xl font-semibold md:text-3xl text-white font-bold">{matrix.headline}</h2>
            <p className="mt-2 text-xs text-white/70 font-medium">
              {memberProfile.name} · {memberProfile.birthDate} · {memberProfile.birthTimeLabel} · {memberProfile.gender} · {matrix.lunarDate}
            </p>
          </div>
          <CalendarDays className="size-9 text-[#C79A54]" />
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-[150px_1fr]">
          <div className="rounded border border-[#C79A54]/35 bg-[#C79A54]/12 p-4">
            <p className="text-xs text-white/85 font-medium">今日评分</p>
            <div className="mt-2 flex items-end gap-2">
              <span className="text-5xl font-semibold leading-none text-[#C79A54] text-white font-bold">{matrix.overall}</span>
              <span className="pb-1 text-sm text-white/85 font-medium">/100</span>
            </div>
            <p className="mt-3 text-xs text-white/62">{matrix.weather.description}</p>
          </div>
          <div className="rounded border border-white/12 bg-white/8 p-4 sm:hidden">
            <p className="text-xs text-white/85 font-medium">今日天气</p>
            <p className="mt-2 text-2xl text-[#C79A54] text-white font-bold">{matrix.weather.label}</p>
            <p className="mt-2 text-xs text-white/85 font-medium">宜：{matrix.yi.slice(0, 2).join("、")}；忌：{matrix.ji.join("、")}。</p>
          </div>
          <div className="rounded border border-white/12 bg-white/8 p-4">
            <div className="grid gap-4">
              {dailyScores.map((item) => (
                <div key={item.key}>
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-semibold text-white">{item.label}</span>
                    <span className="text-[#C79A54] text-white font-bold">{item.score}/100</span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-white/12">
                    <div className="h-2 rounded-full bg-[#C79A54]" style={{ width: `${item.score}%` }} />
                  </div>
                  <p className="mt-1 text-xs text-white/85 font-medium">{item.advice}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {[
            ["今日宜", matrix.yi.join("、")],
            ["今日忌", matrix.ji.join("、")],
            ["吉时", matrix.luckyHour],
            ["避开", matrix.avoidWindow]
          ].map(([label, value]) => (
            <div key={label} className="rounded border border-white/12 bg-white/8 p-4">
              <p className="text-xs text-white/85 font-medium">{label}</p>
              <p className="mt-2 font-semibold text-white font-bold">{value}</p>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <div className="rounded bg-white/8 p-3">
            <Palette className="size-4 text-[#C79A54]" />
            <div className="mt-2 flex items-center gap-2">
              <span className="size-4 rounded-full bg-[#1495A0] text-white font-bold" />
              <p className="text-sm">幸运色：{matrix.luckyColor}</p>
            </div>
          </div>
          <div className="rounded bg-white/8 p-3">
            <TrendingUp className="size-4 text-[#C79A54]" />
            <div className="mt-2 flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-full border border-[#C79A54]/45 text-[10px] text-[#C79A54] text-white font-bold">{matrix.nobleDirection.slice(0, 1)}</span>
              <p className="text-sm">贵人方：{matrix.nobleDirection}</p>
            </div>
          </div>
          <div className="rounded bg-white/8 p-3">
            <Flame className="size-4 text-[#C79A54]" />
            <p className="mt-2 text-sm">吉方：{matrix.luckyDirection}</p>
          </div>
        </div>

        <div className={`mt-5 rounded border p-4 ${weatherToneClass}`}>
          <p className="text-sm font-semibold">今日开运秘方</p>
          <p className="mt-2 text-sm leading-6 text-white/75">{matrix.actionSecret}</p>
          <p className="mt-2 text-xs leading-5 text-white/85 font-medium">今日线索：{matrix.clue}</p>
        </div>

        <div className="mt-6 rounded border border-[#C79A54]/35 bg-[#C79A54]/10 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#C79A54]">底层算法</p>
              <p className="mt-1 text-sm text-white/65">{matrix.method}</p>
            </div>
          <button
            type="button"
              onClick={generateDailyFortune}
              disabled={isLoadingFortune}
              className="rounded bg-[#C79A54] px-4 py-2 text-sm font-semibold text-[#050607] disabled:opacity-60"
            >
              {isLoadingFortune ? "生成中..." : currentTier === "free" ? "刷新今日气象" : "AI 生成今日解读"}
            </button>
          </div>
          <div className="mt-3 rounded bg-white/8 p-3">
            <p className="text-xs text-white/70 font-medium">当前会员权限</p>
            <p className="mt-1 text-sm font-semibold text-white">{activeTier.name} · {activeTier.positioning}</p>
          </div>
          {aiFortune ? (
            <div className="mt-4 rounded bg-white/8 p-4">
              <p className="text-xs text-white/70 font-medium">AI 算力引擎 · {aiFortune.model}{aiFortune.fallbackUsed ? " · fallback" : ""}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-white/78">{aiFortune.reading}</p>
              {currentTier === "free" ? <p className="mt-3 text-xs leading-5 text-[#E8D4A8]">{matrix.upgradeHint}</p> : null}
            </div>
          ) : null}
        </div>
      </div>

      <div className="grid gap-5">
        <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E8D4A8]">Daily Signals</p>
              <h3 className="mt-2 text-xl font-bold text-white">今日评分来源</h3>
            </div>
            <StatusPill>{matrix.weather.label}</StatusPill>
          </div>
          <div className="mt-4 grid gap-3">
            {dailyScores.map((item) => (
              <div key={item.key} className="rounded-xl border border-white/10 bg-[#13171A] p-3.5 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-white text-base">{item.palace}</p>
                  <span className="rounded-md border border-[#C79A54]/30 bg-[#C79A54]/15 px-2.5 py-1 text-xs font-bold text-[#E8D4A8]">{item.score}</span>
                </div>
                <p className="mt-1.5 text-xs leading-6 font-medium text-white/90">{item.signals.join(" / ")}</p>
                <p className="mt-1.5 text-xs font-bold text-[#E8D4A8]">风险：{item.risks.join("、")}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-5 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/60">连续签到</p>
              <p className="mt-2 text-4xl font-bold text-white font-bold">7 天</p>
            </div>
            <span className="grid size-11 place-items-center rounded-xl bg-[#C79A54]/15 text-[#C79A54] text-white font-bold">
              <Sparkles className="size-5" />
            </span>
          </div>
          <div className="mt-5 grid grid-cols-7 gap-1">
            {["一", "二", "三", "四", "五", "六", "日"].map((day) => (
              <div key={day} className="grid aspect-square place-items-center rounded-lg bg-[#063F4A] text-xs font-bold text-white shadow-xs">
                {day}
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs leading-6 font-medium text-white/75">保持 14 天可解锁一次免费深度分析。</p>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">今日开运任务</h2>
            <span className="rounded-md border border-white/10 bg-[#13171A] px-2.5 py-1 text-xs font-bold text-[#E8D4A8]">3 / 3</span>
          </div>
          <div className="grid gap-3">
            {dailyRituals.map((item) => (
              <div key={item.title} className="flex gap-3 rounded-xl border border-white/10 bg-[#13171A] p-3.5 shadow-xs">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-[#E8D4A8]" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-white text-sm">{item.title}</p>
                    <span className="shrink-0 rounded-md border border-white/10 bg-[#0D1012]/90 px-2.5 py-1 text-xs font-bold text-[#E8D4A8] shadow-xs">{item.reward}</span>
                  </div>
                  <p className="mt-1 text-xs leading-5 font-medium text-white/75">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#0D1012]/90 p-5 shadow-xs">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-white">最近洞察</h2>
            <span className="rounded-md border border-white/10 bg-[#13171A] px-2.5 py-1 text-xs font-bold text-[#E8D4A8]">AI 总结</span>
          </div>
          <div className="grid gap-3">
            {recentInsights.map((item) => (
              <div key={item.title} className="rounded-xl border border-white/10 bg-[#13171A] p-3.5 shadow-xs">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-white text-base">{item.title}</p>
                  <span className="rounded-md border border-[#C79A54]/30 bg-[#C79A54]/15 px-2.5 py-1 text-xs font-bold text-[#E8D4A8]">{item.tag}</span>
                </div>
                <p className="mt-2 text-xs leading-6 font-medium text-white/75">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
      )}
    </div>
  );
}

