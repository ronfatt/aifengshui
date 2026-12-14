"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

type Props = {
  title: string;
  backHref?: string;
  rightSlot?: React.ReactNode;
};

export function SubPageHeader({ title, backHref, rightSlot }: Props) {
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 border-b border-fujing-border/80 bg-white/85 backdrop-blur-md safe-top">
      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4">
        <div className="flex items-center gap-2">
          {backHref ? (
            <Link
              href={backHref}
              aria-label="返回"
              className="flex h-10 w-10 items-center justify-center rounded-full text-fujing-text transition hover:bg-fujing-surfaceSecondary active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="返回"
              className="flex h-10 w-10 items-center justify-center rounded-full text-fujing-text transition hover:bg-fujing-surfaceSecondary active:scale-95"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}
          <h1 className="font-serif text-lg font-semibold text-fujing-text">{title}</h1>
        </div>
        {rightSlot ? <div className="flex items-center gap-2">{rightSlot}</div> : <div className="w-10" />}
      </div>
    </header>
  );
}
