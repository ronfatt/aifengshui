"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { SupportedLocale } from "@/config/brand";
import { DEMO_WITHDRAWAL_CONFIG } from "@/config/features";
import {
  INITIAL_ADDRESSES,
  INITIAL_BANK_ACCOUNTS,
  INITIAL_BOOKINGS,
  INITIAL_COMMISSIONS,
  INITIAL_CONSULTANTS,
  INITIAL_COUPONS,
  INITIAL_COURSES,
  INITIAL_ENROLLED_COURSES,
  INITIAL_FAVORITE_IDS,
  INITIAL_MEMBER,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_POINTS_GIFTS,
  INITIAL_PRODUCTS,
  INITIAL_PROMO_MATERIALS,
  INITIAL_TEAM_MEMBERS,
  INITIAL_WALLET_LEDGER,
  INITIAL_WISHES,
  INITIAL_WITHDRAWALS
} from "@/data/mock/demo-seed";
import type {
  AppPreferences,
  BankAccount,
  CartItem,
  CommissionRecord,
  Consultant,
  ConsultationBooking,
  CouponItem,
  Course,
  DemoIdentityPreset,
  EnrolledCourse,
  GiftRedemption,
  MemberProfile,
  NotificationItem,
  Order,
  OrderStatus,
  PointsGiftItem,
  Product,
  PromotionMaterial,
  ShippingAddress,
  TeamMember,
  WalletLedgerEntry,
  WishItem,
  WithdrawalRequest
} from "@/types/domain";
import { getMalaysiaDateKey } from "@/utils/format";

export type ToastMessage = {
  id: string;
  type: "success" | "error" | "info";
  text: string;
};

type DemoState = {
  isAuthenticated: boolean;
  demoIdentity: DemoIdentityPreset;
  member: MemberProfile;
  preferences: AppPreferences;

  // Wallet accounting (all in integer sen)
  availableBalanceSen: number;
  pendingCommissionSen: number;
  withdrawalProcessingSen: number;
  totalWithdrawnSen: number;

  // Check-in
  checkedInDates: string[];
  checkInStreak: number;
  lastBlessingDate: string | null;

  // Domain Collections
  products: Product[];
  pointsGifts: PointsGiftItem[];
  giftRedemptions: GiftRedemption[];
  courses: Course[];
  enrolledCourses: EnrolledCourse[];
  consultants: Consultant[];
  bookings: ConsultationBooking[];
  teamMembers: TeamMember[];
  cart: CartItem[];
  favoriteProductIds: string[];
  favoriteCourseIds: string[];
  addresses: ShippingAddress[];
  bankAccounts: BankAccount[];
  orders: Order[];
  walletLedger: WalletLedgerEntry[];
  withdrawals: WithdrawalRequest[];
  commissions: CommissionRecord[];
  notifications: NotificationItem[];
  coupons: CouponItem[];
  promoMaterials: PromotionMaterial[];
  wishes: WishItem[];

  // Ephemeral toast
  toast: ToastMessage | null;
  showToast: (text: string, type?: ToastMessage["type"]) => void;
  clearToast: () => void;

  // Auth & Identity
  loginDemo: (preset?: DemoIdentityPreset) => void;
  switchDemoIdentity: (preset: DemoIdentityPreset) => void;
  registerDemo: (input: {
    name: string;
    displayName: string;
    email: string;
    phone: string;
    sponsorCode?: string;
  }) => { ok: boolean; error?: string };
  logoutDemo: () => void;
  updateMemberProfile: (patch: Partial<MemberProfile>) => void;

  // Preferences
  setLocale: (locale: SupportedLocale) => void;
  toggleHideAmounts: () => void;
  updatePreferences: (patch: Partial<AppPreferences>) => void;

  // Check-in & Wishing Tree & Fortune God
  performDailyCheckIn: () => { ok: boolean; pointsAwarded: number; message: string };
  addWish: (content: string, category: WishItem["category"]) => void;
  claimDailyBlessing: () => { ok: boolean; message: string };

  // Shop & Cart & Checkout & Points Gift Redemption
  redeemPointsGift: (giftId: string) => { ok: boolean; redeemCode?: string; error?: string };
  toggleFavoriteProduct: (productId: string) => void;
  addToCart: (productId: string, quantity?: number, spec?: string) => void;
  updateCartQuantity: (productId: string, spec: string, delta: number) => void;
  toggleCartItemSelected: (productId: string, spec: string) => void;
  toggleSelectAllCart: (selected: boolean) => void;
  removeFromCart: (productId: string, spec: string) => void;
  simulateCheckout: (input: {
    address: ShippingAddress;
    paymentMethod: Order["paymentMethod"];
    couponId?: string;
    simulateFail?: boolean;
  }) => { ok: boolean; orderId?: string; error?: string };

  // Orders
  updateOrderStatus: (orderId: string, status: OrderStatus, reason?: string) => void;
  requestOrderRefund: (orderId: string, reason: string) => void;

  // Courses
  toggleFavoriteCourse: (courseId: string) => void;
  enrollCourse: (input: {
    courseId: string;
    sessionLabel: string;
    attendeeName: string;
    attendeePhone: string;
  }) => { ok: boolean; enrollmentId?: string; error?: string };
  toggleCourseChapterComplete: (enrollmentId: string, chapterId: string) => void;

  // Consultation Bookings
  createBooking: (input: {
    consultantId: string;
    serviceType: string;
    mode: "线上咨询" | "线下咨询";
    date: string;
    timeSlot: string;
    notes?: string;
  }) => { ok: boolean; bookingId?: string; error?: string };
  cancelBooking: (bookingId: string) => void;
  rescheduleBooking: (bookingId: string, date: string, timeSlot: string) => void;

  // Wallet & Withdrawals & Bank Accounts
  submitWithdrawal: (input: {
    amountSen: number;
    bankAccountId: string;
    note?: string;
  }) => { ok: boolean; withdrawalId?: string; error?: string };
  addBankAccount: (account: Omit<BankAccount, "id">) => void;
  addAddress: (addr: Omit<ShippingAddress, "id">) => void;

  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Admin Demo Mutations (live sync to Member Frontend!)
  adminUpdateProduct: (id: string, patch: Partial<Product>) => void;
  adminAddProduct: (product: Omit<Product, "id">) => void;
  adminUpdateCourse: (id: string, patch: Partial<Course>) => void;
  adminUpdateWithdrawalStatus: (id: string, status: WithdrawalRequest["status"]) => void;

  // Reset Demo Data
  resetDemoData: () => void;
};

