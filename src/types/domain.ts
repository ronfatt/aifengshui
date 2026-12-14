import type { SupportedLocale } from "@/config/brand";

export type MembershipTier = "FREE" | "VIP" | "PREMIUM";
export type BusinessRole = "CUSTOMER" | "PROMOTER" | "TEAM_LEADER" | "INSTRUCTOR" | "CONSULTANT";
export type SystemRole = "MEMBER" | "STAFF" | "FINANCE" | "ADMIN" | "SUPER_ADMIN";

export type DemoIdentityPreset = "customer" | "vip" | "promoter" | "leader" | "admin";

export type MemberProfile = {
  id: string;
  memberNo: string; // e.g. 10086
  name: string;
  displayName: string;
  email: string;
  phone: string;
  avatarInitials: string;
  membershipTier: MembershipTier;
  promoterActive: boolean;
  businessRoles: BusinessRole[];
  systemRole: SystemRole;
  referralCode: string;
  sponsorCode: string | null;
  joinedAt: string;
  birthDate?: string;
  birthTime?: string;
  birthPlace?: string;
  points: number;
  couponsCount: number;
};

export type TeamMember = {
  id: string;
  memberNo: string;
  name: string;
  tier: MembershipTier;
  parentId: string | null;
  depth: number;
  joinedAt: string;
  personalSalesSen: number;
  teamSalesSen: number;
  directCount: number;
  totalSubCount: number;
};

export type ProductCategory = "精选" | "福气赠品" | "手串" | "摆件" | "香道" | "水晶" | "书籍" | "其他";

export type PointsGiftItem = {
  id: string;
  name: string;
  subtitle: string;
  pointsCost: number;
  stock: number;
  image: string;
  badge: string;
  giftType: "实体赠品" | "电子礼券";
};

export type GiftRedemption = {
  id: string;
  redeemCode: string;
  giftId: string;
  giftName: string;
  pointsSpent: number;
  giftType: "实体赠品" | "电子礼券";
  status: "已兑换" | "待发货";
  redeemedAt: string;
};

export type Product = {
  id: string;
  slug: string;
  sku: string;
  name: string;
  category: ProductCategory;
  priceSen: number;
  memberPriceSen: number;
  stock: number;
  image: string;
  gallery: string[];
  badge?: string;
  specs: string[];
  description: string;
  usageGuide: string;
  shippingNote: string;
  returnPolicy: string;
  featured?: boolean;
};

export type CourseFormat = "线上课" | "实体课" | "直播课";

export type CourseChapter = {
  id: string;
  title: string;
  duration: string;
  videoUrl: string;
  completed?: boolean;
};

export type Course = {
  id: string;
  slug: string;
  title: string;
  format: CourseFormat;
  cover: string;
  instructor: string;
  instructorBio: string;
  dateLabel: string;
  timeLabel: string;
  location: string;
  priceSen: number;
  memberPriceSen: number;
  seatsLeft: number;
  deadline: string;
  summary: string;
  objectives: string[];
  syllabus: string[];
  refundNote: string;
  featured?: boolean;
  chapters: CourseChapter[];
};

export type EnrolledCourse = {
  id: string;
  courseId: string;
  status: "学习中" | "已报名" | "即将开始" | "已完成";
  progressPct: number;
  completedChapterIds: string[];
  ticketNo: string;
  sessionLabel: string;
  attendeeName: string;
  attendeePhone: string;
  enrolledAt: string;
};

export type CartItem = {
  productId: string;
  quantity: number;
  selected: boolean;
  spec: string;
};

export type ShippingAddress = {
  id: string;
  recipient: string;
  phone: string;
  addressLine: string;
  state: string;
  city: string;
  postcode: string;
  isDefault: boolean;
};

export type OrderStatus =
  | "Pending Payment"
  | "Paid"
  | "Processing"
  | "Shipped"
  | "Delivered"
  | "Completed"
  | "Cancelled"
  | "Refund Requested"
  | "Refunded";

