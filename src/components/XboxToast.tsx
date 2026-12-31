"use client";

import { Trophy } from "@phosphor-icons/react";
import { TIERS } from "@/lib/data";
import type { MacroObjective } from "@/lib/types";

interface XboxToastProps {
  macro: MacroObjective | null;
  triggerKey: number;
}

export function XboxToast({ macro, triggerKey }: XboxToastProps) {
  if (!macro || triggerKey === 0) return null;
  const tier = TIERS[macro.tier];

  return (
    <div
      key={triggerKey}
      className="xbox-toast-active pointer-events-none fixed bottom-[96px] left-1/2 -translate-x-1/2 z-50 flex justify-center"
      role="status"
      aria-live="polite"
    >
      <div
        className="xbox-pill-inner h-[56px] rounded-full flex items-center gap-3 p-1.5 overflow-hidden shadow-2xl border"
        style={{
          background: "rgba(14, 18, 46, 0.92)",
          backdropFilter: "blur(24px)",
          WebkitBackdropFilter: "blur(24px)",
          borderColor: tier.border,
        }}
      >
        <div
          className="xbox-icon-orb w-[44px] h-[44px] rounded-full flex items-center justify-center shrink-0 border"
          style={{
            background: tier.bg,
            color: tier.color,
            borderColor: tier.border,
          }}
        >
          <Trophy size={22} weight="fill" />
        </div>
        <div className="xbox-text whitespace-nowrap min-w-0 pr-1">
          <div
            className="text-[11px] uppercase tracking-wider font-semibold leading-none"
            style={{ color: tier.color }}
          >
            Conquista • {tier.label}
          </div>
          <div className="text-sm font-semibold leading-tight text-white mt-0.5 truncate max-w-[210px]">
            {macro.title}
          </div>
        </div>
      </div>
    </div>
  );
}
