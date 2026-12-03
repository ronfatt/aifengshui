import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/api-auth";
import {
  createDokuCheckoutPayment,
  dokuCurrency,
  dokuEnvironment,
  formatDokuAmount,
  getPublicAppUrl,
  isDokuConfigured
} from "@/lib/doku";
import type { MembershipTier, PartnerPackage } from "@/lib/types";

type CheckoutBody = {
  orderType?: "subscription" | "agent_package" | "credit_topup";
  membershipTier?: MembershipTier;
  partnerPackage?: PartnerPackage;
  productId?: string;
};

type CheckoutProduct = {
  productId: string;
  orderType: "subscription" | "agent_package" | "credit_topup";
  amountCents: number;
  creditAmount: number;
  membershipTier?: MembershipTier;
  partnerPackage?: PartnerPackage;
  detail: string;
  description: string;
};

const checkoutProducts: Record<string, CheckoutProduct> = {
  subscription_tactical: {
    productId: "subscription_tactical",
    orderType: "subscription",
    amountCents: 2900,
    creditAmount: 1200,
    membershipTier: "tactical",
    detail: "AI Feng Shui Master - Tactical Membership",
    description: "进阶会员版 RM29 / 月，含 1,200 点"
  },
  subscription_strategic: {
    productId: "subscription_strategic",
    orderType: "subscription",
    amountCents: 4900,
    creditAmount: 3000,
    membershipTier: "strategic",
    detail: "AI Feng Shui Master - Strategic Membership",
    description: "高阶战略版 RM49 / 月，含 3,000 点"
  },
  package_startup_8888: {
    productId: "package_startup_8888",
    orderType: "agent_package",
    amountCents: 980000,
    creditAmount: 9800,
    partnerPackage: "startup_8888",
    detail: "AI Feng Shui Master - Startup Partner Package",
    description: "RM9,800 创业启动配套"
  },
  package_partner_16888: {
    productId: "package_partner_16888",
    orderType: "agent_package",
    amountCents: 1680000,
    creditAmount: 16800,
    partnerPackage: "partner_16888",
    detail: "AI Feng Shui Master - Business Partner Package",
    description: "RM16,800 事业合伙人配套"
  },
  package_regional_38888: {
    productId: "package_regional_38888",
    orderType: "agent_package",
    amountCents: 3800000,
    creditAmount: 38000,
    partnerPackage: "regional_38888",
    detail: "AI Feng Shui Master - Regional Partner Package",
    description: "RM38,000 区域代理配套"
  },
  "five-element-bracelet": {
    productId: "five-element-bracelet",
    orderType: "credit_topup",
    amountCents: 18800,
    creditAmount: 80,
    detail: "AI Feng Shui - Five Element Bracelet",
    description: "五行平衡手串（RM188 · 赠 80 点）"
  },
  "wealth-crystal-ornament": {
    productId: "wealth-crystal-ornament",
    orderType: "credit_topup",
    amountCents: 32800,
    creditAmount: 150,
    detail: "AI Feng Shui - Wealth Crystal Ornament",
    description: "招财水晶摆件（RM328 · 赠 150 点）"
  },
  "energy-aroma-box": {
    productId: "energy-aroma-box",
    orderType: "credit_topup",
    amountCents: 12800,
    creditAmount: 50,
    detail: "AI Feng Shui - Energy Aroma Box",
    description: "开运香氛能量盒（RM128 · 赠 50 点）"
  },
  "office-layout-kit": {
    productId: "office-layout-kit",
    orderType: "credit_topup",
    amountCents: 68800,
    creditAmount: 300,
    detail: "AI Feng Shui - Office Layout Kit",
    description: "办公室布局套装（RM688 · 赠 300 点）"
  },
  "wealth-wallet-card": {
    productId: "wealth-wallet-card",
    orderType: "credit_topup",
    amountCents: 9800,
    creditAmount: 30,
    detail: "AI Feng Shui - Wealth Wallet Card",
    description: "招财能量钱包卡（RM98 · 赠 30 点）"
  }
};

