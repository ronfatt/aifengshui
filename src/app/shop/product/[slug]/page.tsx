"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, ShieldCheck, ShoppingCart, Truck } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import { formatRMCompact } from "@/utils/format";

export default function ProductDetailPage({
  params
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const router = useRouter();
  const products = useDemoStore((s) => s.products);
  const favoriteIds = useDemoStore((s) => s.favoriteProductIds);
  const toggleFavorite = useDemoStore((s) => s.toggleFavoriteProduct);
  const addToCart = useDemoStore((s) => s.addToCart);

  const product = products.find((p) => p.slug === slug);
  const [selectedSpec, setSelectedSpec] = useState(product?.specs[0] || "标准款");
  const [qty, setQty] = useState(1);

  if (!product) {
    return (
      <div className="min-h-screen bg-fujing-bg">
        <SubPageHeader title="商品详情" backHref="/shop" />
        <div className="p-8 text-center text-sm text-fujing-textMuted">找不到该商品。</div>
      </div>
    );
  }

  const isFav = favoriteIds.includes(product.id);
  const related = products.filter((p) => p.id !== product.id).slice(0, 4);

  return (
    <div className="min-h-screen bg-fujing-bg pb-24">
      <SubPageHeader
        title="商品详情"
        backHref="/shop"
        rightSlot={
          <button
            type="button"
            onClick={() => toggleFavorite(product.id)}
            aria-label="收藏商品"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-fujing-text shadow-card"
          >
            <Heart className={`h-4 w-4 ${isFav ? "fill-fujing-danger text-fujing-danger" : ""}`} />
          </button>
        }
      />

      <main className="mx-auto max-w-3xl space-y-4 px-4 pt-4">
        <div className="fujing-card overflow-hidden">
          <img
            src={product.image}
            alt={product.name}
            className="aspect-square max-h-[380px] w-full bg-fujing-surfaceSecondary object-cover"
          />
          <div className="p-5">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <span className="tabular-nums font-inter text-2xl font-bold text-fujing-btn">
                  {formatRMCompact(product.priceSen)}
                </span>
                <span className="ml-2 rounded-full bg-fujing-goldLight px-2.5 py-0.5 text-xs font-semibold text-fujing-warning">
                  VIP 会员价 {formatRMCompact(product.memberPriceSen)}
                </span>
              </div>
              <span className="text-xs text-fujing-textMuted">库存 {product.stock}</span>
            </div>

            <h1 className="mt-3 font-serif text-xl font-bold text-fujing-text">{product.name}</h1>
            <p className="mt-1 font-inter text-xs text-fujing-textMuted">SKU: {product.sku}</p>

            {/* Specs */}
            <div className="mt-4">
              <div className="text-xs font-semibold text-fujing-textSecondary">选择规格</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {product.specs.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSelectedSpec(sp)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      selectedSpec === sp
                        ? "border-fujing-btn bg-brand-light text-fujing-btn"
                        : "border-fujing-border bg-white text-fujing-textSecondary"
                    }`}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-4 flex items-center justify-between">
              <span className="text-xs font-semibold text-fujing-textSecondary">数量</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-fujing-border bg-white text-fujing-text"
                >
                  -
                </button>
                <span className="w-6 text-center font-inter text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(product.stock, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-fujing-border bg-white text-fujing-text"
                >
                  +
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Details Sections */}
        <div className="fujing-card space-y-4 p-5 text-sm">
          <div>
            <h2 className="font-serif text-base font-semibold text-fujing-text">商品介绍</h2>
            <p className="mt-1.5 leading-relaxed text-fujing-textSecondary">{product.description}</p>
          </div>
          <div>
            <h2 className="font-serif text-base font-semibold text-fujing-text">使用与养护说明</h2>
            <p className="mt-1.5 leading-relaxed text-fujing-textSecondary">{product.usageGuide}</p>
          </div>
          <div className="grid gap-3 border-t border-fujing-border/70 pt-3 sm:grid-cols-2">
            <div className="flex items-start gap-2 text-xs text-fujing-textSecondary">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-brand-dark" />
              <span>{product.shippingNote}</span>
            </div>
            <div className="flex items-start gap-2 text-xs text-fujing-textSecondary">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-dark" />
              <span>{product.returnPolicy}</span>
            </div>
          </div>
        </div>

        {/* Related */}
        <section className="space-y-2.5">
          <h2 className="font-serif text-base font-semibold text-fujing-text">相关推荐</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {related.map((item) => (
              <Link key={item.id} href={`/shop/product/${item.slug}`} className="fujing-card p-2.5">
                <img
                  src={item.image}
                  alt={item.name}
                  className="aspect-square w-full rounded-xl object-cover"
                />
                <div className="mt-2 truncate text-xs font-semibold text-fujing-text">
                  {item.name}
                </div>
                <div className="tabular-nums font-inter text-xs font-bold text-fujing-btn">
                  {formatRMCompact(item.priceSen)}
                </div>
              </Link>
            ))}
          </div>
        </section>
      </main>

      {/* Fixed Bottom Action Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-fujing-border bg-white/95 p-3 backdrop-blur-md safe-bottom">
        <div className="mx-auto flex max-w-3xl items-center gap-2.5">
          <Link
            href="/cart"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-fujing-border bg-fujing-surfaceSecondary text-fujing-btn"
          >
            <ShoppingCart className="h-5 w-5" />
          </Link>
          <button
            type="button"
            onClick={() => addToCart(product.id, qty, selectedSpec)}
            className="flex-1 min-h-[48px] rounded-2xl border border-fujing-btn bg-brand-light text-sm font-semibold text-fujing-btn active:scale-95"
          >
            加入购物车
          </button>
          <button
            type="button"
            onClick={() => {
              addToCart(product.id, qty, selectedSpec);
              router.push("/checkout");
            }}
            className="fujing-btn-gradient flex-1 min-h-[48px] rounded-2xl text-sm font-semibold text-white shadow-sm active:scale-95"
          >
            立即购买
          </button>
        </div>
      </div>
    </div>
  );
}
