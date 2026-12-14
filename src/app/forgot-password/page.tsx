"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <div className="fujing-card w-full max-w-md space-y-4 p-6">
        <h1 className="font-serif text-xl font-bold text-fujing-text">找回密码（Demo）</h1>
        {sent ? (
          <p className="text-xs text-fujing-success">
            已模拟发送重置链接至 {email}。
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="space-y-3"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="输入注册邮箱"
              className="h-11 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-sm"
            />
            <button
              type="submit"
              className="fujing-btn-gradient w-full rounded-2xl py-3 text-sm font-semibold text-white"
            >
              发送重置邮件
            </button>
          </form>
        )}
        <div className="flex justify-between text-xs text-fujing-btn">
          <Link href="/login">返回登录</Link>
          <Link href="/reset-password">前往重置页</Link>
        </div>
      </div>
    </div>
  );
}
