"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowUpDown,
  CheckCircle2,
  Coins,
  Gift,
  Heart,
  Minus,
  Plus,
  Search,
  ShoppingCart,
  X
} from "lucide-react";
import { MemberShell } from "@/components/layout/MemberShell";
import { useDemoStore } from "@/store/useDemoStore";
import type { Product, ProductCategory } from "@/types/domain";
import { formatRMCompact } from "@/utils/format";

const CATEGORIES: ProductCategory[] = [
  "精选",
  "福气赠品",
  "手串",
  "摆件",
  "香道",
  "水晶",
  "书籍",
  "其他"
];

export default function ShopPage() {
  const router = useRouter();
  const member = useDemoStore((s) => s.member);
  const products = useDemoStore((s) => s.products);
  const pointsGifts = useDemoStore((s) => s.pointsGifts);
  const giftRedemptions = useDemoStore((s) => s.giftRedemptions);
  const redeemPointsGift = useDemoStore((s) => s.redeemPointsGift);
  const showToast = useDemoStore((s) => s.showToast);
  const cart = useDemoStore((s) => s.cart);
  const favoriteIds = useDemoStore((s) => s.favoriteProductIds);
  const toggleFavorite = useDemoStore((s) => s.toggleFavoriteProduct);
  const addToCart = useDemoStore((s) => s.addToCart);

  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<ProductCategory>("精选");
  const [sortOrder, setSortOrder] = useState<"default" | "asc" | "desc">("default");
  const [sheetProduct, setSheetProduct] = useState<Product | null>(null);
  const [sheetSpec, setSheetSpec] = useState("");
  const [sheetQty, setSheetQty] = useState(1);

  const openQuickSheet = (prod: Product) => {
    setSheetProduct(prod);
    setSheetSpec(prod.specs[0] || "标准款");
    setSheetQty(1);
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = products.filter((p) => {
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        );
      }
      if (activeCategory === "精选") return true;
      return p.category === activeCategory;
    });

    if (sortOrder === "asc") list = [...list].sort((a, b) => a.priceSen - b.priceSen);
    if (sortOrder === "desc") list = [...list].sort((a, b) => b.priceSen - a.priceSen);
    return list;
  }, [products, search, activeCategory, sortOrder]);

  return (
    <MemberShell>
      <div className="space-y-4 px-4 pt-4 safe-top lg:px-8 lg:pt-6">
        {/* Header */}
        <header className="flex items-center justify-between gap-3">
          <h1 className="font-serif text-2xl font-bold text-fujing-text">臻选商城</h1>
          <Link
            href="/cart"
            aria-label="购物车"
            className="relative flex h-11 w-11 items-center justify-center rounded-full border border-fujing-border bg-white text-fujing-text shadow-card transition active:scale-95"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-fujing-btn px-1 text-[11px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </header>

        {/* Search & Price Sort */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-fujing-textMuted" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="搜索翡翠手串、粉晶树、青瓷香炉..."
              className="h-11 w-full rounded-2xl border border-fujing-border bg-white pl-10 pr-4 text-sm text-fujing-text outline-none focus:border-brand-dark"
            />
          </div>
          <button
            type="button"
            onClick={() =>
              setSortOrder((prev) =>
                prev === "default" ? "asc" : prev === "asc" ? "desc" : "default"
              )
            }
            className="inline-flex h-11 shrink-0 items-center gap-1 rounded-2xl border border-fujing-border bg-white px-3.5 text-xs font-medium text-fujing-textSecondary hover:border-brand-dark"
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortOrder === "asc" ? "低到高" : sortOrder === "desc" ? "高到低" : "价格"}
          </button>
        </div>

        {/* Hero Banner: 玉石精选 */}
        <Link
          href="/shop/product/jade-pixiu-sculpture"
          className="relative block overflow-hidden rounded-[22px] border border-brand-primary/60 shadow-hero"
        >
          <img
            src="/assets/products/jade-pixiu-hero.jpg"
            alt="玉石精选 · 冰玉貔貅"
            className="h-44 w-full object-cover sm:h-52"
          />
          <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-[#07384C]/80 via-[#07384C]/45 to-transparent p-5">
            <span className="w-fit rounded-full bg-white/95 px-3 py-0.5 text-[11px] font-semibold text-fujing-btn shadow-sm">
              东方玉器雅集
            </span>
            <h2 className="mt-2 font-serif text-2xl font-bold text-white sm:text-3xl">玉石精选</h2>
            <p className="mt-1 text-xs text-white/95">
              冰玉貔貅 · 翡翠手串 · VIP 会员专享价
            </p>
          </div>
        </Link>

        {/* 福气赠品区 Banner Shortcut */}
        <button
          type="button"
          onClick={() => setActiveCategory("福气赠品")}
          className="flex w-full items-center justify-between gap-3 rounded-[20px] border border-fujing-gold/50 bg-gradient-to-r from-[#FFF8E8] via-white to-[#E6FBFE] px-4 py-3 text-left shadow-card transition active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-fujing-goldLight text-fujing-warning">
              <Gift className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 font-serif text-sm font-bold text-fujing-text">
                福气赠品兑换区
                <span className="rounded-full bg-fujing-goldLight px-2 py-0.5 text-[10px] font-bold text-fujing-warning">
                  纯福气值兑换
                </span>
              </div>
              <div className="mt-0.5 text-xs text-fujing-textSecondary">
                当前可用：
                <strong className="tabular-nums font-inter text-fujing-btn">
                  {member.points.toLocaleString()} 福气值
                </strong>
                （独立于现金钱包）
              </div>
            </div>
          </div>
          <span className="shrink-0 rounded-full bg-fujing-btn px-3 py-1.5 text-[11px] font-semibold text-white">
            去兑换
          </span>
        </button>

        {/* Category Tabs with right fade mask */}
        <div className="relative">
          <div className="no-scrollbar flex gap-2 overflow-x-auto py-1 pr-6">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "fujing-btn-gradient text-white shadow-sm"
                      : "border border-fujing-border bg-white text-fujing-textSecondary hover:border-brand-dark/40"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-fujing-bg to-transparent" />
        </div>

        {/* 福气赠品区 View OR Standard Product Grid */}
        {activeCategory === "福气赠品" ? (
          <section className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {pointsGifts.map((gift) => {
                const canAfford = member.points >= gift.pointsCost && gift.stock > 0;
                return (
                  <div
                    key={gift.id}
                    className="fujing-card flex flex-col justify-between overflow-hidden p-2.5"
                  >
                    <div>
                      <div className="relative aspect-square overflow-hidden rounded-2xl bg-fujing-surfaceSecondary">
                        <img
                          src={gift.image}
                          alt={gift.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded-full bg-fujing-goldLight/95 px-2 py-0.5 text-[10px] font-bold text-fujing-warning">
                          {gift.badge}
                        </span>
                      </div>
                      <h3 className="mt-2.5 line-clamp-1 font-serif text-sm font-bold text-fujing-text">
                        {gift.name}
                      </h3>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-fujing-textMuted">
                        {gift.subtitle}
                      </p>
                    </div>

                    <div className="mt-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 tabular-nums font-inter text-sm font-bold text-fujing-warning">
                          <Coins className="h-3.5 w-3.5 text-fujing-gold" />
                          {gift.pointsCost.toLocaleString()} 福气值
                        </span>
                        <span className="text-[10px] text-fujing-textMuted">余 {gift.stock}</span>
                      </div>
                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => {
                          const res = redeemPointsGift(gift.id);
                          if (!res.ok && res.error) showToast(res.error, "error");
                        }}
                        className="fujing-btn-gradient w-full rounded-xl py-2 text-xs font-semibold text-white transition active:scale-95 disabled:opacity-45"
                      >
                        {gift.stock <= 0 ? "已兑完" : canAfford ? "立即兑换" : "福气值不足"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {giftRedemptions.length > 0 && (
              <div className="fujing-card space-y-2.5 p-4">
                <h3 className="flex items-center gap-1.5 font-serif text-sm font-bold text-fujing-text">
                  <CheckCircle2 className="h-4 w-4 text-fujing-success" />
                  我的福气赠品兑换记录
                </h3>
                {giftRedemptions.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center justify-between rounded-xl bg-fujing-surfaceSecondary px-3 py-2.5 text-xs"
                  >
                    <div>
                      <div className="font-semibold text-fujing-text">{r.giftName}</div>
                      <div className="font-inter text-[11px] text-fujing-textMuted">
                        兑换码：{r.redeemCode} · {r.redeemedAt}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-inter font-bold text-fujing-warning">
                        -{r.pointsSpent.toLocaleString()} 福气值
                      </div>
                      <div className="text-[10px] text-fujing-success">{r.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        ) : filteredProducts.length === 0 ? (
          <div className="fujing-card py-14 text-center">
            <p className="text-sm font-medium text-fujing-textSecondary">未找到匹配的商品</p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setActiveCategory("精选");
              }}
              className="mt-3 rounded-xl bg-brand-light px-4 py-2 text-xs font-semibold text-fujing-btn"
            >
              重置筛选
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((prod) => {
              const isFav = favoriteIds.includes(prod.id);
              return (
                <div
                  key={prod.id}
                  className="fujing-card flex flex-col justify-between overflow-hidden p-2.5"
                >
                  <div>
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-fujing-surfaceSecondary">
                      <Link href={`/shop/product/${prod.slug}`}>
                        <img
                          src={prod.image}
                          alt={prod.name}
                          className="h-full w-full object-cover transition duration-300 hover:scale-105"
                        />
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleFavorite(prod.id)}
                        aria-label={`收藏 ${prod.name}`}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-fujing-textSecondary shadow-sm backdrop-blur-sm transition active:scale-90"
                      >
                        <Heart
                          className={`h-4 w-4 ${
                            isFav ? "fill-fujing-danger text-fujing-danger" : ""
                          }`}
                        />
                      </button>
                      {prod.badge && (
                        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-[10px] font-semibold text-fujing-btn">
                          {prod.badge}
                        </span>
                      )}
                    </div>

                    <Link href={`/shop/product/${prod.slug}`} className="mt-2.5 block">
                      <h3 className="truncate font-serif text-sm font-semibold text-fujing-text">
                        {prod.name}
                      </h3>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-fujing-textMuted">
                        <span>{prod.category}</span>
                        <span>库存 {prod.stock}</span>
                      </div>
                    </Link>
                  </div>

                  <div className="mt-2.5 flex items-end justify-between gap-1">
                    <div>
                      <div className="tabular-nums font-inter text-base font-bold text-fujing-btn">
                        {formatRMCompact(prod.priceSen)}
                      </div>
                      <div className="tabular-nums text-[11px] font-medium text-fujing-warning">
                        VIP {formatRMCompact(prod.memberPriceSen)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openQuickSheet(prod)}
                      aria-label={`选择规格加入购物车 ${prod.name}`}
                      className="fujing-btn-gradient flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-sm transition active:scale-90"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick-Spec Add-to-Cart Bottom Sheet */}
      {sheetProduct && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-fujing-text/35 backdrop-blur-xs sm:items-center sm:p-4"
          onClick={() => setSheetProduct(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md space-y-4 rounded-t-[28px] bg-white p-5 shadow-hero sm:rounded-[28px]"
          >
            <div className="flex items-start gap-3">
              <img
                src={sheetProduct.image}
                alt={sheetProduct.name}
                className="h-20 w-20 shrink-0 rounded-2xl object-cover bg-fujing-surfaceSecondary"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif text-base font-bold text-fujing-text">
                    {sheetProduct.name}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setSheetProduct(null)}
                    aria-label="关闭"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-fujing-surfaceSecondary text-fujing-text"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-1 flex items-baseline gap-2">
                  <span className="tabular-nums font-inter text-lg font-bold text-fujing-btn">
                    {formatRMCompact(sheetProduct.memberPriceSen)}
                  </span>
                  <span className="text-xs text-fujing-textMuted line-through">
                    {formatRMCompact(sheetProduct.priceSen)}
                  </span>
                </div>
                <div className="text-[11px] text-fujing-textMuted">库存 {sheetProduct.stock} 件</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-semibold text-fujing-textSecondary">选择规格</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {sheetProduct.specs.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSheetSpec(sp)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                      sheetSpec === sp
                        ? "border-fujing-btn bg-brand-light text-fujing-btn"
                        : "border-fujing-border bg-white text-fujing-textSecondary"
                    }`}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-fujing-textSecondary">购买数量</span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSheetQty((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-fujing-border"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-6 text-center font-inter text-sm font-bold">{sheetQty}</span>
                <button
                  type="button"
                  onClick={() => setSheetQty((q) => Math.min(sheetProduct.stock, q + 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-fujing-border"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  addToCart(sheetProduct.id, sheetQty, sheetSpec);
                  setSheetProduct(null);
                }}
                className="flex-1 min-h-[46px] rounded-2xl border border-fujing-btn bg-brand-light text-sm font-semibold text-fujing-btn"
              >
                加入购物车
              </button>
              <button
                type="button"
                onClick={() => {
                  addToCart(sheetProduct.id, sheetQty, sheetSpec);
                  setSheetProduct(null);
                  router.push("/checkout");
                }}
                className="fujing-btn-gradient flex-1 min-h-[46px] rounded-2xl text-sm font-semibold text-white"
              >
                立即购买
              </button>
            </div>
          </div>
        </div>
      )}
    </MemberShell>
  );
}
