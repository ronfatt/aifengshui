"use client";

import { useEffect, useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { CheckCircle2, Info, XCircle } from "lucide-react";
import { useDemoStore } from "@/store/useDemoStore";

function GlobalToast() {
  const toast = useDemoStore((s) => s.toast);
  const clearToast = useDemoStore((s) => s.clearToast);

  if (!toast) return null;

  const Icon =
    toast.type === "error" ? XCircle : toast.type === "info" ? Info : CheckCircle2;

  const tone =
    toast.type === "error"
      ? "border-fujing-danger/30 bg-white text-fujing-danger"
      : toast.type === "info"
        ? "border-brand-dark/30 bg-white text-fujing-text"
        : "border-fujing-success/30 bg-white text-fujing-success";

  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <button
        type="button"
        onClick={clearToast}
        className={`pointer-events-auto flex items-center gap-2 rounded-2xl border px-4 py-2.5 text-sm font-medium shadow-hero ${tone}`}
      >
        <Icon className="h-4 w-4 shrink-0" />
        <span>{toast.text}</span>
      </button>
    </div>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(() => new QueryClient());

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <GlobalToast />
    </QueryClientProvider>
  );
}
