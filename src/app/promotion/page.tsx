"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { Check, Copy, Download, MessageCircle, Share2, X } from "lucide-react";
import { BRAND_CONFIG } from "@/config/brand";
import { MemberShell } from "@/components/layout/MemberShell";
import { CloudSectionTitle } from "@/components/shared/OrientalMotifs";
import { QrCodeCanvas } from "@/components/shared/QrCodeCanvas";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { buildReferralUrl } from "@/services/referral";
import { useDemoStore } from "@/store/useDemoStore";

type PosterSize = "1080x1080" | "1080x1920" | "1200x630";

export default function PromotionPage() {
  const member = useDemoStore((s) => s.member);
  const promoMaterials = useDemoStore((s) => s.promoMaterials);
  const showToast = useDemoStore((s) => s.showToast);

  const posterRef = useRef<HTMLDivElement | null>(null);
  const [origin, setOrigin] = useState("http://localhost:5002");
  const [selectedMaterialId, setSelectedMaterialId] = useState(promoMaterials[0]?.id || "pm-1");
  const [posterSize, setPosterSize] = useState<PosterSize>("1080x1920");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [saving, setSaving] = useState(false);
  const [exportedPosterUrl, setExportedPosterUrl] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.origin);
    }
  }, []);

  const referralUrl = buildReferralUrl(origin, member.referralCode);
  const selectedMaterial =
    promoMaterials.find((m) => m.id === selectedMaterialId) || promoMaterials[0];

  const handleCopyLink = async () => {
    await navigator.clipboard.writeText(referralUrl).catch(() => {});
    setCopiedLink(true);
    showToast("专属推荐链接已复制");
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = async () => {
    await navigator.clipboard.writeText(member.referralCode).catch(() => {});
    setCopiedCode(true);
    showToast("专属邀请码已复制");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadPoster = async () => {
    if (!posterRef.current) return;
    setSaving(true);
    try {
      const dataUrl = await toPng(posterRef.current, {
        cacheBust: true,
        pixelRatio: 2
      });
      setExportedPosterUrl(dataUrl);
      const link = document.createElement("a");
      link.download = `fujing-poster-${member.referralCode}-${posterSize}.png`;
      link.href = dataUrl;
      link.click();
      showToast("海报已生成，WhatsApp/微信内可长按图片保存");
    } catch {
      showToast("海报导出失败，请重试", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: `${BRAND_CONFIG.fullName} · ${member.displayName} 邀请你加入`,
          text: `${selectedMaterial?.title} — 使用我的邀请码 ${member.referralCode}`,
          url: referralUrl
        });
        return;
      } catch {
        // Fallback to copy
      }
    }
    await handleCopyLink();
  };

  const handleWhatsAppShare = () => {
    const text = encodeURIComponent(
      `${BRAND_CONFIG.fullName} · ${member.displayName} 邀请你加入！\n${selectedMaterial?.title}\n邀请码：${member.referralCode}\n立即注册：${referralUrl}`
    );
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const aspectClass =
    posterSize === "1080x1080"
      ? "aspect-square max-w-[360px]"
      : posterSize === "1200x630"
        ? "aspect-[1200/630] max-w-[520px]"
        : "max-w-[360px]";

  return (
    <MemberShell>
      <SubPageHeader title="推广中心" backHref="/team" />

      <div className="space-y-5 px-4 pt-4 lg:px-8">
        {/* Size Selector */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-xs font-semibold text-fujing-textSecondary">海报输出尺寸</span>
          <div className="grid grid-cols-3 gap-1.5 sm:flex">
            {(["1080x1920", "1080x1080", "1200x630"] as PosterSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setPosterSize(sz)}
                className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ${
                  posterSize === sz
                    ? "fujing-btn-gradient text-white shadow-sm"
                    : "border border-fujing-border bg-white text-fujing-textSecondary"
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>

        {/* Live Poster Preview (Exportable via html-to-image) */}
        <div className="flex justify-center">
          <div
            ref={posterRef}
            className={`relative w-full overflow-hidden rounded-[26px] border border-brand-primary bg-[#E6FBFE] shadow-hero ${aspectClass}`}
          >
            <img
              src="/assets/landscape/hero-ink-cyan.svg"
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="relative z-10 flex h-full flex-col justify-between p-6 text-center">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src="/assets/brand/logo.jpg"
                    alt={BRAND_CONFIG.fullName}
                    className="h-8 w-8 rounded-xl object-cover"
                  />
                  <span className="font-serif text-base font-bold text-fujing-text">
                    {BRAND_CONFIG.fullName}
                  </span>
                </div>
                <span className="rounded-full bg-white/85 px-2.5 py-0.5 text-[10px] font-semibold text-fujing-btn">
                  {selectedMaterial?.category}
                </span>
              </div>

              <div className="my-4 flex flex-col items-center">
                <div className="h-24 w-24 overflow-hidden rounded-2xl border-2 border-white shadow-card">
                  <img
                    src={selectedMaterial?.image || "/assets/mascots/fortune-god-3d.jpg"}
                    alt={selectedMaterial?.title || "福境推广"}
                    className="h-full w-full object-cover"
                  />
                </div>
                <h2 className="mt-3 font-serif text-xl font-bold text-fujing-text">
                  {member.displayName} 邀请你加入
                </h2>
                <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-fujing-textSecondary">
                  {selectedMaterial?.subtitle}
                </p>
              </div>

              <div className="rounded-2xl bg-white/92 p-4 shadow-card">
                <div className="flex items-center justify-center gap-4">
                  <QrCodeCanvas value={referralUrl} size={116} />
                  <div className="text-left">
                    <div className="text-[11px] text-fujing-textMuted">我的邀请码</div>
                    <div className="mt-0.5 font-inter text-xl font-bold tracking-widest text-fujing-btn">
                      {member.referralCode}
                    </div>
                    <div className="mt-1.5 text-[11px] font-medium text-fujing-textSecondary">
                      {selectedMaterial?.highlight}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
          <button
            type="button"
            onClick={handleCopyLink}
            className="fujing-card flex min-h-[46px] items-center justify-center gap-1.5 text-xs font-semibold text-fujing-text transition active:scale-95"
          >
            {copiedLink ? <Check className="h-4 w-4 text-fujing-success" /> : <Copy className="h-4 w-4 text-fujing-btn" />}
            {copiedLink ? "已复制链接" : "复制链接"}
          </button>

          <button
            type="button"
            onClick={handleCopyCode}
            className="fujing-card flex min-h-[46px] items-center justify-center gap-1.5 text-xs font-semibold text-fujing-text transition active:scale-95"
          >
            {copiedCode ? <Check className="h-4 w-4 text-fujing-success" /> : <Copy className="h-4 w-4 text-fujing-btn" />}
            {copiedCode ? "已复制邀请码" : "复制邀请码"}
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleDownloadPoster}
            className="fujing-btn-gradient flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl text-xs font-semibold text-white shadow-sm transition active:scale-95"
          >
            <Download className="h-4 w-4" />
            {saving ? "生成中..." : "保存海报 PNG"}
          </button>

          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-fujing-success text-xs font-semibold text-white shadow-sm transition active:scale-95"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp 分享
          </button>
        </div>

        <button
          type="button"
          onClick={handleNativeShare}
          className="fujing-card flex min-h-[44px] w-full items-center justify-center gap-2 text-xs font-semibold text-fujing-btn"
        >
          <Share2 className="h-4 w-4" />
          使用手机原生分享（不支持时自动复制链接）
        </button>

        {/* Promo Materials Library (6 templates) */}
        <section className="space-y-3">
          <CloudSectionTitle title="推广素材" />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {promoMaterials.map((mat) => {
              const selected = mat.id === selectedMaterialId;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setSelectedMaterialId(mat.id)}
                  className={`fujing-card overflow-hidden p-2.5 text-left transition ${
                    selected ? "ring-2 ring-fujing-btn" : ""
                  }`}
                >
                  <img
                    src={mat.image}
                    alt={mat.title}
                    className="h-24 w-full rounded-xl object-cover"
                  />
                  <div className="mt-2 text-[10px] font-semibold text-brand-dark">
                    {mat.category}
                  </div>
                  <div className="truncate text-xs font-semibold text-fujing-text">
                    {mat.title}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Mobile / WhatsApp / WeChat Long-Press Poster Save Modal */}
      {exportedPosterUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-fujing-text/60 p-4 backdrop-blur-sm"
          onClick={() => setExportedPosterUrl(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm space-y-3 rounded-[26px] bg-white p-4 text-center shadow-hero"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-fujing-text">长按下方海报即可保存至相册</span>
              <button
                type="button"
                onClick={() => setExportedPosterUrl(null)}
                aria-label="关闭"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-fujing-surfaceSecondary text-fujing-text"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <img
              src={exportedPosterUrl}
              alt="生成的福境推广海报"
              className="mx-auto max-h-[62vh] w-auto rounded-2xl border border-fujing-border shadow-card"
            />
            <p className="text-[11px] text-fujing-textMuted">
              兼容 iOS Safari / Android Chrome / WhatsApp & 微信内置浏览器
            </p>
          </div>
        </div>
      )}
    </MemberShell>
  );
}
