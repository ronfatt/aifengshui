"use client";

import { useState } from "react";
import Link from "next/link";

export default function ResetPasswordPage() {
  const [done, setDone] = useState(false);

  return (
    <div className="flex min-h-screen items-center justify-center bg-fujing-bg px-4">
      <div className="fujing-card w-full max-w-md space-y-4 p-6">
        <h1 className="font-serif text-xl font-bold text-fujing-text">重置密码（Demo）</h1>
        {done ? (
          <p className="text-xs text-fujing-success">密码已模拟更新，请返回登录。</p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setDone(true);
            }}
            className="space-y-3"
          >
            <input
              type="password"
              required
              placeholder="输入新示范密码"
              className="h-11 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-sm"
            />
            <button
              type="submit"
              className="fujing-btn-gradient w-full rounded-2xl py-3 text-sm font-semibold text-white"
            >
              确认重置
            </button>
          </form>
        )}
        <Link href="/login" className="block text-center text-xs text-fujing-btn">
          返回登录
        </Link>
      </div>
    </div>
  );
}
