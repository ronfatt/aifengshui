export const FEATURE_FLAGS = {
  appMode: (process.env.NEXT_PUBLIC_APP_MODE || "demo") as "demo" | "production",
  enableRealPayments: false,
  enableRealWithdrawals: false,
  enableFormalCommissionEngine: false,
  enableMultiLanguage: true,
  enablePwa: true
} as const;

export const DEMO_WITHDRAWAL_CONFIG = {
  minAmountSen: 5000, // Configurable placeholder (RM 50.00 in demo)
  feeRatePercent: 0, // Configurable placeholder
  feeCapSen: 0,
  estimatedProcessingNote: "1-3 个工作日（后台可配置参数 · 当前为 Demo 模拟）"
} as const;
