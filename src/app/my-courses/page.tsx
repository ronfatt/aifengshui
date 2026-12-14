"use client";

import { useState } from "react";
import Link from "next/link";
import { Play, Ticket } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

const TABS = ["全部", "学习中", "已报名", "即将开始", "已完成"] as const;

export default function MyCoursesPage() {
  const enrolledCourses = useDemoStore((s) => s.enrolledCourses);
  const courses = useDemoStore((s) => s.courses);
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("全部");

  const list = enrolledCourses.filter((e) =>
    activeTab === "全部" ? true : e.status === activeTab
  );

  return (
    <MemberShell>
      <SubPageHeader title="我的课程" backHref="/academy" />
      <div className="space-y-4 px-4 pt-4 lg:px-8">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setActiveTab(t)}
              className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold ${
                activeTab === t
                  ? "fujing-btn-gradient text-white"
                  : "border border-fujing-border bg-white text-fujing-textSecondary"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="fujing-card py-14 text-center text-xs text-fujing-textMuted">
            暂无该状态课程，去课程学院看看吧。
          </div>
        ) : (
          <div className="space-y-3">
            {list.map((enr) => {
              const course = courses.find((c) => c.id === enr.courseId);
              if (!course) return null;
              return (
                <div key={enr.id} className="fujing-card p-4">
                  <div className="flex gap-3.5">
                    <img
                      src={course.cover}
                      alt={course.title}
                      className="h-20 w-28 shrink-0 rounded-2xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="truncate font-serif text-base font-semibold text-fujing-text">
                          {course.title}
                        </h3>
                        <span className="rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-semibold text-fujing-btn">
                          {enr.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-fujing-textMuted">{enr.sessionLabel}</p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-brand-light">
                        <div
                          className="h-full rounded-full bg-fujing-btn"
                          style={{ width: `${enr.progressPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2 border-t border-fujing-border/60 pt-3">
                    <Link
                      href={`/my-courses/${enr.id}`}
                      className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-fujing-border bg-fujing-surfaceSecondary py-2 text-xs font-semibold text-fujing-btn"
                    >
                      <Ticket className="h-3.5 w-3.5" />
                      电子入场券
                    </Link>
                    <Link
                      href={`/my-courses/${enr.id}/learn`}
                      className="fujing-btn-gradient flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold text-white"
                    >
                      <Play className="h-3.5 w-3.5" />
                      进入学习 ({enr.progressPct}%)
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </MemberShell>
  );
}
