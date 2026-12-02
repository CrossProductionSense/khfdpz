// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
"use client";

import type { ReactNode } from "react";

export function Chip({
  active,
  onClick,
  children,
  title,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  title?: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={active}
      className={[
        "group inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[13px] font-medium transition",
        active
          ? "border-signal-500/60 bg-signal-500/15 text-signal-400"
          : "border-ink-700 bg-ink-850/70 text-mist-300 hover:border-ink-600 hover:text-mist-100",
      ].join(" ")}
    >
      {children}
      {count !== undefined && (
        <span
          className={[
            "rounded-full px-1.5 py-px text-[11px] tabular-nums",
            active ? "bg-signal-500/20 text-signal-400" : "bg-ink-800 text-mist-400",
          ].join(" ")}
        >
          {count}
        </span>
      )}
    </button>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-3 rounded-lg px-1 py-1.5 text-left transition hover:bg-ink-850"
    >
      <span className="min-w-0">
        <span className="block text-[13px] font-medium text-mist-200">{label}</span>
        {hint && <span className="block text-[11px] leading-tight text-mist-400">{hint}</span>}
      </span>
      <span
        className={[
          "relative h-5 w-9 shrink-0 rounded-full transition",
          checked ? "bg-signal-500" : "bg-ink-700",
        ].join(" ")}
      >
        <span
          className={[
            "absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all",
            checked ? "left-[18px]" : "left-0.5",
          ].join(" ")}
        />
      </span>
    </button>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-baseline justify-between gap-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mist-400">{children}</h3>
      {action}
    </div>
  );
}

export function ClearButton({ onClick, show }: { onClick: () => void; show: boolean }) {
  if (!show) return null;
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-[11px] font-medium text-mist-400 underline-offset-2 transition hover:text-signal-400 hover:underline"
    >
      clear
    </button>
  );
}
