"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoStore } from "@/store/useDemoStore";

export default function OnboardingPage() {
  const router = useRouter();
  const updateMemberProfile = useDemoStore((s) => s.updateMemberProfile);
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("Kuala Lumpur, Malaysia");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateMemberProfile({ birthDate, birthTime, birthPlace });
    router.push("/home");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <form onSubmit={handleSave} className="fujing-card w-full max-w-md space-y-4 p-6">
        <h1 className="font-serif text-xl font-bold text-fujing-text">完善东方运势资料（可选）</h1>
        <p className="text-xs text-fujing-textSecondary">
          填写出生日期与地点可获得更贴合的每日运势与文化推荐，您也可以随时跳过直接购物。
        </p>
        <input
          type="date"
          value={birthDate}
          onChange={(e) => setBirthDate(e.target.value)}
          className="h-11 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-sm"
        />
        <input
          type="time"
          value={birthTime}
          onChange={(e) => setBirthTime(e.target.value)}
          className="h-11 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-sm"
        />
        <input
          value={birthPlace}
          onChange={(e) => setBirthPlace(e.target.value)}
          placeholder="出生地点"
          className="h-11 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-sm"
        />
        <button
          type="submit"
          className="fujing-btn-gradient w-full rounded-2xl py-3 text-sm font-semibold text-white"
        >
          保存并进入福境
        </button>
        <Link
          href="/home"
          className="block text-center text-xs font-medium text-fujing-textMuted hover:text-fujing-btn"
        >
          暂时跳过，直接体验
        </Link>
      </form>
    </div>
  );
}
