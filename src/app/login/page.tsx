"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, Mail, Sparkles } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { getBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useDemoStore } from "@/store/useDemoStore";

export default function LoginPage() {
  const router = useRouter();
  const loginDemo = useDemoStore((s) => s.loginDemo);
  const updateMemberProfile = useDemoStore((s) => s.updateMemberProfile);
  const showToast = useDemoStore((s) => s.showToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function checkExistingSession() {
      const supabase = getBrowserSupabaseClient();
      if (!supabase) {
        if (mounted) setCheckingSession(false);
        return;
      }
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (session?.user && mounted) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .maybeSingle();

        const p = profile as {
          member_no?: string;
          full_name?: string;
          display_name?: string;
          email?: string;
          phone?: string | null;
          membership_tier?: "FREE" | "VIP" | "PREMIUM";
          promoter_active?: boolean;
          referral_code?: string;
          points_balance?: number;
        } | null;

        updateMemberProfile({
          id: session.user.id,
          memberNo: p?.member_no || "10086",
          name: p?.full_name || session.user.email?.split("@")[0] || "会员",
          displayName: p?.display_name || p?.full_name || session.user.email?.split("@")[0] || "会员",
          email: p?.email || session.user.email || "",
          phone: p?.phone || "",
          membershipTier: p?.membership_tier || "VIP",
          promoterActive: p?.promoter_active ?? true,
          referralCode: p?.referral_code || `YX${session.user.id.slice(0, 6).toUpperCase()}`,
          points: p?.points_balance ?? 0
        });
        router.replace("/home");
        return;
      }
      if (mounted) setCheckingSession(false);
    }
    checkExistingSession();
    return () => {
      mounted = false;
    };
  }, [router, updateMemberProfile]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const supabase = getBrowserSupabaseClient();
      if (supabase && isSupabaseConfigured) {
        const { data, error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (signInError || !data.user) {
          setError(
            signInError?.message === "Invalid login credentials"
              ? "账号或密码错误，请核对您的会员邮箱与密码。"
              : signInError?.message || "登录失败，请稍后重试。"
          );
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", data.user.id)
          .maybeSingle();

        const p = profile as {
          member_no?: string;
          full_name?: string;
          display_name?: string;
          email?: string;
          phone?: string | null;
          membership_tier?: "FREE" | "VIP" | "PREMIUM";
          promoter_active?: boolean;
          referral_code?: string;
          points_balance?: number;
        } | null;

        updateMemberProfile({
          id: data.user.id,
          memberNo: p?.member_no || "10086",
          name: p?.full_name || data.user.email?.split("@")[0] || "会员",
          displayName: p?.display_name || p?.full_name || data.user.email?.split("@")[0] || "会员",
          email: p?.email || data.user.email || "",
          phone: p?.phone || "",
          membershipTier: p?.membership_tier || "VIP",
          promoterActive: p?.promoter_active ?? true,
          referralCode: p?.referral_code || `YX${data.user.id.slice(0, 6).toUpperCase()}`,
          points: p?.points_balance ?? 0
        });

        showToast("欢迎回来！已成功登录会员账号");
        router.replace("/home");
        return;
      }

      // Local fallback when Supabase env is not set
      loginDemo("promoter");
      router.replace("/home");
    } finally {
      setLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-fujing-bg text-sm text-fujing-textSecondary">
        正在验证会员登录状态...
      </div>
    );
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-fujing-bg px-4 py-10">
      <img
        src="/assets/landscape/hero-ink-cyan.svg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-85"
      />

      <div className="fujing-glass relative z-10 w-full max-w-md rounded-[28px] p-7 shadow-hero">
        <div className="flex flex-col items-center text-center">
          <img
            src="/assets/brand/logo.jpg"
            alt={BRAND_CONFIG.fullName}
            className="h-16 w-16 rounded-2xl object-cover shadow-card ring-2 ring-white"
          />
          <h1 className="mt-3.5 font-serif text-2xl font-bold text-fujing-text">
            {BRAND_CONFIG.nameZh}
          </h1>
          <p className="mt-0.5 font-inter text-[11px] font-medium tracking-wide text-brand-dark">
            {BRAND_CONFIG.nameEn}
          </p>
          <p className="mt-1.5 text-xs text-fujing-textSecondary">
            请使用您的会员邮箱与密码登录（支持原有会员账号直接登录）
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-6 space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-fujing-textSecondary">
              会员电子邮箱
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-fujing-textMuted" />
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="请输入您的注册邮箱"
                className="h-12 w-full rounded-2xl border border-fujing-border bg-white/95 pl-10 pr-4 text-sm text-fujing-text outline-none focus:border-brand-dark"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-fujing-textSecondary">
              登录密码
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-fujing-textMuted" />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="请输入登录密码"
                className="h-12 w-full rounded-2xl border border-fujing-border bg-white/95 pl-10 pr-4 text-sm text-fujing-text outline-none focus:border-brand-dark"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-2xl border border-fujing-danger/30 bg-fujing-danger/10 px-4 py-2.5 text-xs font-medium text-fujing-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="fujing-btn-gradient min-h-[48px] w-full rounded-2xl text-sm font-semibold text-white shadow-sm transition active:scale-95 disabled:opacity-60"
          >
            {loading ? "登录验证中..." : "立即登录会员中心"}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-fujing-textSecondary">
          <Link href="/register" className="font-semibold text-fujing-btn hover:underline">
            新会员注册
          </Link>
          <Link href="/forgot-password" className="hover:text-fujing-btn">
            忘记密码？
          </Link>
        </div>

        {process.env.NEXT_PUBLIC_APP_MODE !== "production" && (
          <div className="mt-5 border-t border-fujing-border/70 pt-4 text-center">
            <Link
              href="/demo"
              className="inline-flex items-center gap-1.5 rounded-full border border-brand-primary/70 bg-brand-light/70 px-4 py-2 text-xs font-semibold text-fujing-btn transition hover:bg-brand-light"
            >
              <Sparkles className="h-3.5 w-3.5 text-fujing-gold" />
              免登录快速体验（5 大身份 Demo 入口）
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
