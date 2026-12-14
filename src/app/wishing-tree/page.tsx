"use client";

import { useState } from "react";
import { Lock, Send } from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import type { WishItem } from "@/types/domain";

const CATEGORIES: WishItem["category"][] = ["姻缘", "平安", "事业", "家宅"];

export default function WishingTreePage() {
  const wishes = useDemoStore((s) => s.wishes);
  const addWish = useDemoStore((s) => s.addWish);

  const [content, setContent] = useState("");
  const [category, setCategory] = useState<WishItem["category"]>("姻缘");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    addWish(content, category);
    setContent("");
  };

  return (
    <MemberShell>
      <SubPageHeader title="姻缘祈愿树" backHref="/home" />
      <div className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        <section className="relative overflow-hidden rounded-[24px] border border-brand-primary bg-gradient-to-b from-[#E6FBFE] to-[#DDF9FC] p-5 text-center shadow-hero">
          <div className="mx-auto h-56 w-56 animate-float-gentle">
            <img
              src="/assets/mascots/wishing-tree-3d.svg"
              alt="3D 粉色姻缘树"
              className="h-full w-full object-contain"
            />
          </div>
          <h1 className="font-serif text-xl font-bold text-fujing-text">轻挂红牌 · 静心祈愿</h1>
          <p className="mt-1 text-xs text-fujing-textSecondary">
            所有祈愿记录默认仅本人私人可见，传统文化祈福互动体验。
          </p>
        </section>

        <form onSubmit={handleSubmit} className="fujing-card space-y-3 p-4">
          <div className="flex gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`rounded-full px-3.5 py-1 text-xs font-semibold ${
                  category === c
                    ? "bg-[#D9535F] text-white"
                    : "bg-fujing-surfaceSecondary text-fujing-textSecondary"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="写下你的心愿..."
            className="w-full rounded-2xl border border-fujing-border bg-fujing-bg p-3 text-sm text-fujing-text outline-none focus:border-brand-dark"
          />
          <button
            type="submit"
            className="fujing-btn-gradient inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-2xl text-sm font-semibold text-white"
          >
            <Send className="h-4 w-4" />
            挂上祈愿牌
          </button>
        </form>

        <section className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 font-serif text-base font-semibold text-fujing-text">
            <Lock className="h-4 w-4 text-brand-dark" /> 我的私密祈愿记录
          </h2>
          {wishes.map((w) => (
            <div key={w.id} className="fujing-card flex items-start justify-between gap-3 p-4">
              <div>
                <span className="rounded-full bg-[#FFEBF2] px-2.5 py-0.5 text-[10px] font-semibold text-[#B6486E]">
                  {w.category}
                </span>
                <p className="mt-2 text-sm text-fujing-text">{w.content}</p>
                <div className="mt-1 text-[11px] text-fujing-textMuted">{w.createdAt} · 仅自己可见</div>
              </div>
            </div>
          ))}
        </section>
      </div>
    </MemberShell>
  );
}
