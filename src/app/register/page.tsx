"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BRAND_CONFIG } from "@/config/brand";
import { getBrowserSupabaseClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useDemoStore } from "@/store/useDemoStore";

function RegisterInner() {
  const router = useRouter();
  const params = useSearchParams();
  const registerDemo = useDemoStore((s) => s.registerDemo);

  const [name, setName] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [sponsorCode, setSponsorCode] = useState("");
  const [agreed, setAgreed] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const ref = params.get("ref");
    if (ref) setSponsorCode(ref.toUpperCase());
  }, [params]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("两次输入的密码不一致。");
      return;
    }
    if (!agreed) {
      setError("请先同意用户条款与隐私政策。");
      return;
    }

    const supabase = getBrowserSupabaseClient();
    if (supabase && isSupabaseConfigured) {
      const { error: signUpErr } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim() || "新会员",
            phone: phone.trim(),
            sponsor_code: sponsorCode.trim().toUpperCase() || null
          }
        }
      });
      if (signUpErr) {
        setError(signUpErr.message);
        return;
      }
      router.push("/onboarding");
      return;
    }

    const res = registerDemo({
      name: name || "新会员",
      displayName: displayName || name || "新会员",
      phone,
      email,
      sponsorCode
    });
    if (!res.ok) {
      setError(res.error || "注册失败");
      return;
    }
    router.push("/onboarding");
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-fujing-bg px-4 py-10">
      <img
        src="/assets/landscape/hero-ink-cyan.svg"
        alt=""
        className="pointer-events-none fixed inset-0 h-full w-full object-cover opacity-80"
      />
      <div className="fujing-glass relative z-10 w-full max-w-md rounded-[28px] p-7 shadow-hero">
        <div className="text-center">
          <h1 className="font-serif text-2xl font-bold text-fujing-text">
            加入 {BRAND_CONFIG.fullName}
          </h1>
          <p className="mt-1 text-xs text-fujing-textSecondary">创建您的现代东方美学会员账号</p>
        </div>

        {sponsorCode === "RON10086" && (
          <div className="mt-4 rounded-2xl border border-brand-dark/30 bg-brand-light/70 px-3.5 py-2.5 text-xs text-fujing-btn">
            推荐人已识别：<strong>Ronnie (ID 10086)</strong> · 邀请码 {sponsorCode}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="真实姓名"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm"
          />
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="显示昵称（选填）"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm"
          />
          <input
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="手机号码（+60）"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="电子邮箱"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="设置示范密码（至少 6 位）"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm"
          />
          <input
            type="password"
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="确认密码"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm"
          />
          <input
            value={sponsorCode}
            onChange={(e) => setSponsorCode(e.target.value.toUpperCase())}
            placeholder="推荐码（选填，如 RON10086）"
            className="h-11 w-full rounded-2xl border border-fujing-border bg-white/90 px-4 text-sm uppercase"
          />

          <label className="flex items-center gap-2 text-xs text-fujing-textSecondary">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              className="accent-[#006D82]"
            />
            我已阅读并同意《用户协议》与《隐私政策》
          </label>

          {error && (
            <div className="rounded-xl bg-fujing-danger/10 p-2.5 text-xs text-fujing-danger">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="fujing-btn-gradient min-h-[48px] w-full rounded-2xl text-sm font-semibold text-white"
          >
            立即注册（Demo）
          </button>
        </form>

        <div className="mt-4 text-center text-xs text-fujing-textSecondary">
          已有账号？{" "}
          <Link href="/login" className="font-semibold text-fujing-btn">
            直接登录
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">加载注册页...</div>}>
      <RegisterInner />
    </Suspense>
  );
}
