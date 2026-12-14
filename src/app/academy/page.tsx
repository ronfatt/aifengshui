"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronRight, Clock, MapPin, Users } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { CloudSectionTitle } from "@/components/shared/OrientalMotifs";
import { useDemoStore } from "@/store/useDemoStore";
import type { CourseFormat } from "@/types/domain";
import { formatRMCompact } from "@/utils/format";

const TABS: ("全部" | CourseFormat)[] = ["全部", "线上课", "实体课", "直播课"];

export default function AcademyPage() {
  const courses = useDemoStore((s) => s.courses);
  const [activeTab, setActiveTab] = useState<"全部" | CourseFormat>("全部");

  const featuredCourse = courses.find((c) => c.featured) || courses[0];
  const filteredCourses = useMemo(() => {
    return courses.filter((c) => (activeTab === "全部" ? true : c.format === activeTab));
  }, [courses, activeTab]);

  return (
    <MemberShell>
      <div className="space-y-5 px-4 pt-4 safe-top lg:px-8 lg:pt-6">
        {/* Header */}
        <header className="flex items-center justify-between">
          <h1 className="font-serif text-2xl font-bold text-fujing-text">课程学院</h1>
          <Link
            href="/my-courses"
            className="inline-flex items-center gap-1 rounded-full border border-fujing-border bg-white px-3.5 py-2 text-xs font-semibold text-fujing-btn shadow-card"
          >
            我的课程
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </header>

        {/* Category Tabs */}
        <div className="flex gap-2 overflow-x-auto no-scrollbar">
          {TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  active
                    ? "fujing-btn-gradient text-white shadow-sm"
                    : "border border-fujing-border bg-white text-fujing-textSecondary"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        {/* Featured Course Card */}
        {featuredCourse && (
          <section className="fujing-card overflow-hidden">
            <div className="relative">
              <img
                src={featuredCourse.cover}
                alt={featuredCourse.title}
                className="h-48 w-full object-cover sm:h-56"
              />
              <span className="absolute left-3.5 top-3.5 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-fujing-btn shadow-sm">
                主推 · {featuredCourse.format}
              </span>
            </div>
            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-fujing-text">
                    {featuredCourse.title}
                  </h2>
                  <p className="mt-1 text-xs text-fujing-textSecondary">
                    {featuredCourse.summary}
                  </p>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-3 text-xs text-fujing-textSecondary">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5 text-brand-dark" />
                  {featuredCourse.dateLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-brand-dark" />
                  {featuredCourse.timeLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-brand-dark" />
                  {featuredCourse.location}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Users className="h-3.5 w-3.5 text-brand-dark" />
                  余位 {featuredCourse.seatsLeft}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-fujing-border/70 pt-4">
                <div>
                  <span className="tabular-nums font-inter text-2xl font-bold text-fujing-btn">
                    {formatRMCompact(featuredCourse.priceSen)}
                  </span>
                  <span className="ml-2 text-xs font-medium text-fujing-warning">
                    VIP {formatRMCompact(featuredCourse.memberPriceSen)}
                  </span>
                </div>
                <Link
                  href={`/academy/course/${featuredCourse.slug}`}
                  className="fujing-btn-gradient inline-flex min-h-[44px] items-center justify-center rounded-2xl px-6 text-sm font-semibold text-white shadow-sm transition active:scale-95"
                >
                  立即报名
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* Popular Courses List */}
        <section className="space-y-3">
          <CloudSectionTitle title="热门课程" />
          <div className="grid gap-3 md:grid-cols-2">
            {filteredCourses.map((course) => (
              <Link
                key={course.id}
                href={`/academy/course/${course.slug}`}
                className="fujing-card flex min-w-0 items-center gap-3 overflow-hidden p-3 transition hover:border-brand-dark/40"
              >
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl">
                  <img
                    src={course.cover}
                    alt={course.title}
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-fujing-btn">
                    {course.format}
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-between">
                  <div>
                    <h3 className="truncate font-serif text-[15px] font-bold text-fujing-text">
                      {course.title}
                    </h3>
                    <p className="mt-1 truncate text-xs text-fujing-textMuted">
                      {course.instructor} · {course.dateLabel}
                    </p>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="tabular-nums font-inter text-base font-bold text-fujing-btn">
                      {formatRMCompact(course.priceSen)}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-fujing-btn">
                      查看详情 &gt;
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </MemberShell>
  );
}
