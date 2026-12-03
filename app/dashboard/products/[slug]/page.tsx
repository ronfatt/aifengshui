import Link from "next/link";
import { ArrowLeft, CheckCircle2, Gift } from "lucide-react";
import { AppShell } from "@/components/shell";
import { ProductCheckoutActions } from "@/components/dashboard/product-checkout-actions";
import { dashboardProducts } from "@/lib/data";

type ProductPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return dashboardProducts.map((product) => ({
    slug: product.slug
  }));
}

export default async function ProductDetailPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const product = dashboardProducts.find((item) => item.slug === slug) || dashboardProducts[0];

  return (
    <AppShell>
      <main className="min-h-screen px-3 pb-28 pt-4 sm:px-5 sm:py-8">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0D1012]/90 px-3.5 py-2 text-xs font-semibold text-white/80 transition hover:border-[#C79A54]/40 hover:text-white"
          >
            <ArrowLeft className="size-3.5 text-[#C79A54]" /> 返回会员中心
          </Link>

          <section className="mt-4 overflow-hidden rounded-2xl border border-white/10 bg-[#0D1012]/90 shadow-[0_20px_50px_rgba(0,0,0,0.5)] lg:grid lg:grid-cols-[0.95fr_1.05fr]">
            <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#13171A] lg:aspect-auto lg:min-h-[420px]">
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
              <span className="absolute left-3 top-3 rounded-full border border-[#C79A54]/40 bg-black/75 px-3 py-1 text-xs font-semibold text-[#E8D4A8] backdrop-blur-md">
                {product.category}
              </span>
            </div>

            <div className="p-4 sm:p-6 md:p-8">
              <h1 className="font-serif text-2xl font-bold text-white sm:text-3xl">{product.name}</h1>
              <p className="mt-2.5 text-sm leading-6 text-white/75">{product.description}</p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="rounded-2xl border border-[#C79A54]/30 bg-[#13171A] p-3.5">
                  <p className="text-[11px] text-white/55">结缘价</p>
                  <p className="mt-1 text-2xl font-bold text-[#E8D4A8]">{product.price}</p>
                </div>
                <div className="rounded-2xl border border-[#04c9db]/30 bg-[#04c9db]/10 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-[#04c9db]">
                    <Gift className="size-3.5" />
                    <span>下单赠送</span>
                  </div>
                  <p className="mt-1 text-lg font-bold text-white">{product.points}</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-[#13171A] p-3.5">
                <p className="text-xs font-bold text-[#E8D4A8]">适合人群</p>
                <p className="mt-1 text-xs leading-5 text-white/75 sm:text-sm">{product.idealFor}</p>
              </div>

              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {product.highlights.map((item) => (
                  <p
                    key={item}
                    className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#13171A]/70 px-3 py-2.5 text-xs font-medium text-white/85"
                  >
                    <CheckCircle2 className="size-4 shrink-0 text-[#C79A54]" />
                    <span>{item}</span>
                  </p>
                ))}
              </div>

              <ProductCheckoutActions
                slug={product.slug}
                name={product.name}
                price={product.price}
                points={product.points}
              />
            </div>
          </section>
        </div>
      </main>
    </AppShell>
  );
}
