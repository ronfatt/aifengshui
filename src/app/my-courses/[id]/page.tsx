"use client";

import { use } from "react";
import Link from "next/link";
import { MapPin, Play } from "lucide-react";
import { QrCodeCanvas } from "@/components/shared/QrCodeCanvas";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

export default function MyCourseTicketPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const enrolled = useDemoStore((s) => s.enrolledCourses.find((e) => e.id === id));
  const course = useDemoStore((s) => s.courses.find((c) => c.id === enrolled?.courseId));

  if (!enrolled || !course) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="课程凭证" backHref="/my-courses" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该报名记录。</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="电子入场券" backHref="/my-courses" />
      <main className="mx-auto max-w-md space-y-4 px-4 pt-5">
        <div className="fujing-card overflow-hidden">
          <div className="fujing-primary-gradient p-5 text-fujing-text">
            <span className="rounded-full bg-white/85 px-3 py-0.5 text-[11px] font-semibold text-fujing-btn">
              {course.format} · {enrolled.status}
            </span>
            <h1 className="mt-2 font-serif text-xl font-bold">{course.title}</h1>
            <p className="mt-1 text-xs text-fujing-textSecondary">{enrolled.sessionLabel}</p>
          </div>
          <div className="flex flex-col items-center p-6 text-center">
            <QrCodeCanvas value={`FUJING-TICKET:${enrolled.ticketNo}`} size={180} />
            <div className="mt-3 font-inter text-sm font-bold tracking-wider text-fujing-btn">
              {enrolled.ticketNo}
            </div>
            <p className="mt-1 text-xs text-fujing-textMuted">
              学员：{enrolled.attendeeName} · {enrolled.attendeePhone}
            </p>
            <div className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-fujing-surfaceSecondary py-2.5 text-xs text-fujing-textSecondary">
              <MapPin className="h-4 w-4 text-brand-dark" />
              {course.location}
            </div>
            <Link
              href={`/my-courses/${enrolled.id}/learn`}
              className="fujing-btn-gradient mt-4 inline-flex w-full items-center justify-center gap-2 rounded-2xl py-3 text-sm font-semibold text-white"
            >
              <Play className="h-4 w-4" />
              进入线上学习与讲义
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
