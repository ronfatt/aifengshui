export function formatRM(sen: number, hidden = false): string {
  if (hidden) return "RM ****";
  const value = (sen || 0) / 100;
  return `RM ${value.toLocaleString("en-MY", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })}`;
}

export function formatRMCompact(sen: number, hidden = false): string {
  if (hidden) return "RM ****";
  const value = (sen || 0) / 100;
  const hasDecimals = Math.abs(sen % 100) > 0;
  return `RM ${value.toLocaleString("en-MY", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  })}`;
}

export function maskBankAccount(accountNo: string): string {
  const digits = accountNo.replace(/\s+/g, "");
  if (digits.length <= 4) return "****";
  return `${"*".repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

export function getMalaysiaDateKey(date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kuala_Lumpur",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(date);
}

export function getMalaysiaGreeting(date = new Date()): string {
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kuala_Lumpur",
    hour: "2-digit",
    hour12: false
  }).format(date);
  const hour = Number(hourStr);
  if (hour < 11) return "早安";
  if (hour < 14) return "午安";
  if (hour < 18) return "下午好";
  return "晚上好";
}
