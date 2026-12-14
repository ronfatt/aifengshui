import type { SupportedLocale } from "@/config/brand";

export const MESSAGES: Record<
  SupportedLocale,
  {
    nav: { home: string; shop: string; academy: string; team: string; profile: string };
    common: { demoBadge: string; viewDetails: string; resetDemo: string };
  }
> = {
  "zh-CN": {
    nav: { home: "首页", shop: "商城", academy: "课程", team: "团队", profile: "我的" },
    common: { demoBadge: "DEMO 体验模式", viewDetails: "查看详情", resetDemo: "重置 Demo 数据" }
  },
  "zh-TW": {
    nav: { home: "首頁", shop: "商城", academy: "課程", team: "團隊", profile: "我的" },
    common: { demoBadge: "DEMO 體驗模式", viewDetails: "查看詳情", resetDemo: "重置 Demo 資料" }
  },
  en: {
    nav: { home: "Home", shop: "Shop", academy: "Academy", team: "Team", profile: "Profile" },
    common: { demoBadge: "DEMO MODE", viewDetails: "View Details", resetDemo: "Reset Demo Data" }
  },
  ms: {
    nav: { home: "Utama", shop: "Kedai", academy: "Akademi", team: "Pasukan", profile: "Profil" },
    common: { demoBadge: "MOD DEMO", viewDetails: "Lihat Butiran", resetDemo: "Set Semula Demo" }
  }
};