function getInitialSnapshot() {
  return {
    isAuthenticated: true,
    demoIdentity: "promoter" as DemoIdentityPreset,
    member: { ...INITIAL_MEMBER },
    preferences: {
      locale: "zh-CN" as SupportedLocale,
      hideAmounts: false,
      notificationsEnabled: true,
      marketingEnabled: true
    },
    availableBalanceSen: 128000, // RM 1,280.00
    pendingCommissionSen: 36000, // RM 360.00
    withdrawalProcessingSen: 0,
    totalWithdrawnSen: 200000, // RM 2,000.00
    checkedInDates: ["2026-12-11", "2026-12-12", "2026-12-13"],
    checkInStreak: 3,
    lastBlessingDate: null as string | null,
    products: INITIAL_PRODUCTS.map((p) => ({ ...p })),
    pointsGifts: INITIAL_POINTS_GIFTS.map((g) => ({ ...g })),
    giftRedemptions: [] as GiftRedemption[],
    courses: INITIAL_COURSES.map((c) => ({ ...c })),
    enrolledCourses: INITIAL_ENROLLED_COURSES.map((e) => ({ ...e })),
    consultants: INITIAL_CONSULTANTS.map((c) => ({ ...c })),
    bookings: INITIAL_BOOKINGS.map((b) => ({ ...b })),
    teamMembers: INITIAL_TEAM_MEMBERS.map((t) => ({ ...t })),
    cart: [
      { productId: "prod-1", quantity: 1, selected: true, spec: "8mm 冰润款" },
      { productId: "prod-4", quantity: 1, selected: true, spec: "天青釉莲花款" }
    ] as CartItem[],
    favoriteProductIds: [...INITIAL_FAVORITE_IDS],
    favoriteCourseIds: ["course-1"],
    addresses: INITIAL_ADDRESSES.map((a) => ({ ...a })),
    bankAccounts: INITIAL_BANK_ACCOUNTS.map((b) => ({ ...b })),
    orders: INITIAL_ORDERS.map((o) => ({ ...o })),
    walletLedger: INITIAL_WALLET_LEDGER.map((w) => ({ ...w })),
    withdrawals: INITIAL_WITHDRAWALS.map((w) => ({ ...w })),
    commissions: INITIAL_COMMISSIONS.map((c) => ({ ...c })),
    notifications: INITIAL_NOTIFICATIONS.map((n) => ({ ...n })),
    coupons: INITIAL_COUPONS.map((c) => ({ ...c })),
    promoMaterials: INITIAL_PROMO_MATERIALS.map((p) => ({ ...p })),
    wishes: INITIAL_WISHES.map((w) => ({ ...w })),
    toast: null as ToastMessage | null
  };
}

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      ...getInitialSnapshot(),

      showToast: (text, type = "success") => {
        const id = `toast-${Date.now()}`;
        set({ toast: { id, text, type } });
        if (typeof window !== "undefined") {
          setTimeout(() => {
            if (get().toast?.id === id) set({ toast: null });
          }, 3200);
        }
      },

      clearToast: () => set({ toast: null }),

      loginDemo: (preset = "promoter") => {
        get().switchDemoIdentity(preset);
        set({ isAuthenticated: true });
      },

      switchDemoIdentity: (preset) => {
        if (preset === "customer") {
          set({
            isAuthenticated: true,
            demoIdentity: "customer",
            member: {
              ...INITIAL_MEMBER,
              displayName: "Ronnie (普通会员)",
              membershipTier: "FREE",
              promoterActive: false,
              businessRoles: ["CUSTOMER"],
              systemRole: "MEMBER"
            }
          });
          get().showToast("已进入「01. 普通会员」体验身份", "info");
        } else if (preset === "vip") {
          set({
            isAuthenticated: true,
            demoIdentity: "vip",
            member: {
              ...INITIAL_MEMBER,
              displayName: "Ronnie",
              membershipTier: "VIP",
              promoterActive: false,
              businessRoles: ["CUSTOMER"],
              systemRole: "MEMBER"
            }
          });
          get().showToast("已进入「02. VIP 会员」体验身份", "info");
        } else if (preset === "promoter") {
          set({
            isAuthenticated: true,
            demoIdentity: "promoter",
            member: {
              ...INITIAL_MEMBER,
              displayName: "Ronnie",
              membershipTier: "VIP",
              promoterActive: true,
              businessRoles: ["CUSTOMER", "PROMOTER"],
              systemRole: "MEMBER"
            }
          });
          get().showToast("已进入「03. 推广会员」体验身份", "info");
        } else if (preset === "leader") {
          set({
            isAuthenticated: true,
            demoIdentity: "leader",
            member: {
              ...INITIAL_MEMBER,
              displayName: "Ronnie (团队领导)",
              membershipTier: "PREMIUM",
              promoterActive: true,
              businessRoles: ["CUSTOMER", "PROMOTER", "TEAM_LEADER"],
              systemRole: "MEMBER"
            }
          });
          get().showToast("已进入「04. 团队领导」体验身份", "info");
        } else {
          // Simulated Admin Demo only — NEVER grants real production admin permissions
          set({
            isAuthenticated: true,
            demoIdentity: "admin",
            member: {
              ...INITIAL_MEMBER,
              displayName: "Demo 管理员",
              membershipTier: "PREMIUM",
              promoterActive: true,
              businessRoles: ["CUSTOMER", "PROMOTER", "TEAM_LEADER"],
              systemRole: "MEMBER"
            }
          });
          get().showToast("已进入「05. 管理员 Demo」独立模拟环境", "info");
        }
      },

      registerDemo: (input) => {
        const sponsor = input.sponsorCode?.trim().toUpperCase() || null;
        if (sponsor && sponsor === "RON10086" && input.email === INITIAL_MEMBER.email) {
          return { ok: false, error: "不能推荐自己成为下级。" };
        }
        set({
          isAuthenticated: true,
          demoIdentity: "vip",
          member: {
            ...INITIAL_MEMBER,
            name: input.name,
            displayName: input.displayName || input.name,
            email: input.email,
            phone: input.phone,
            sponsorCode: sponsor,
            referralCode: `FJ${Math.floor(10000 + Math.random() * 89999)}`
          }
        });
        return { ok: true };
      },

      logoutDemo: () => {
        set({ isAuthenticated: false });
        get().showToast("已退出 Demo 登录状态", "info");
      },

      updateMemberProfile: (patch) => {
        set((s) => ({ member: { ...s.member, ...patch } }));
        get().showToast("个人资料已更新");
      },

      setLocale: (locale) => {
        set((s) => ({ preferences: { ...s.preferences, locale } }));
        get().showToast(`语言已切换为 ${locale}`);
      },

      toggleHideAmounts: () =>
        set((s) => ({
          preferences: { ...s.preferences, hideAmounts: !s.preferences.hideAmounts }
        })),

      updatePreferences: (patch) =>
        set((s) => ({ preferences: { ...s.preferences, ...patch } })),

      performDailyCheckIn: () => {
        const today = getMalaysiaDateKey();
        const state = get();
        if (state.checkedInDates.includes(today)) {
          return { ok: false, pointsAwarded: 0, message: "今日已签到，明天再来领取福气值吧。" };
        }
        const nextStreak = state.checkInStreak + 1;
        const pointsAwarded = nextStreak % 7 === 0 ? 80 : 20;
        set({
          checkedInDates: [...state.checkedInDates, today],
          checkInStreak: nextStreak,
          member: { ...state.member, points: state.member.points + pointsAwarded }
        });
        get().showToast(`签到成功！获得 +${pointsAwarded} 福气值`);
        return { ok: true, pointsAwarded, message: `签到成功！获得 +${pointsAwarded} 福气值` };
      },

      addWish: (content, category) => {
        const trimmed = content.trim();
        if (!trimmed) return;
        const now = new Date();
        const createdAt = `${getMalaysiaDateKey(now)} ${now.toTimeString().slice(0, 5)}`;
        set((s) => ({
          wishes: [
            {
              id: `wish-${Date.now()}`,
              content: trimmed,
              category,
              createdAt,
              privateOnly: true
            },
            ...s.wishes
          ]
        }));
        get().showToast("祈愿牌已挂上姻缘树（仅自己可见）");
      },

      claimDailyBlessing: () => {
        const today = getMalaysiaDateKey();
        if (get().lastBlessingDate === today) {
          return { ok: false, message: "今日文化祝福卡已领取，明日再来迎福。" };
        }
        set((s) => ({
          lastBlessingDate: today,
          member: { ...s.member, points: s.member.points + 10 }
        }));
        get().showToast("已领取今日财神祝福卡，附赠 +10 福气值");
        return { ok: true, message: "喜迎今日祝福卡！福气值 +10" };
      },

      redeemPointsGift: (giftId) => {
        const state = get();
        const gift = state.pointsGifts.find((g) => g.id === giftId);
        if (!gift) return { ok: false, error: "找不到该赠品。" };
        if (gift.stock <= 0) return { ok: false, error: "该赠品已兑完。" };
        if (state.member.points < gift.pointsCost) {
          return {
            ok: false,
            error: `福气值不足，还差 ${(gift.pointsCost - state.member.points).toLocaleString()} 福气值。`
          };
        }

        const now = new Date();
        const redeemCode = `GIFT-${getMalaysiaDateKey(now).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 899)}`;
        const entry: GiftRedemption = {
          id: `gr-${Date.now()}`,
          redeemCode,
          giftId: gift.id,
          giftName: gift.name,
          pointsSpent: gift.pointsCost,
          giftType: gift.giftType,
          status: gift.giftType === "电子礼券" ? "已兑换" : "待发货",
          redeemedAt: `${getMalaysiaDateKey(now)} ${now.toTimeString().slice(0, 5)}`
        };

        set((s) => ({
          member: {
            ...s.member,
            points: s.member.points - gift.pointsCost,
            couponsCount:
              gift.giftType === "电子礼券" ? s.member.couponsCount + 1 : s.member.couponsCount
          },
          pointsGifts: s.pointsGifts.map((g) =>
            g.id === giftId ? { ...g, stock: Math.max(0, g.stock - 1) } : g
          ),
          giftRedemptions: [entry, ...s.giftRedemptions],
          notifications: [
            {
              id: `nt-${Date.now()}`,
              category: "活动通知",
              title: `福气赠品兑换成功 · ${gift.name}`,
              body: `已消耗 ${gift.pointsCost.toLocaleString()} 福气值，兑换码：${redeemCode}。`,
              href: "/shop",
              read: false,
              createdAt: entry.redeemedAt
            },
            ...s.notifications
          ]
        }));
        get().showToast(`兑换成功！消耗 ${gift.pointsCost.toLocaleString()} 福气值`);
        return { ok: true, redeemCode };
      },

      toggleFavoriteProduct: (productId) => {
        set((s) => {
          const exists = s.favoriteProductIds.includes(productId);
          return {
            favoriteProductIds: exists
              ? s.favoriteProductIds.filter((id) => id !== productId)
              : [...s.favoriteProductIds, productId]
          };
        });
      },

      addToCart: (productId, quantity = 1, spec) => {
        const product = get().products.find((p) => p.id === productId);
        if (!product) return;
        const chosenSpec = spec || product.specs[0] || "标准款";
        set((s) => {
          const existing = s.cart.find(
            (c) => c.productId === productId && c.spec === chosenSpec
          );
          if (existing) {
            return {
              cart: s.cart.map((c) =>
                c.productId === productId && c.spec === chosenSpec
                  ? { ...c, quantity: Math.min(product.stock, c.quantity + quantity), selected: true }
                  : c
              )
            };
          }
          return {
            cart: [...s.cart, { productId, quantity, selected: true, spec: chosenSpec }]
          };
        });
        get().showToast(`已将「${product.name}」加入购物车`);
      },

      updateCartQuantity: (productId, spec, delta) => {
        set((s) => ({
          cart: s.cart
            .map((c) =>
              c.productId === productId && c.spec === spec
                ? { ...c, quantity: Math.max(0, c.quantity + delta) }
                : c
            )
            .filter((c) => c.quantity > 0)
        }));
      },

      toggleCartItemSelected: (productId, spec) => {
        set((s) => ({
          cart: s.cart.map((c) =>
            c.productId === productId && c.spec === spec ? { ...c, selected: !c.selected } : c
          )
        }));
      },

      toggleSelectAllCart: (selected) => {
        set((s) => ({
          cart: s.cart.map((c) => ({ ...c, selected }))
        }));
      },

      removeFromCart: (productId, spec) => {
        set((s) => ({
          cart: s.cart.filter((c) => !(c.productId === productId && c.spec === spec))
        }));
      },

      simulateCheckout: ({ address, paymentMethod, couponId, simulateFail }) => {
        const state = get();
        const selectedItems = state.cart.filter((c) => c.selected);
        if (selectedItems.length === 0) {
          return { ok: false, error: "请先选择要结算的商品。" };
        }
        if (simulateFail) {
          return { ok: false, error: "模拟付款失败（演示场景），请重试付款。" };
        }

        const isVip = state.member.membershipTier !== "FREE";
        const orderItems = selectedItems
          .map((ci) => {
            const p = state.products.find((prod) => prod.id === ci.productId);
            if (!p) return null;
            return {
              productId: p.id,
              slug: p.slug,
              name: p.name,
              image: p.image,
              priceSen: isVip ? p.memberPriceSen : p.priceSen,
              quantity: ci.quantity,
              spec: ci.spec
            };
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x));

        const subtotalSen = orderItems.reduce((s, i) => s + i.priceSen * i.quantity, 0);
        const coupon = couponId ? state.coupons.find((c) => c.id === couponId && !c.used) : undefined;
        const discountSen = coupon && subtotalSen >= coupon.minSpendSen ? coupon.discountSen : 0;
        const shippingSen = subtotalSen >= 15000 ? 0 : 800;
        const totalSen = Math.max(0, subtotalSen - discountSen + shippingSen);

        const now = new Date();
        const orderId = `ord-${Date.now()}`;
        const orderNo = `FJ${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}${String(Math.floor(100 + Math.random() * 899))}`;

        const newOrder: Order = {
          id: orderId,
          orderNo,
          createdAt: `${getMalaysiaDateKey(now)} ${now.toTimeString().slice(0, 5)}`,
          status: "Paid",
          items: orderItems,
          subtotalSen,
          discountSen,
          shippingSen,
          totalSen,
          paymentMethod,
          address,
          trackingNo: `JT-MY-${Math.floor(100000000 + Math.random() * 899999999)}`
        };

        set((s) => ({
          orders: [newOrder, ...s.orders],
          cart: s.cart.filter((c) => !c.selected),
          products: s.products.map((p) => {
            const bought = orderItems
              .filter((oi) => oi.productId === p.id)
              .reduce((sum, oi) => sum + oi.quantity, 0);
            return bought > 0 ? { ...p, stock: Math.max(0, p.stock - bought) } : p;
          }),
          coupons: coupon
            ? s.coupons.map((c) => (c.id === coupon.id ? { ...c, used: true } : c))
            : s.coupons,
          member: {
            ...s.member,
            couponsCount: coupon ? Math.max(0, s.member.couponsCount - 1) : s.member.couponsCount,
            points: s.member.points + Math.round(totalSen / 500)
          },
          notifications: [
            {
              id: `nt-${Date.now()}`,
              category: "订单通知",
              title: `模拟付款成功 · ${orderNo}`,
              body: `您的 Demo 订单已创建（总额 RM ${(totalSen / 100).toFixed(2)}），未产生真实扣款。`,
              href: `/orders/${orderId}`,
              read: false,
              createdAt: newOrder.createdAt
            },
            ...s.notifications
          ]
        }));

        return { ok: true, orderId };
      },

      updateOrderStatus: (orderId, status, reason) => {
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? { ...o, status, refundReason: reason || o.refundReason } : o
          )
        }));
        get().showToast(`订单状态已更新为 ${status}`);
      },

      requestOrderRefund: (orderId, reason) => {
        const order = get().orders.find((o) => o.id === orderId);
        if (!order) return;
        set((s) => ({
          orders: s.orders.map((o) =>
            o.id === orderId ? { ...o, status: "Refund Requested", refundReason: reason } : o
          ),
          // Demo sync: reverse any matching commission if present
          commissions: s.commissions.map((c) =>
            c.orderNo === order.orderNo ? { ...c, status: "REVERSED" } : c
          ),
          notifications: [
            {
              id: `nt-${Date.now()}`,
              category: "订单通知",
              title: `退款申请已提交 · ${order.orderNo}`,
              body: `原因：${reason}（Demo 模拟状态，关联佣金已同步标记）。`,
              href: `/orders/${orderId}`,
              read: false,
              createdAt: getMalaysiaDateKey()
            },
            ...s.notifications
          ]
        }));
        get().showToast("已提交模拟退款申请");
      },

      toggleFavoriteCourse: (courseId) => {
        set((s) => {
          const exists = s.favoriteCourseIds.includes(courseId);
          return {
            favoriteCourseIds: exists
              ? s.favoriteCourseIds.filter((id) => id !== courseId)
              : [...s.favoriteCourseIds, courseId]
          };
        });
      },

      enrollCourse: ({ courseId, sessionLabel, attendeeName, attendeePhone }) => {
        const state = get();
        const course = state.courses.find((c) => c.id === courseId);
        if (!course) return { ok: false, error: "课程不存在。" };
        if (course.seatsLeft <= 0) return { ok: false, error: "当前场次名额已满。" };
        const existing = state.enrolledCourses.find((e) => e.courseId === courseId);
        if (existing) {
          return { ok: true, enrollmentId: existing.id };
        }

        const enrollmentId = `enr-${Date.now()}`;
        const now = getMalaysiaDateKey();
        const newEnr: EnrolledCourse = {
          id: enrollmentId,
          courseId,
          status: course.format === "线上课" ? "学习中" : "已报名",
          progressPct: 0,
          completedChapterIds: [],
          ticketNo: `FJ-TK-${now.replace(/-/g, "")}-${Math.floor(100 + Math.random() * 899)}`,
          sessionLabel,
          attendeeName,
          attendeePhone,
          enrolledAt: now
        };

        set((s) => ({
          enrolledCourses: [newEnr, ...s.enrolledCourses],
          courses: s.courses.map((c) =>
            c.id === courseId ? { ...c, seatsLeft: Math.max(0, c.seatsLeft - 1) } : c
          ),
          notifications: [
            {
              id: `nt-${Date.now()}`,
              category: "课程通知",
              title: `课程报名成功 · ${course.title}`,
              body: `您的电子入场券 ${newEnr.ticketNo} 已生成，可在「我的课程」查看。`,
              href: `/my-courses/${enrollmentId}`,
              read: false,
              createdAt: now
            },
            ...s.notifications
          ]
        }));
        get().showToast(`报名成功！已加入「我的课程」`);
        return { ok: true, enrollmentId };
      },

      toggleCourseChapterComplete: (enrollmentId, chapterId) => {
        set((s) => ({
          enrolledCourses: s.enrolledCourses.map((enr) => {
            if (enr.id !== enrollmentId) return enr;
            const course = s.courses.find((c) => c.id === enr.courseId);
            const total = Math.max(1, course?.chapters.length || 1);
            const exists = enr.completedChapterIds.includes(chapterId);
            const nextIds = exists
              ? enr.completedChapterIds.filter((id) => id !== chapterId)
              : [...enr.completedChapterIds, chapterId];
            const progressPct = Math.min(100, Math.round((nextIds.length / total) * 100));
            return {
              ...enr,
              completedChapterIds: nextIds,
              progressPct,
              status: progressPct === 100 ? "已完成" : "学习中"
            };
          })
        }));
      },

      createBooking: ({ consultantId, serviceType, mode, date, timeSlot, notes }) => {
        const state = get();
        const consultant = state.consultants.find((c) => c.id === consultantId);
        if (!consultant) return { ok: false, error: "找不到该命理师。" };

        const conflict = state.bookings.some(
          (b) =>
            b.consultantId === consultantId &&
            b.date === date &&
            b.timeSlot === timeSlot &&
            b.status !== "Cancelled"
        );
        if (conflict) {
          return { ok: false, error: "该时段已被预约，请选择其他时间。" };
        }

        const bookingId = `bk-${Date.now()}`;
        const newBooking: ConsultationBooking = {
          id: bookingId,
          bookingNo: `FJ-BK-${date.replace(/-/g, "")}-${Math.floor(10 + Math.random() * 89)}`,
          consultantId,
          consultantName: consultant.name,
          serviceType,
          mode,
          date,
          timeSlot,
          priceSen: consultant.priceSen,
          status: "Confirmed",
          notes,
          createdAt: getMalaysiaDateKey()
        };

        set((s) => ({
          bookings: [newBooking, ...s.bookings],
          notifications: [
            {
              id: `nt-${Date.now()}`,
              category: "系统通知",
              title: `预约成功 · ${consultant.name}`,
              body: `${serviceType}（${mode}）已预约于 ${date} ${timeSlot}。`,
              href: "/my-bookings",
              read: false,
              createdAt: getMalaysiaDateKey()
            },
            ...s.notifications
          ]
        }));
        get().showToast("咨询预约成功！");
        return { ok: true, bookingId };
      },

      cancelBooking: (bookingId) => {
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId ? { ...b, status: "Cancelled" } : b
          )
        }));
        get().showToast("预约已取消", "info");
      },

      rescheduleBooking: (bookingId, date, timeSlot) => {
        set((s) => ({
          bookings: s.bookings.map((b) =>
            b.id === bookingId ? { ...b, date, timeSlot, status: "Rescheduled" } : b
          )
        }));
        get().showToast(`已改期至 ${date} ${timeSlot}`);
      },

      submitWithdrawal: ({ amountSen, bankAccountId, note }) => {
        const state = get();
        const bank = state.bankAccounts.find((b) => b.id === bankAccountId);
        if (!bank) return { ok: false, error: "请选择有效的银行账户。" };
        if (amountSen < DEMO_WITHDRAWAL_CONFIG.minAmountSen) {
          return {
            ok: false,
            error: `低于示范最低提现额 RM ${(DEMO_WITHDRAWAL_CONFIG.minAmountSen / 100).toFixed(2)}。`
          };
        }
        if (amountSen > state.availableBalanceSen) {
          return { ok: false, error: "提现金额不可超过当前可提现余额。" };
        }

        const feeSen = Math.round((amountSen * DEMO_WITHDRAWAL_CONFIG.feeRatePercent) / 100);
        const netAmountSen = Math.max(0, amountSen - feeSen);
        const now = new Date();
        const dateStr = `${getMalaysiaDateKey(now)} ${now.toTimeString().slice(0, 5)}`;
        const withdrawalId = `wd-${Date.now()}`;
        const requestNo = `WD-${getMalaysiaDateKey(now).replace(/-/g, "")}-${Math.floor(100 + Math.random() * 899)}`;
        const nextAvailable = state.availableBalanceSen - amountSen;

        const newReq: WithdrawalRequest = {
          id: withdrawalId,
          requestNo,
          amountSen,
          feeSen,
          netAmountSen,
          bankAccount: bank,
          status: "Pending",
          note,
          createdAt: dateStr
        };

        const ledgerEntry: WalletLedgerEntry = {
          id: `wl-${Date.now()}`,
          txNo: `WL-${requestNo}`,
          type: "WITHDRAWAL",
          title: `提现申请（冻结处理中）· ${bank.bankName}`,
          amountSen: -amountSen,
          balanceAfterSen: nextAvailable,
          status: "PROCESSING",
          createdAt: dateStr,
          month: getMalaysiaDateKey(now).slice(0, 7)
        };

        set((s) => ({
          availableBalanceSen: nextAvailable,
          withdrawalProcessingSen: s.withdrawalProcessingSen + amountSen,
          withdrawals: [newReq, ...s.withdrawals],
          walletLedger: [ledgerEntry, ...s.walletLedger],
          notifications: [
            {
              id: `nt-${Date.now()}`,
              category: "系统通知",
              title: `提现申请已提交 · ${requestNo}`,
              body: `已冻结 RM ${(amountSen / 100).toFixed(2)}（Demo 模拟状态，无真实转账）。`,
              href: `/wallet/withdraw/${withdrawalId}`,
              read: false,
              createdAt: dateStr
            },
            ...s.notifications
          ]
        }));
        get().showToast("模拟提现申请已提交，对应余额已冻结");
        return { ok: true, withdrawalId };
      },

      addBankAccount: (account) => {
        set((s) => ({
          bankAccounts: [
            ...s.bankAccounts.map((b) => (account.isDefault ? { ...b, isDefault: false } : b)),
            { ...account, id: `bank-${Date.now()}` }
          ]
        }));
        get().showToast("已添加示范银行账户");
      },

      addAddress: (addr) => {
        set((s) => ({
          addresses: [
            ...s.addresses.map((a) => (addr.isDefault ? { ...a, isDefault: false } : a)),
            { ...addr, id: `addr-${Date.now()}` }
          ]
        }));
        get().showToast("收货地址已保存");
      },

      markNotificationRead: (id) => {
        set((s) => ({
          notifications: s.notifications.map((n) => (n.id === id ? { ...n, read: true } : n))
        }));
      },

      markAllNotificationsRead: () => {
        set((s) => ({
          notifications: s.notifications.map((n) => ({ ...n, read: true }))
        }));
        get().showToast("已将全部通知标为已读", "info");
      },

      adminUpdateProduct: (id, patch) => {
        set((s) => ({
          products: s.products.map((p) => (p.id === id ? { ...p, ...patch } : p))
        }));
        get().showToast("商品已更新并实时同步至会员商城");
      },

      adminAddProduct: (product) => {
        set((s) => ({
          products: [{ ...product, id: `prod-${Date.now()}` }, ...s.products]
        }));
        get().showToast("新商品已发布并同步至会员商城");
      },

      adminUpdateCourse: (id, patch) => {
        set((s) => ({
          courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch } : c))
        }));
        get().showToast("课程已更新并实时同步至课程学院");
      },

      adminUpdateWithdrawalStatus: (id, status) => {
        set((s) => {
          const target = s.withdrawals.find((w) => w.id === id);
          if (!target) return s;
          let available = s.availableBalanceSen;
          let processing = s.withdrawalProcessingSen;
          let withdrawn = s.totalWithdrawnSen;
          if (target.status === "Pending" || target.status === "Processing") {
            if (status === "Completed") {
              processing = Math.max(0, processing - target.amountSen);
              withdrawn += target.amountSen;
            } else if (status === "Rejected" || status === "Cancelled") {
              processing = Math.max(0, processing - target.amountSen);
              available += target.amountSen;
            }
          }
          return {
            availableBalanceSen: available,
            withdrawalProcessingSen: processing,
            totalWithdrawnSen: withdrawn,
            withdrawals: s.withdrawals.map((w) => (w.id === id ? { ...w, status } : w))
          };
        });
        get().showToast(`提现审批状态已更新为 ${status}`);
      },

      resetDemoData: () => {
        set(getInitialSnapshot());
        get().showToast("已重置全部 Demo 演示数据", "info");
      }
    }),
    {
      name: "fujing-demo-store-v4",
      partialize: (state) => {
        const { toast: _t, ...rest } = state;
        void _t;
        return rest;
      }
    }
  )
);
