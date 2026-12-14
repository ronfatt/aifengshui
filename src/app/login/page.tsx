"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { useDemoStore } from "@/store/useDemoStore";
import type { DemoIdentityPreset } from "@/types/domain";

export default function LoginPage() {
  const router = useRouter();
  const loginDemo = useDemoStore((s) => s.loginDemo);
  const [account, setAccount] = useState("ronnie@fujing.my");
  const [password, setPassword] = useState("demo123456");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginDemo("promoter");
    router.push("/home");
  };

  const quickLogin = (preset: DemoIdentityPreset) => {
    loginDemo(preset);
    router.push("/home");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-fujing-bg px-4 py-10">
      <img
        src="/assets/landscape/hero-ink-cyan.svg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-80"
      />

      <div className="fujing-glass relative z-10 w-full max-w-md rounded-[28px] p-7 shadow-hero">
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/brand/logo.jpg"
            alt={BRAND_CONFIG.fullName}
            className="h-14 w-14 rounded-2xl object-cover shadow-card"
          />
          <h1 className="mt-3 font-serif text-2xl font-bold text-fujing-text">
            {BRAND_CONFIG.fullName}
          </h1>
          <p className="mt-1 text-xs text-fujing-textSecondary">{BRAND_CONFIG.taglineZh}</p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-medium text-fujing-textSecondary">
              电子邮箱 / 手机号码（Demo）
            </label>
            <input
              required
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm text-fujing-text outline-none focus:border-brand-dark"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-fujing-textSecondary">
              密码（请勿输入真实密码）
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm text-fujing-text outline-none focus:border-brand-dark"
            />
          </div>

          <button
            type="submit"
            className="fujing-btn-gradient min-h-[48px] w-full rounded-2xl text-sm font-semibold text-white shadow-sm"
          >
            登录福境会员中心
          </button>
        </form>

        {/* Quick Demo Identity Presets */}
        <div className="mt-5 border-t border-fujing-border/70 pt-4">
          <div className="text-center text-[11px] font-medium text-fujing-textMuted">
            Phase 1 快速体验身份
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => quickLogin("customer")}
              className="rounded-xl border border-fujing-border bg-white/90 py-2 text-xs font-semibold text-fujing-text hover:border-brand-dark"
            >
              体验普通会员
            </button>
            <button
              type="button"
              onClick={() => quickLogin("vip")}
              className="rounded-xl border border-fujing-border bg-white/90 py-2 text-xs font-semibold text-fujing-warning hover:border-brand-dark"
            >
              体验VIP会员
            </button>
            <button
              type="button"
              onClick={() => quickLogin("promoter")}
              className="rounded-xl border border-fujing-btn bg-brand-light py-2 text-xs font-semibold text-fujing-btn"
            >
              体验推广会员
            </button>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between text-xs text-fujing-textSecondary">
          <Link href="/register" className="font-semibold text-fujing-btn">
            新会员注册
          </Link>
          <Link href="/forgot-password" className="hover:text-fujing-btn">
            忘记密码？
          </Link>
        </div>
      </div>
    </div>
  );
}