function resolveCheckoutProduct(body: CheckoutBody) {
  if (body.productId && checkoutProducts[body.productId]) return checkoutProducts[body.productId];

  if (body.orderType === "subscription" && body.membershipTier === "tactical") {
    return checkoutProducts.subscription_tactical;
  }

  if (body.orderType === "subscription" && body.membershipTier === "strategic") {
    return checkoutProducts.subscription_strategic;
  }

  if (body.orderType === "agent_package" && body.partnerPackage === "startup_8888") {
    return checkoutProducts.package_startup_8888;
  }

  if (body.orderType === "agent_package" && body.partnerPackage === "partner_16888") {
    return checkoutProducts.package_partner_16888;
  }

  if (body.orderType === "agent_package" && body.partnerPackage === "regional_38888") {
    return checkoutProducts.package_regional_38888;
  }

  return null;
}

function createOrderNo() {
  const random = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `DK${Date.now()}${random}`;
}

export async function POST(request: Request) {
  const { supabase, user, errorResponse } = await requireAuthenticatedUser(request);
  if (errorResponse) return errorResponse;

  if (!supabase || !user) {
    return NextResponse.json({ error: "付款服务暂时无法读取会员资料。" }, { status: 500 });
  }

  if (!isDokuConfigured) {
    return NextResponse.json(
      { error: "DOKU 尚未配置。请在 Vercel 环境变量加入 DOKU_CLIENT_ID 与 DOKU_SECRET_KEY。" },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => ({}))) as CheckoutBody;
  const product = resolveCheckoutProduct(body);

  if (!product) {
    return NextResponse.json({ error: "付款项目不存在或暂未开放。" }, { status: 400 });
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id,full_name,email,phone")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json({ error: "找不到会员资料，请先完成注册资料。" }, { status: 404 });
  }

  const appUrl = getPublicAppUrl(request);
  const orderNo = createOrderNo();
  const { data: order, error: orderError } = await supabase
    .from("payment_orders")
    .insert({
      order_no: orderNo,
      user_id: user.id,
      order_type: product.orderType,
      status: "pending",
      payment_status: "pending",
      payment_method: "doku",
      currency: dokuCurrency,
      amount_cents: product.amountCents,
      credit_amount: product.creditAmount,
      membership_tier: product.membershipTier || null,
      partner_package: product.partnerPackage || null,
      description: product.description,
      metadata: {
        productId: product.productId,
        checkoutEnvironment: dokuEnvironment,
        returnUrl: `${appUrl}/dashboard`
      }
    })
    .select("id,order_no")
    .single();

  if (orderError || !order) {
    return NextResponse.json(
      { error: "创建付款订单失败。请确认 Supabase 已执行最新 payment_orders SQL。", detail: orderError?.message },
      { status: 500 }
    );
  }

  try {
    const checkout = await createDokuCheckoutPayment({
      orderNo: order.order_no,
      product,
      customer: {
        id: profile.id,
        name: profile.full_name || user.email || "AI Feng Shui Member",
        email: profile.email || user.email || "",
        phone: profile.phone
      },
      appUrl
    });

    await supabase
      .from("payment_orders")
      .update({
        metadata: {
          productId: product.productId,
          checkoutEnvironment: dokuEnvironment,
          dokuRequestId: checkout.requestId,
          returnUrl: `${appUrl}/dashboard`
        },
        updated_at: new Date().toISOString()
      })
      .eq("id", order.id);

    return NextResponse.json({
      orderId: order.id,
      orderNo: order.order_no,
      amount: formatDokuAmount(product.amountCents),
      currency: dokuCurrency,
      environment: dokuEnvironment,
      paymentUrl: checkout.paymentUrl
    });
  } catch (error) {
    await supabase
      .from("payment_orders")
      .update({
        payment_status: "failed",
        status: "failed",
        metadata: {
          productId: product.productId,
          checkoutEnvironment: dokuEnvironment,
          checkoutError: error instanceof Error ? error.message : "Unknown DOKU checkout error"
        },
        updated_at: new Date().toISOString()
      })
      .eq("id", order.id);

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "DOKU 付款订单创建失败，请稍后再试。" },
      { status: 502 }
    );
  }
}
