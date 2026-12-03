"use client";

import { useEffect, useState } from "react";
import { Check, CreditCard, Loader2, ShoppingBag } from "lucide-react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";

const wishlistStorageKey = "aifengshui-product-wishlist";

export function ProductCheckoutActions({
  slug,
  name,
  price,
  points
}: {
  slug: string;
  name: string;
  price: string;
  points: string;
}) {
  const [isPaying, setIsPaying] = useState(false);
  const [inWishlist, setInWishlist] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(wishlistStorageKey);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      setInWishlist(list.includes(slug));
    } catch {
      setInWishlist(false);
    }
  }, [slug]);

  function toggleWishlist() {
    try {
      const raw = window.localStorage.getItem(wishlistStorageKey);
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      const next = list.includes(slug) ? list.filter((item) => item !== slug) : [...list, slug];
      window.localStorage.setItem(wishlistStorageKey, JSON.stringify(next));
      setInWishlist(next.includes(slug));
      setMessage(next.includes(slug) ? `已将「${name}」加入清单。` : `已从清单移除「${name}」。`);
    } catch {
      setMessage("已更新清单状态。");
    }
  }

  async function handleBuyNow() {
    const supabase = createBrowserSupabaseClient();
    if (!supabase) {
      setMessage("无法读取登录状态，请先登录后下单。");
      return;
    }

    setIsPaying(true);
    setMessage("正在创建安全付款订单...");

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;

      if (!token) {
        setMessage("请先登录会员账号后再下单。");
        return;
      }

      const response = await fetch("/api/payments/doku/checkout", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ orderType: "credit_topup", productId: slug })
      });

      const payload = (await response.json().catch(() => ({}))) as {
        paymentUrl?: string;
        error?: string;
      };

      if (!response.ok || !payload.paymentUrl) {
        setMessage(payload.error || "订单创建失败，请稍后再试。");
        return;
      }

      window.location.href = payload.paymentUrl;
    } finally {
      setIsPaying(false);
    }
  }

  return (
    <div className="mt-6 space-y-3">
      {message ? (
        <p className="rounded-xl border border-[#C79A54]/35 bg-[#C79A54]/10 px-3.5 py-2.5 text-xs font-semibold text-[#E8D4A8]">
          {message}
        </p>
      ) : null}

      <div className="grid grid-cols-[auto_1fr] gap-2.5 sm:flex sm:flex-wrap">
        <button
          type="button"
          onClick={toggleWishlist}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold transition active:scale-95 ${
            inWishlist
              ? "border-[#C79A54]/50 bg-[#C79A54]/15 text-[#E8D4A8]"
              : "border-white/15 bg-[#13171A] text-white/80 hover:text-white"
          }`}
        >
          {inWishlist ? <Check className="size-4 text-[#C79A54]" /> : <ShoppingBag className="size-4" />}
          <span>{inWishlist ? "已加清单" : "加清单"}</span>
        </button>

        <button
          type="button"
          onClick={handleBuyNow}
          disabled={isPaying}
          className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#E8D4A8] via-[#C79A54] to-[#997233] px-5 py-3 text-sm font-bold text-[#050607] shadow-[0_6px_20px_rgba(199,154,84,0.3)] transition active:scale-[0.98] disabled:opacity-55 sm:flex-initial"
        >
          {isPaying ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
          <span>{isPaying ? "跳转付款中..." : `立即购买 · ${price}（${points}）`}</span>
        </button>
      </div>
    </div>
  );
}
