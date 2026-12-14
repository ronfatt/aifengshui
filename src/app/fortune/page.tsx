"use client";

import Link from "next/link";
import { CalendarCheck, CheckCircle2, Sparkles, XCircle } from "lucide-react";
import { TODAY_FORTUNE } from "@/data/mock/demo-seed";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";

export default function FortunePage() {
  return (
    <MemberShell>
      <SubPageHeader title="每日运势" backHref="/home" />
      <div className="space-y-4 px-4 pt-4 lg:px-8">
        <section className="relative overflow-hidden rounded-[24px] border border-brand-primary p-6 shadow-hero">
          <img
            src="/assets/landscape/hero-ink-cyan.svg"
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="relative z-10 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-fujing-textSecondary">
                {TODAY_FORTUNE.dateSolar}
              </div>
              <div className="text-xs text-fujing-btn">{TODAY_FORTUNE.dateLunar}</div>
              <h1 className="mt-2 font-calligraphy text-5xl text-fujing-text">
                {TODAY_FORTUNE.theme}
              </h1>
              <div className="mt-2 flex flex-wrap gap-2 text-xs">
                <span className="rounded-full bg-white/85 px-3 py-1 font-semibold text-fujing-btn">
                  关键词：{TODAY_FORTUNE.keyword}
                </span>
                <span className="rounded-full bg-white/85 px-3 py-1 font-medium text-fujing-textSecondary">
                  幸运色：{TODAY_FORTUNE.luckyColor}
                </span>
              </div>
            </div>
            <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-full border-4 border-white bg-white/85 shadow-card">
              <span className="tabular-nums font-inter text-2xl font-bold text-fujing-btn">
                {TODAY_FORTUNE.overallScore}
              </span>
              <span className="text-[10px] text-fujing-textMuted">综合指数</span>
            </div>
          </div>
        </section>

        {/* Dimensions */}
        <section className="grid gap-3 sm:grid-cols-2">
          {TODAY_FORTUNE.dimensions.map((d) => (
            <div key={d.label} className="fujing-card p-4">
              <div className="flex items-center justify-between">
                <span className="font-serif text-sm font-semibold text-fujing-text">{d.label}</span>
                <span className="tabular-nums font-inter text-sm font-bold text-fujing-btn">
                  {d.score} 分
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-light">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-dark to-fujing-btn"
                  style={{ width: `${d.score}%` }}
                />
              </div>
              <p className="mt-2 text-xs leading-relaxed text-fujing-textSecondary">{d.note}</p>
            </div>
          ))}
        </section>

        {/* 宜 / 忌 */}
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="fujing-card p-4">
            <div className="flex items-center gap-1.5 font-serif text-sm font-semibold text-fujing-success">
              <CheckCircle2 className="h-4 w-4" /> 今日宜
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {TODAY_FORTUNE.suitable.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-fujing-success/10 px-3 py-1 text-xs font-medium text-fujing-success"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>

          <div className="fujing-card p-4">
            <div className="flex items-center gap-1.5 font-serif text-sm font-semibold text-fujing-danger">
              <XCircle className="h-4 w-4" /> 今日忌
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {TODAY_FORTUNE.avoid.map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-fujing-danger/10 px-3 py-1 text-xs font-medium text-fujing-danger"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        <div className="flex gap-2.5">
          <Link
            href="/check-in"
            className="fujing-btn-gradient flex flex-1 items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-white"
          >
            <CalendarCheck className="h-4 w-4" />
            去每日签到领福气值
          </Link>
          <Link
            href="/fortune-god"
            className="fujing-card flex flex-1 items-center justify-center gap-2 py-3 text-sm font-semibold text-fujing-btn"
          >
            <Sparkles className="h-4 w-4 text-fujing-gold" />
            领取财神祝福卡
          </Link>
        </div>
      </div>
    </MemberShell>
  );
}