export type OrderItem = {
  productId: string;
  slug: string;
  name: string;
  image: string;
  priceSen: number;
  quantity: number;
  spec: string;
};

export type Order = {
  id: string;
  orderNo: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  subtotalSen: number;
  discountSen: number;
  shippingSen: number;
  totalSen: number;
  paymentMethod: "FPX" | "DuitNow QR" | "Credit / Debit Card" | "Bank Transfer";
  address: ShippingAddress;
  trackingNo?: string;
  refundReason?: string;
};

export type WalletLedgerType = "INCOME" | "WITHDRAWAL" | "REFUND" | "ADJUSTMENT";

export type WalletLedgerEntry = {
  id: string;
  txNo: string;
  type: WalletLedgerType;
  title: string;
  amountSen: number; // positive or negative
  balanceAfterSen: number;
  status: "COMPLETED" | "PENDING" | "PROCESSING" | "REVERSED";
  relatedOrderNo?: string;
  createdAt: string;
  month: string; // YYYY-MM
};

export type BankAccount = {
  id: string;
  bankName: string;
  accountHolder: string;
  accountNumber: string;
  isDefault: boolean;
};

export type WithdrawalStatus =
  | "Pending"
  | "Under Review"
  | "Processing"
  | "Completed"
  | "Rejected"
  | "Cancelled";

export type WithdrawalRequest = {
  id: string;
  requestNo: string;
  amountSen: number;
  feeSen: number;
  netAmountSen: number;
  bankAccount: BankAccount;
  status: WithdrawalStatus;
  note?: string;
  createdAt: string;
};

export type CommissionStatus = "PENDING" | "APPROVED" | "SETTLED" | "REVERSED" | "CANCELLED";

export type CommissionType =
  | "Direct Sales Commission"
  | "Product Commission"
  | "Course Commission"
  | "Team Sales Commission"
  | "Service Commission"
  | "Manual Adjustment";

export type CommissionRecord = {
  id: string;
  commissionNo: string;
  orderNo: string;
  title: string;
  thumbnail: string;
  type: CommissionType;
  sourceMemberName: string;
  orderAmountSen: number;
  commissionableBaseSen: number;
  amountSen: number;
  planVersion: string;
  calcNote: string;
  status: CommissionStatus;
  settledAt?: string;
  createdAt: string;
  month: string; // YYYY-MM
};

export type Consultant = {
  id: string;
  name: string;
  title: string;
  avatarInitials: string;
  specialties: string[];
  modes: ("线上咨询" | "线下咨询")[];
  durationMin: number;
  priceSen: number;
  rating: number;
  bio: string;
  availableSlots: string[];
};

export type ConsultationBooking = {
  id: string;
  bookingNo: string;
  consultantId: string;
  consultantName: string;
  serviceType: string;
  mode: "线上咨询" | "线下咨询";
  date: string;
  timeSlot: string;
  priceSen: number;
  status: "Confirmed" | "Completed" | "Cancelled" | "Rescheduled";
  notes?: string;
  createdAt: string;
};

export type NotificationCategory =
  | "系统通知"
  | "订单通知"
  | "佣金通知"
  | "课程通知"
  | "活动通知";

export type NotificationItem = {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  href: string;
  read: boolean;
  createdAt: string;
};

export type WishItem = {
  id: string;
  content: string;
  category: "姻缘" | "平安" | "事业" | "家宅";
  createdAt: string;
  privateOnly: true;
};

export type PromotionMaterial = {
  id: string;
  category: "会员邀请海报" | "商品海报" | "课程海报" | "品牌海报" | "活动海报";
  title: string;
  subtitle: string;
  highlight: string;
  image: string;
};

export type CouponItem = {
  id: string;
  code: string;
  title: string;
  discountSen: number;
  minSpendSen: number;
  expiresAt: string;
  used: boolean;
};

export type AppPreferences = {
  locale: SupportedLocale;
  hideAmounts: boolean;
  notificationsEnabled: boolean;
  marketingEnabled: boolean;
};
