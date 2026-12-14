"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { SubPageHeader } from "@/components/shared/SubPageHeader";
import { useDemoStore } from "@/store/useDemoStore";
import type { Order } from "@/types/domain";
import { formatRM } from "@/utils/format";

const PAYMENT_METHODS: Order["paymentMethod"][] = [
  "FPX",
  "DuitNow QR",
  "Credit / Debit Card",
  "Bank Transfer"
];

function CheckoutInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const couponId = searchParams.get("coupon") || undefined;

  const addresses = useDemoStore((s) => s.addresses);
  const cart = useDemoStore((s) => s.cart);
  const products = useDemoStore((s) => s.products);
  const member = useDemoStore((s) => s.member);
  const coupons = useDemoStore((s) => s.coupons);
  const simulateCheckout = useDemoStore((s) => s.simulateCheckout);

  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];
  const [recipient, setRecipient] = useState(defaultAddr?.recipient || member.name);
  const [phone, setPhone] = useState(defaultAddr?.phone || member.phone);
  const [addressLine, setAddressLine] = useState(defaultAddr?.addressLine || "");
  const [stateName, setStateName] = useState(defaultAddr?.state || "Kuala Lumpur");
  const [city, setCity] = useState(defaultAddr?.city || "Kuala Lumpur");
  const [postcode, setPostcode] = useState(defaultAddr?.postcode || "50450");
  const [paymentMethod, setPaymentMethod] = useState<Order["paymentMethod"]>("FPX");

  const isVip = member.membershipTier !== "FREE";
  const selectedLines = cart
    .filter((c) => c.selected)
    .map((ci) => {
      const p = products.find((prod) => prod.id === ci.productId);
      return p ? { ci, p, price: isVip ? p.memberPriceSen : p.priceSen } : null;
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotalSen = selectedLines.reduce((s, l) => s + l.price * l.ci.quantity, 0);
  const coupon = couponId ? coupons.find((c) => c.id === couponId && !c.used) : undefined;
  const discountSen = coupon && subtotalSen >= coupon.minSpendSen ? coupon.discountSen : 0;
  const shippingSen = subtotalSen >= 15000 ? 0 : 800;
  const totalSen = Math.max(0, subtotalSen - discountSen + shippingSen);

  const runPayment = (simulateFail: boolean) => {
    const res = simulateCheckout({
      address: {
        id: "addr-checkout",
        recipient,
        phone,
        addressLine,
        state: stateName,
        city,
        postcode,
        isDefault: true
      },
      paymentMethod,
      couponId,
      simulateFail
    });
    if (res.ok && res.orderId) {
      router.push(`/checkout/success?orderId=${res.orderId}`);
    } else {
      router.push(`/checkout/failed?reason=${encodeURIComponent(res.error || "模拟付款失败")}`);
    }
  };

  return (
    <div className="min-h-screen bg-fujing-bg pb-12">
      <SubPageHeader title="确认订单与结算" backHref="/cart" />

      <main className="mx-auto max-w-2xl space-y-4 px-4 pt-4">
        {/* DEMO MODE Banner */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-fujing-gold/50 bg-fujing-goldLight p-3.5 text-xs text-fujing-warning">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <strong>DEMO MODE</strong> — 模拟交易，不会产生真实扣款或真实佣金。
          </div>
        </div>

        {/* Shipping Form */}
        <section className="fujing-card space-y-3 p-4">
          <h2 className="font-serif text-base font-semibold text-fujing-text">收货信息</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="收货人姓名"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="手机号码"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
            />
          </div>
          <input
            value={addressLine}
            onChange={(e) => setAddressLine(e.target.value)}
            placeholder="详细收货地址"
            className="h-10 w-full rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
          />
          <div className="grid grid-cols-3 gap-2">
            <input
              value={stateName}
              onChange={(e) => setStateName(e.target.value)}
              placeholder="州属"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
            />
            <input
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="城市"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
            />
            <input
              value={postcode}
              onChange={(e) => setPostcode(e.target.value)}
              placeholder="Postcode"
              className="h-10 rounded-xl border border-fujing-border bg-fujing-bg px-3 text-xs text-fujing-text"
            />
          </div>
        </section>

        {/* Payment Method */}
        <section className="fujing-card space-y-2.5 p-4">
          <h2 className="font-serif text-base font-semibold text-fujing-text">
            预留付款方式（Demo 模拟）
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {PAYMENT_METHODS.map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setPaymentMethod(pm)}
                className={`rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                  paymentMethod === pm
                    ? "border-fujing-btn bg-brand-light text-fujing-btn"
                    : "border-fujing-border bg-white text-fujing-textSecondary"
                }`}
              >
                {pm}
              </button>
            ))}
          </div>
        </section>

        {/* Summary */}
        <section className="fujing-card space-y-2 p-4 text-xs">
          <h2 className="font-serif text-base font-semibold text-fujing-text">商品明细</h2>
          {selectedLines.map(({ ci, p, price }) => (
            <div key={`${ci.productId}-${ci.spec}`} className="flex justify-between py-1">
              <span>
                {p.name} ({ci.spec}) × {ci.quantity}
              </span>
              <span className="tabular-nums font-inter font-semibold">
                {formatRM(price * ci.quantity)}
              </span>
            </div>
          ))}
          <div className="border-t border-fujing-border pt-2 flex justify-between text-sm font-bold text-fujing-btn">
            <span>应付总额</span>
            <span className="tabular-nums font-inter">{formatRM(totalSen)}</span>
          </div>
        </section>

        {/* Simulate Success / Failure */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          <button
            type="button"
            disabled={selectedLines.length === 0}
            onClick={() => runPayment(false)}
            className="fujing-btn-gradient inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-2xl text-sm font-semibold text-white shadow-sm disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" />
            模拟付款成功
          </button>
          <button
            type="button"
            disabled={selectedLines.length === 0}
            onClick={() => runPayment(true)}
            className="min-h-[48px] rounded-2xl border border-fujing-danger/40 bg-white text-sm font-semibold text-fujing-danger"
          >
            模拟付款失败
          </button>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">加载结算页...</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
