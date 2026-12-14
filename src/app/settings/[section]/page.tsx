"use client";

import { use, useState } from "react";
import Link from "next/link";
import { BRAND_CONFIG } from "@/config/brand";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";

const TITLES: Record<string, string> = {
  profile: "个人资料",
  security: "账户安全",
  language: "语言切换",
  notifications: "通知设定",
  privacy: "隐私与协议",
  addresses: "收货地址",
  bank: "银行资料"
};

export default function SettingsSectionPage({
  params
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = use(params);
  const member = useDemoStore((s) => s.member);
  const preferences = useDemoStore((s) => s.preferences);
  const addresses = useDemoStore((s) => s.addresses);
  const updateMemberProfile = useDemoStore((s) => s.updateMemberProfile);
  const setLocale = useDemoStore((s) => s.setLocale);
  const updatePreferences = useDemoStore((s) => s.updatePreferences);
  const addAddress = useDemoStore((s) => s.addAddress);
  const showToast = useDemoStore((s) => s.showToast);

  const [displayName, setDisplayName] = useState(member.displayName);
  const [phone, setPhone] = useState(member.phone);
  const [newAddr, setNewAddr] = useState("");

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title={TITLES[section] || "设置"} backHref="/settings" />
      <main className="mx-auto max-w-xl space-y-4 px-4 pt-4">
        {section === "profile" && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateMemberProfile({ displayName, phone });
            }}
            className="fujing-card space-y-3 p-5"
          >
            <div>
              <label className="mb-1 block text-xs text-fujing-textMuted">会员编号</label>
              <input
                disabled
                value={member.memberNo}
                className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-surfaceSecondary px-3 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fujing-textMuted">显示昵称</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="h-10 w-full rounded-xl border border-fujing-border bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-fujing-textMuted">手机号码</label>
              <input
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="h-10 w-full rounded-xl border border-fujing-border bg-white px-3 text-sm"
              />
            </div>
            <button
              type="submit"
              className="fujing-btn-gradient w-full rounded-2xl py-2.5 text-sm font-semibold text-white"
            >
              保存资料
            </button>
          </form>
        )}

        {section === "language" && (
          <div className="fujing-card divide-y divide-fujing-border/60 overflow-hidden">
            {BRAND_CONFIG.supportedLocales.map((loc) => (
              <button
                key={loc.code}
                type="button"
                onClick={() => setLocale(loc.code)}
                className="flex w-full items-center justify-between px-4 py-3.5 text-sm text-fujing-text"
              >
                <span>{loc.label}</span>
                {preferences.locale === loc.code && (
                  <span className="rounded-full bg-brand-light px-2.5 py-0.5 text-xs font-semibold text-fujing-btn">
                    当前使用
                  </span>
                )}
              </button>
            ))}
          </div>
        )}

        {section === "notifications" && (
          <div className="fujing-card space-y-4 p-5 text-sm">
            <label className="flex items-center justify-between">
              <span>订单与课程提醒</span>
              <input
                type="checkbox"
                checked={preferences.notificationsEnabled}
                onChange={(e) => updatePreferences({ notificationsEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#006D82]"
              />
            </label>
            <label className="flex items-center justify-between">
              <span>活动与新品资讯</span>
              <input
                type="checkbox"
                checked={preferences.marketingEnabled}
                onChange={(e) => updatePreferences({ marketingEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#006D82]"
              />
            </label>
          </div>
        )}

        {section === "addresses" && (
          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a.id} className="fujing-card p-4 text-xs">
                <div className="font-semibold text-fujing-text">
                  {a.recipient} · {a.phone}
                </div>
                <div className="mt-1 text-fujing-textSecondary">
                  {a.addressLine}, {a.postcode} {a.city}, {a.state}
                </div>
              </div>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAddr.trim()) return;
                addAddress({
                  recipient: member.name,
                  phone: member.phone,
                  addressLine: newAddr.trim(),
                  state: "Selangor",
                  city: "Petaling Jaya",
                  postcode: "47800",
                  isDefault: false
                });
                setNewAddr("");
              }}
              className="fujing-card space-y-2.5 p-4"
            >
              <input
                value={newAddr}
                onChange={(e) => setNewAddr(e.target.value)}
                placeholder="输入新收货地址（示范）"
                className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs"
              />
              <button
                type="submit"
                className="fujing-btn-gradient w-full rounded-xl py-2 text-xs font-semibold text-white"
              >
                新增地址
              </button>
            </form>
          </div>
        )}

        {section === "bank" && (
          <div className="fujing-card p-5 text-center space-y-3">
            <p className="text-xs text-fujing-textSecondary">
              提现银行账户统一在钱包模块中管理（默认遮罩显示，Demo 请勿输入真实账号）。
            </p>
            <Link
              href="/wallet/bank-accounts"
              className="fujing-btn-gradient inline-block rounded-2xl px-6 py-2.5 text-xs font-semibold text-white"
            >
              前往银行账户管理
            </Link>
          </div>
        )}

        {(section === "security" || section === "privacy") && (
          <div className="fujing-card space-y-3 p-5 text-xs text-fujing-textSecondary">
            <p className="font-semibold text-fujing-text">
              {section === "security" ? "账户安全中心（Phase 1 预留）" : "用户协议与隐私政策（PDPA Malaysia）"}
            </p>
            <p className="leading-relaxed">
              {section === "security"
                ? "正式版将支持修改密码、双重验证（2FA）、登录设备管理与一键退出其他设备。Demo 模式不存储任何真实密码。"
                : "福境平台遵循马来西亚个人资料保护法（PDPA），会员敏感资料与财务账本采用严格隔离权限与审计日志保护。"}
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => showToast("已记录您的安全/隐私操作（Demo）", "info")}
                className="rounded-xl border border-fujing-border bg-fujing-surfaceSecondary px-4 py-2 font-semibold text-fujing-btn"
              >
                模拟提交安全检查
              </button>
              <Link
                href="/legal"
                className="fujing-btn-gradient rounded-xl px-4 py-2 font-semibold text-white"
              >
                查看完整 PDPA 与退款条款
              </Link>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
