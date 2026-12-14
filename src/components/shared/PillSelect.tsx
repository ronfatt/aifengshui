"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

type Option = {
  value: string;
  label: string;
};

type Props = {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  ariaLabel?: string;
};

export function PillSelect({ value, options, onChange, ariaLabel }: Props) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const current = options.find((o) => o.value === value) || options[0];

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  return (
    <div ref={wrapRef} className="relative inline-block">
      <button
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-fujing-border bg-white/95 px-3.5 text-xs font-semibold text-fujing-text shadow-card backdrop-blur-sm transition hover:border-brand-dark/50 active:scale-95"
      >
        <span className="leading-none">{current?.label}</span>
        <ChevronDown
          className={`h-3.5 w-3.5 text-fujing-btn transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-1.5 min-w-[126px] overflow-hidden rounded-2xl border border-fujing-border bg-white p-1 shadow-hero">
          {options.map((opt) => {
            const active = opt.value === value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-medium transition ${
                  active
                    ? "bg-brand-light font-semibold text-fujing-btn"
                    : "text-fujing-textSecondary hover:bg-fujing-surfaceSecondary"
                }`}
              >
                <span>{opt.label}</span>
                {active && <Check className="h-3.5 w-3.5 text-fujing-btn" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
