"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRM } from "@/utils/format";

export default function CartPage() {
  const router = useRouter();
  const cart = useDemoStore((s) => s.cart);
  const products = useDemoStore((s) => s.products);
  const member = useDemoStore((s) => s.member);
  const coupons = useDemoStore((s) => s.coupons);
  const updateQty = useDemoStore((s) => s.updateCartQuantity);
  const toggleSelected = useDemoStore((s) => s.toggleCartItemSelected);
  const toggleAll = useDemoStore((s) => s.toggleSelectAllCart);
  const removeItem = useDemoStore((s) => s.removeFromCart);

  const [selectedCouponId, setSelectedCouponId] = useState<string>("");

  const isVip = member.membershipTier !== "FREE";
  const allSelected = cart.length > 0 && cart.every((c) => c.selected);

  const resolved = cart
    .map((ci) => {
      const prod = products.find((p) => p.id === ci.productId);
      return prod ? { ci, prod, unitPrice: isVip ? prod.memberPriceSen : prod.priceSen } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotalSen = resolved
    .filter((r) => r.ci.selected)
    .reduce((sum, r) => sum + r.unitPrice * r.ci.quantity, 0);

  const activeCoupon = coupons.find((c) => c.id === selectedCouponId && !c.used);
  const discountSen =
    activeCoupon && subtotalSen >= activeCoupon.minSpendSen ? activeCoupon.discountSen : 0;
  const shippingSen = subtotalSen === 0 || subtotalSen >= 15000 ? 0 : 800;
  const totalSen = Math.max(0, subtotalSen - discountSen + shippingSen);

  return (
    <div className="min-h-screen bg-fujing-bg pb-28">
      <SubPageHeader title="购物车" backHref="/shop" />

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {resolved.length === 0 ? (
          <div className="fujing-card flex flex-col items-center py-16 text-center">
            <ShoppingBag className="h-12 w-12 text-brand-dark/50" />
            <p className="mt-3 text-sm font-medium text-fujing-textSecondary">购物车为空</p>
            <Link
              href="/shop"
              className="fujing-btn-gradient mt-4 rounded-2xl px-6 py-2.5 text-xs font-semibold text-white"
            >
              前往福境商城
            </Link>
          </div>
        ) : (
          <>
            <div className="fujing-card flex items-center justify-between px-4 py-3 text-xs">
              <label className="flex items-center gap-2 font-semibold text-fujing-text">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => toggleAll(e.target.checked)}
                  className="h-4 w-4 accent-[#006D82]"
                />
                全选（共 {resolved.length} 件商品）
              </label>
              <span className="text-fujing-textMuted">满 RM150 西马包邮</span>
            </div>

            <div className="space-y-3">
              {resolved.map(({ ci, prod, unitPrice }) => (
                <div
                  key={`${ci.productId}-${ci.spec}`}
                  className="fujing-card flex items-center gap-3 p-3.5"
                >
                  <input
                    type="checkbox"
                    checked={ci.selected}
                    onChange={() => toggleSelected(ci.productId, ci.spec)}
                    className="h-4 w-4 shrink-0 accent-[#006D82]"
                  />
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="h-20 w-20 shrink-0 rounded-2xl object-cover bg-fujing-surfaceSecondary"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/shop/product/${prod.slug}`}
                        className="truncate font-serif text-sm font-semibold text-fujing-text"
                      >
                        {prod.name}
                      </Link>
                      <button
                        type="button"
                        aria-label={`删除 ${prod.name}`}
                        onClick={() => removeItem(ci.productId, ci.spec)}
                        className="text-fujing-textMuted hover:text-fujing-danger"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="mt-0.5 text-[11px] text-fujing-textMuted">{ci.spec}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="tabular-nums font-inter text-sm font-bold text-fujing-btn">
                        {formatRM(unitPrice)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="减少数量"
                          onClick={() => updateQty(ci.productId, ci.spec, -1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-fujing-border bg-white"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-5 text-center font-inter text-xs font-semibold">
                          {ci.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label="增加数量"
                          onClick={() => updateQty(ci.productId, ci.spec, 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-fujing-border bg-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Coupon Selector */}
            <div className="fujing-card p-4">
              <div className="text-xs font-semibold text-fujing-text">选择优惠券</div>
              <select
                value={selectedCouponId}
                onChange={(e) => setSelectedCouponId(e.target.value)}
                className="mt-2 h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
              >
                <option value="">不使用优惠券</option>
                {coupons
                  .filter((c) => !c.used)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}（{c.code}）
                    </option>
                  ))}
              </select>
            </div>

            {/* Price Breakdown */}
            <div className="fujing-card space-y-2 p-4 text-xs">
              <div className="flex justify-between text-fujing-textSecondary">
                <span>商品小计</span>
                <span className="tabular-nums font-inter">{formatRM(subtotalSen)}</span>
              </div>
              <div className="flex justify-between text-fujing-textSecondary">
                <span>优惠券抵扣</span>
                <span className="tabular-nums font-inter text-fujing-success">
                  -{formatRM(discountSen)}
                </span>
              </div>
              <div className="flex justify-between text-fujing-textSecondary">
                <span>运费</span>
                <span className="tabular-nums font-inter">
                  {shippingSen === 0 ? "免运费" : formatRM(shippingSen)}
                </span>
              </div>
            </div>
          </>
        )}
      </main>

      {resolved.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-fujing-border bg-white/95 p-3.5 backdrop-blur-md safe-bottom">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
            <div>
              <div className="text-[11px] text-fujing-textMuted">合计金额</div>
              <div className="tabular-nums font-inter text-xl font-bold text-fujing-btn">
                {formatRM(totalSen)}
              </div>
            </div>
            <button
              type="button"
              disabled={subtotalSen === 0}
              onClick={() =>
                router.push(
                  selectedCouponId ? `/checkout?coupon=${selectedCouponId}` : "/checkout"
                )
              }
              className="fujing-btn-gradient min-h-[46px] rounded-2xl px-8 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
            >
              去结算
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
