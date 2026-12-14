"use client";

import { use, useState } from "react";
import { CheckCircle2, Circle, Download } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

export default function CourseLearnPage({
  params
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const enrolled = useDemoStore((s) => s.enrolledCourses.find((e) => e.id === id));
  const course = useDemoStore((s) => s.courses.find((c) => c.id === enrolled?.courseId));
  const toggleComplete = useDemoStore((s) => s.toggleCourseChapterComplete);
  const showToast = useDemoStore((s) => s.showToast);

  const chapters = course?.chapters || [];
  const [activeChapterId, setActiveChapterId] = useState(chapters[0]?.id || "");
  const activeChapter = chapters.find((c) => c.id === activeChapterId) || chapters[0];

  if (!enrolled || !course) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="课程学习" backHref="/my-courses" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该课程。</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title={course.title} backHref="/my-courses" />

      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-4">
        {/* Real Playable HTML5 Demo Video Player */}
        <div className="fujing-card overflow-hidden">
          {activeChapter ? (
            <video
              key={activeChapter.id}
              controls
              playsInline
              poster={course.cover}
              className="aspect-video w-full bg-[#07384C]"
              src={activeChapter.videoUrl}
            >
              您的浏览器不支持视频播放。
            </video>
          ) : (
            <div className="flex aspect-video items-center justify-center bg-brand-light text-sm text-fujing-textSecondary">
              实体课配套讲义已开放，可于开课现场签到学习。
            </div>
          )}
          <div className="p-4">
            <div className="flex items-center justify-between">
              <h1 className="font-serif text-base font-bold text-fujing-text">
                {activeChapter?.title || course.title}
              </h1>
              <span className="text-xs font-semibold text-fujing-btn">
                进度 {enrolled.progressPct}%
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-brand-light">
              <div
                className="h-full rounded-full bg-fujing-btn transition-all"
                style={{ width: `${enrolled.progressPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* Chapters */}
        <div className="fujing-card p-4 space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-base font-semibold text-fujing-text">章节目录</h2>
            <button
              type="button"
              onClick={() => showToast("课程电子讲义（Demo）已开始下载")}
              className="inline-flex items-center gap-1 text-xs font-semibold text-fujing-btn"
            >
              <Download className="h-3.5 w-3.5" />
              下载讲义
            </button>
          </div>
          {chapters.length === 0 ? (
            <p className="py-4 text-xs text-fujing-textMuted">本课程为线下实体精修课，请凭入场券现场参与。</p>
          ) : (
            chapters.map((ch) => {
              const done = enrolled.completedChapterIds.includes(ch.id);
              const isCurrent = activeChapter?.id === ch.id;
              return (
                <div
                  key={ch.id}
                  className={`flex items-center justify-between gap-3 rounded-xl border p-3 transition ${
                    isCurrent
                      ? "border-fujing-btn bg-brand-light/60"
                      : "border-fujing-border/60 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setActiveChapterId(ch.id)}
                    className="flex-1 text-left"
                  >
                    <div className="text-xs font-semibold text-fujing-text">{ch.title}</div>
                    <div className="mt-0.5 text-[11px] text-fujing-textMuted">{ch.duration}</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleComplete(enrolled.id, ch.id)}
                    aria-label="标记完成"
                    className="text-fujing-btn"
                  >
                    {done ? (
                      <CheckCircle2 className="h-5 w-5 text-fujing-success" />
                    ) : (
                      <Circle className="h-5 w-5 text-fujing-textMuted" />
                    )}
                  </button>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
