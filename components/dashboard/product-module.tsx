"use client";

import Link from "next/link";
import { ChevronRight, Gift, ShoppingBag } from "lucide-react";
import { dashboardProducts } from "@/lib/data";

export function ProductModule() {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#0D1012]/90 p-4">
        <div className="flex items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#C79A54]/35 bg-[#C79A54]/15 text-[#E8D4A8]">
            <ShoppingBag className="size-5" />
          </span>
          <div>
            <h2 className="text-base font-bold text-white sm:text-lg">开运好物</h2>
            <p className="text-xs text-white/60">下单即赠对应 AI 点数</p>
          </div>
        </div>
        <span className="rounded-full border border-[#C79A54]/30 bg-[#C79A54]/15 px-3 py-1 text-xs font-bold text-[#E8D4A8]">
          {dashboardProducts.length} 款
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {dashboardProducts.map((product) => (
          <Link
            key={product.slug}
            href={`/dashboard/products/${product.slug}`}
            className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D1012]/90 transition hover:border-[#C79A54]/50 active:scale-[0.98]"
          >
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#13171A]">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
              <span className="absolute left-2 top-2 rounded-full border border-white/15 bg-black/70 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                {product.category}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-3">
              <div>
                <h3 className="line-clamp-1 text-sm font-bold text-white">{product.name}</h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-4 text-white/60">
                  {product.description}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-1 border-t border-white/10 pt-2.5">
                <div>
                  <span className="block text-sm font-bold text-[#E8D4A8]">{product.price}</span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#04c9db]">
                    <Gift className="size-3" /> {product.points}
                  </span>
                </div>
                <span className="grid size-7 place-items-center rounded-full bg-white/5 text-white/70 group-hover:bg-[#C79A54] group-hover:text-[#050607]">
                  <ChevronRight className="size-4" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
