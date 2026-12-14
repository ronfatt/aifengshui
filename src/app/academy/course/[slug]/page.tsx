"use client";

import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, CheckCircle2, Clock, MapPin, Users } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact } from "@/utils/format";

export default function CourseDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const courses = useDemoStore((s) => s.courses);
  const member = useDemoStore((s) => s.member);
  const enrollCourse = useDemoStore((s) => s.enrollCourse);

  const course = courses.find((c) => c.slug === slug);
  const [modalOpen, setModalOpen] = useState(false);
  const [attendeeName, setAttendeeName] = useState(member.name);
  const [attendeePhone, setAttendeePhone] = useState(member.phone);

  if (!course) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="课程详情" backHref="/academy" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该课程。</div>
      </div>
    );
  }

  const handleConfirmEnroll = (e: React.FormEvent) => {
    e.preventDefault();
    const res = enrollCourse({
      courseId: course.id,
      sessionLabel: `${course.dateLabel} ${course.timeLabel} · ${course.location}`,
      attendeeName,
      attendeePhone
    });
    if (res.ok && res.enrollmentId) {
      setModalOpen(false);
      router.push(`/my-courses/${res.enrollmentId}`);
    }
  };

  return (
    <div className="min-h-screen bg-fujing-bg pb-24">
      <SubPageHeader title="课程详情" backHref="/academy" />

      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-4">
        <div className="fujing-card overflow-hidden">
          <img src={course.cover} alt={course.title} className="h-52 w-full object-cover sm:h-64" />
          <div className="p-5">
            <span className="rounded-full bg-brand-light px-3 py-1 text-xs font-semibold text-fujing-btn">
              {course.format}
            </span>
            <h1 className="mt-3 font-serif text-2xl font-bold text-fujing-text">{course.title}</h1>
            <p className="mt-2 text-sm leading-relaxed text-fujing-textSecondary">{course.summary}</p>

            <div className="mt-4 grid gap-2 text-xs text-fujing-textSecondary sm:grid-cols-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-brand-dark" /> 日期：{course.dateLabel}
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand-dark" /> 时间：{course.timeLabel}
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-dark" /> 地点：{course.location}
              </div>
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-brand-dark" /> 剩余名额：{course.seatsLeft} 位
              </div>
            </div>
          </div>
        </div>

        <div className="fujing-card space-y-3 p-5">
          <h2 className="font-serif text-base font-semibold text-fujing-text">
            授课讲师 · {course.instructor}
          </h2>
          <p className="text-xs leading-relaxed text-fujing-textSecondary">{course.instructorBio}</p>
        </div>

        <div className="fujing-card space-y-3 p-5">
          <h2 className="font-serif text-base font-semibold text-fujing-text">学习目标</h2>
          <ul className="space-y-2 text-xs text-fujing-textSecondary">
            {course.objectives.map((obj) => (
              <li key={obj} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-fujing-success" />
                <span>{obj}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="fujing-card space-y-2.5 p-5">
          <h2 className="font-serif text-base font-semibold text-fujing-text">课程大纲</h2>
          {course.syllabus.map((item) => (
            <div
              key={item}
              className="rounded-xl bg-fujing-surfaceSecondary px-3.5 py-2.5 text-xs font-medium text-fujing-text"
            >
              {item}
            </div>
          ))}
          <p className="pt-2 text-[11px] text-fujing-textMuted">
            报名截止：{course.deadline} · 退款说明：{course.refundNote}
          </p>
        </div>
      </main>

      {/* Bottom Fixed Enroll Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-fujing-border bg-white/95 p-3.5 backdrop-blur-md safe-bottom">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <div className="tabular-nums font-inter text-xl font-bold text-fujing-btn">
              {formatRMCompact(course.priceSen)}
            </div>
            <div className="text-[11px] text-fujing-warning">
              VIP 专享 {formatRMCompact(course.memberPriceSen)}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="fujing-btn-gradient min-h-[48px] rounded-2xl px-8 text-sm font-semibold text-white shadow-sm"
          >
            立即报名
          </button>
        </div>
      </div>

      {/* Enrollment Sheet */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-fujing-text/35 sm:items-center sm:p-4"
          onClick={() => setModalOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={handleConfirmEnroll}
            className="w-full max-w-md space-y-4 rounded-t-[26px] bg-white p-6 shadow-hero sm:rounded-[26px]"
          >
            <h3 className="font-serif text-lg font-bold text-fujing-text">确认报名信息（DEMO）</h3>
            <div className="rounded-xl bg-fujing-surfaceSecondary p-3 text-xs text-fujing-textSecondary">
              场次：{course.dateLabel} {course.timeLabel} · {course.location}
            </div>
            <div className="space-y-3">
              <input
                required
                value={attendeeName}
                onChange={(e) => setAttendeeName(e.target.value)}
                placeholder="学员姓名"
                className="h-11 w-full rounded-xl border border-fujing-border px-3 text-sm text-fujing-text"
              />
              <input
                required
                value={attendeePhone}
                onChange={(e) => setAttendeePhone(e.target.value)}
                placeholder="联系手机 / WhatsApp"
                className="h-11 w-full rounded-xl border border-fujing-border px-3 text-sm text-fujing-text"
              />
            </div>
            <p className="text-[11px] text-fujing-warning">
              DEMO MODE：点击确认将模拟报名成功并生成电子入场券，无真实扣款。
            </p>
            <div className="flex gap-2.5">
              <button
                type="submit"
                className="fujing-btn-gradient flex-1 rounded-2xl py-3 text-sm font-semibold text-white"
              >
                模拟付款并生成入场券
              </button>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-2xl border border-fujing-border px-4 text-xs text-fujing-textSecondary"
              >
                取消
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
