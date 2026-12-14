export const BRAND_CONFIG = {
  nameZh: "AI 东方智慧决策系统",
  nameEn: "AI Eastern Wisdom Decision System",
  shortName: "易玺",
  fullName: "AI 东方智慧决策系统",
  logoPath: "/assets/brand/logo.jpg",
  taglineZh: "探索东方智慧 · 现代生活决策与会员共赢平台",
  taglineEn: "AI Eastern Wisdom Decision System",
  market: "Malaysia",
  currency: "MYR",
  currencySymbol: "RM",
  defaultLocale: "zh-CN",
  supportedLocales: [
    { code: "zh-CN", label: "简体中文" },
    { code: "zh-TW", label: "繁體中文" },
    { code: "en", label: "English" },
    { code: "ms", label: "Bahasa Malaysia" }
  ] as const,
  timezone: "Asia/Kuala_Lumpur",
  company: {
    legalName: "AI Eastern Wisdom Decision System Sdn. Bhd.",
    registrationNo: "202601008866",
    supportEmail: "care@aifengshui.my",
    supportPhone: "+60 3-2788 1688",
    whatsapp: "60123456789",
    address: "Level 18, KLCC, 50088 Kuala Lumpur, Malaysia"
  },
  colors: {
    brandPrimary: "#A5EDF5",
    brandPrimaryLight: "#DDF9FC",
    brandPrimaryDark: "#009BB2",
    background: "#F3FCFE",
    surface: "#FFFFFF",
    surfaceSecondary: "#EAF9FC",
    textPrimary: "#07384C",
    textSecondary: "#496B79",
    textMuted: "#627D89",
    buttonPrimary: "#006D82",
    buttonHover: "#00576B",
    accentGold: "#D6AC61",
    accentGoldLight: "#FFF2D6",
    success: "#087B65",
    warning: "#985C08",
    danger: "#BC3F45",
    border: "#D5EDF2"
  }
} as const;

export type SupportedLocale = (typeof BRAND_CONFIG.supportedLocales)[number]["code"];
